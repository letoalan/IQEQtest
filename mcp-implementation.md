# mcp-implementation.md – Module d'interprétation des résultats (LM Studio, voie directe)

Version 1.0 – 30 décembre 2026. Complète `PLAN-IMPLEMENTATION.md`.

## 1. Périmètre

- **Voie retenue (v1)** : appel direct du serveur local LM Studio (`http://localhost:1234/v1`), compatible OpenAI, avec sortie structurée par schéma JSON. Aucun serveur intermédiaire, aucune collecte.
- **Voie MCP (v1.1, reportée)** : serveur `iqeq-interpreter` exposant des outils au modèle via `mcp.json`. Le nom du fichier reflète la feuille de route ; la v1 n'en dépend pas.
- **Principe** : seuls des scores et des limites partent vers LM Studio, jamais d'identité. Si LM Studio est absent, un repli local par règles produit une lecture sans IA.

## 2. Prérequis côté utilisateur

1. LM Studio ≥ 0.3.17, un modèle chargé (idéalement avec sortie structurée).
2. Onglet Developer : serveur démarré (port 1234) ou `lms server start --port 1234 --cors`.
3. Option CORS activée si la page est servie depuis un autre domaine (GitHub Pages).
4. Aucune option MCP n'est requise en v1 ; ne pas activer « Allow calling servers from mcp.json ».

## 3. Arborescence

```
src/interpret/
├─ index.js            interpret(results, opts) : orchestre IA puis repli
├─ settings.js         URL, modèle, délais ; stockage local
├─ connection.js       tests de validation de la connexion (section 5)
├─ client-lmstudio.js  appel chat/completions, délai, nouvelle tentative
├─ prompt.js           prompts système et utilisateur
├─ schema.js           schéma JSON de sortie
├─ guard.js            validation et garde-fous
├─ fallback.js         lecture par règles, sans IA
└─ ui-diagnostic.js    panneau « Tester la connexion »
tests/interpret/
├─ connection.test.js
├─ client.test.js
├─ guard.test.js
└─ fallback.test.js
docs/okf/interpretation/ (fiches : architecture, garde-fous, limites, diagnostic)
```

Règle : 200 lignes maximum par fichier, fonctions pures, aucune dépendance externe.

## 4. Flux

1. La page résultats appelle `checkConnection()` (délai global 5 s).
2. Si le niveau atteint est « prêt », le bouton « Interpréter avec mon modèle local » s'affiche.
3. `interpret()` construit l'entrée minimale, appelle le modèle avec le schéma JSON, puis passe par `guard.js`.
4. En cas d'échec (connexion, JSON invalide, garde-fou), `fallback.js` produit le même schéma de sortie.
5. Le texte est ajouté au JSON exporté (`interpretation`), avec la source (`model` ou `fallback`).

## 5. Tests de validation de la connexion

### 5.1 Niveaux de diagnostic

| # | Test | Méthode | Réussite | Message en cas d'échec |
|---|---|---|---|---|
| 1 | Contexte de page | `location.protocol`, hôte | page servie en HTTPS, `localhost` ou `file` | « Page chargée dans un contexte qui bloque l'accès local. » |
| 2 | Serveur joignable | `GET /v1/models`, délai 1,5 s | HTTP 200 | « LM Studio ne répond pas : démarrez le serveur (onglet Developer). » |
| 3 | CORS | échec réseau alors que le test 2 passe en mode `no-cors` | réponse lisible | « Activez l'option CORS de LM Studio. » |
| 4 | Authentification | code 401 | absent, ou jeton valide | « Un jeton d'API est requis : renseignez-le. » |
| 5 | Modèle chargé | liste `data` non vide, modèle choisi présent | modèle trouvé | « Aucun modèle chargé dans LM Studio. » |
| 6 | Réponse minimale | `POST /v1/chat/completions`, `max_tokens: 8`, délai 15 s | `choices[0].message.content` non vide | « Le modèle ne répond pas. » |
| 7 | Sortie structurée | requête avec mini-schéma `{ok: boolean}` | JSON valide conforme | « Ce modèle ne respecte pas le schéma : repli sur la lecture par règles. » |
| 8 | Latence | durée du test 6 | < 8 s (avertissement au-delà de 8 s) | « Réponse lente : l'interprétation peut durer plus d'une minute. » |

### 5.2 Niveaux d'état retournés

- `ready` : tests 1 à 7 réussis.
- `limited` : tests 1 à 6 réussis, test 7 échoué (texte libre seulement, repli conseillé).
- `unreachable` : test 2 ou 3 échoué.
- `blocked` : test 1 ou 4 échoué.
- `no-model` : test 5 échoué.

### 5.3 Code (`src/interpret/connection.js`)

```js
import { getSettings } from './settings.js';

const withTimeout = async (url, init = {}, ms = 1500) => {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(url, { ...init, signal: ctrl.signal });
  } finally {
    clearTimeout(timer);
  }
};

const headers = (token) => ({
  'Content-Type': 'application/json',
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
});

const step = (id, ok, detail = '') => ({ id, ok, detail });

export async function checkConnection(fetchImpl = withTimeout) {
  const { baseUrl, model, token } = getSettings();
  const steps = [];
  const h = headers(token);

  const protocol = globalThis.location?.protocol ?? 'https:';
  const insecure = protocol === 'http:' && globalThis.location?.hostname !== 'localhost';
  steps.push(step('context', !insecure, insecure ? 'http distant' : ''));
  if (insecure) return summarize('blocked', steps);

  let models;
  try {
    const res = await fetchImpl(`${baseUrl}/models`, { headers: h }, 1500);
    if (res.status === 401) {
      steps.push(step('auth', false, '401'));
      return summarize('blocked', steps);
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    models = (await res.json()).data ?? [];
    steps.push(step('reachable', true), step('auth', true));
  } catch (err) {
    steps.push(step('reachable', false, String(err.message ?? err)));
    return summarize('unreachable', steps);
  }

  const chosen = models.find((m) => m.id === model) ?? models[0];
  steps.push(step('model', Boolean(chosen), chosen?.id ?? ''));
  if (!chosen) return summarize('no-model', steps);

  const t0 = performance.now();
  try {
    const res = await fetchImpl(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: h,
      body: JSON.stringify({
        model: chosen.id,
        messages: [{ role: 'user', content: 'Réponds par un mot.' }],
        max_tokens: 8,
        temperature: 0,
      }),
    }, 15000);
    const text = (await res.json())?.choices?.[0]?.message?.content ?? '';
    steps.push(step('chat', Boolean(text.trim())));
  } catch (err) {
    steps.push(step('chat', false, String(err.message ?? err)));
    return summarize('unreachable', steps);
  }
  const latency = Math.round(performance.now() - t0);
  steps.push(step('latency', latency < 8000, `${latency} ms`));

  const structured = await testStructured(fetchImpl, baseUrl, chosen.id, h);
  steps.push(step('structured', structured));
  return summarize(structured ? 'ready' : 'limited', steps, chosen.id, latency);
}

async function testStructured(fetchImpl, baseUrl, model, h) {
  try {
    const res = await fetchImpl(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: h,
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: 'Renvoie {"ok": true}.' }],
        max_tokens: 30,
        temperature: 0,
        response_format: {
          type: 'json_schema',
          json_schema: {
            name: 'ping',
            strict: 'true',
            schema: {
              type: 'object',
              properties: { ok: { type: 'boolean' } },
              required: ['ok'],
            },
          },
        },
      }),
    }, 15000);
    const content = (await res.json())?.choices?.[0]?.message?.content;
    return typeof JSON.parse(content).ok === 'boolean';
  } catch {
    return false;
  }
}

const summarize = (status, steps, model = null, latencyMs = null) => ({
  status,
  steps,
  model,
  latencyMs,
  checkedAt: new Date().toISOString(),
});
```

Remarque : le test CORS n'est pas isolable en JS (le navigateur masque la cause). Il est déduit : échec réseau sur `/models` → message qui cite à la fois le serveur arrêté et l'option CORS.

### 5.4 Panneau de diagnostic (`ui-diagnostic.js`)

- Bouton « Tester la connexion » et liste des 8 étapes avec icône et texte (✔ / ✘ / ⚠), jamais la couleur seule.
- Zone `aria-live="polite"` pour annoncer le résultat.
- Champs : URL (défaut `http://localhost:1234/v1`), modèle (liste déroulante issue de `/v1/models`), jeton facultatif.
- Bouton « Copier le diagnostic » : JSON sans jeton ni donnée de test.
- Garde-fou : refuse toute URL dont l'hôte n'est pas `localhost`, `127.0.0.1` ou `[::1]`.

### 5.5 Tests Vitest (`tests/interpret/connection.test.js`)

```js
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { checkConnection } from '../../src/interpret/connection.js';

vi.mock('../../src/interpret/settings.js', () => ({
  getSettings: () => ({ baseUrl: 'http://localhost:1234/v1', model: 'm1', token: '' }),
}));

const ok = (body) => ({ ok: true, status: 200, json: async () => body });
const chat = (content) => ok({ choices: [{ message: { content } }] });

describe('checkConnection', () => {
  beforeEach(() => vi.stubGlobal('location', { protocol: 'https:', hostname: 'user.github.io' }));

  it('retourne ready quand tout passe', async () => {
    const f = vi.fn()
      .mockResolvedValueOnce(ok({ data: [{ id: 'm1' }] }))
      .mockResolvedValueOnce(chat('Bonjour'))
      .mockResolvedValueOnce(chat('{"ok": true}'));
    const r = await checkConnection(f);
    expect(r.status).toBe('ready');
    expect(r.model).toBe('m1');
  });

  it('retourne unreachable si le serveur est arrêté', async () => {
    const f = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));
    expect((await checkConnection(f)).status).toBe('unreachable');
  });

  it('retourne blocked sur 401', async () => {
    const f = vi.fn().mockResolvedValue({ ok: false, status: 401, json: async () => ({}) });
    expect((await checkConnection(f)).status).toBe('blocked');
  });

  it('retourne no-model si aucun modèle n\'est chargé', async () => {
    const f = vi.fn().mockResolvedValue(ok({ data: [] }));
    expect((await checkConnection(f)).status).toBe('no-model');
  });

  it('retourne limited si le JSON structuré est invalide', async () => {
    const f = vi.fn()
      .mockResolvedValueOnce(ok({ data: [{ id: 'm1' }] }))
      .mockResolvedValueOnce(chat('Bonjour'))
      .mockResolvedValueOnce(chat('pas du json'));
    expect((await checkConnection(f)).status).toBe('limited');
  });

  it('retourne blocked depuis une page http distante', async () => {
    vi.stubGlobal('location', { protocol: 'http:', hostname: 'exemple.org' });
    expect((await checkConnection(vi.fn())).status).toBe('blocked');
  });

  it('refuse un hôte non local', async () => {
    const { isLocalUrl } = await import('../../src/interpret/settings.js');
    expect(isLocalUrl('https://api.exemple.com/v1')).toBe(false);
  });
});
```

Tests complémentaires (`client.test.js`, `guard.test.js`, `fallback.test.js`) : délai dépassé, nouvelle tentative, JSON invalide, nombre inventé, mot interdit, parité de schéma entre IA et repli.

### 5.6 Test manuel (recette)

1. LM Studio fermé : état `unreachable`, message clair, repli actif.
2. Serveur démarré sans CORS : état `unreachable` avec message CORS, puis passage à `ready` après activation.
3. Aucun modèle chargé : état `no-model`.
4. Jeton activé côté LM Studio : état `blocked`, puis `ready` avec jeton.
5. Modèle sans sortie structurée fiable : état `limited`.
6. Navigateurs à tester : Chrome, Firefox, Safari, car la tolérance d'une page HTTPS qui appelle `http://localhost` varie.

## 6. Schéma de sortie (`schema.js`)

```json
{
  "type": "object",
  "properties": {
    "synthese": { "type": "string" },
    "profil": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": { "domaine": { "type": "string" }, "lecture": { "type": "string" } },
        "required": ["domaine", "lecture"]
      }
    },
    "limites": { "type": "array", "items": { "type": "string" } },
    "mise_en_garde": { "type": "string" }
  },
  "required": ["synthese", "profil", "limites", "mise_en_garde"]
}
```

Passé à `/v1/chat/completions` dans `response_format` (`type: "json_schema"`, `strict: "true"`). Le contenu revient sous forme de chaîne dans `choices[0].message.content` et doit être parsé.

## 7. Entrée minimale

```json
{
  "test": "qi",
  "scores": { "raw": 15, "max": 24, "percent": 62.5,
              "byDomain": { "matrices": 5, "series": 4, "verbal": 3, "rotation": 3 } },
  "reliability": { "alpha": null, "sem": null },
  "durationSec": 1180,
  "renderMode": "median",
  "limits": ["non normé", "non diagnostique", "passation non supervisée"]
}
```

Aucune donnée personnelle, aucune réponse brute item par item.

## 8. Prompt système (`prompt.js`)

```
Tu rédiges une interprétation prudente de résultats de test cognitif ou émotionnel.
Règles :
- Ne mentionne jamais de QI, de diagnostic, de trouble ni de percentile.
- Décris des scores bruts, des pourcentages et des domaines relatifs.
- Si alpha est null, dis que la fidélité n'est pas estimable.
- Rappelle chaque limite fournie dans le champ "limites".
- Ton neutre, vouvoiement, 150 mots maximum pour la synthèse.
- N'invente aucune donnée absente de l'entrée.
```

Paramètres : `temperature: 0.2`, `max_tokens: 600`, `stream: false`.

## 9. Garde-fous (`guard.js`)

- Validation du JSON contre le schéma ; une seule nouvelle tentative.
- Mots interdits : « QI de », « diagnostic », « trouble », « surdoué », « déficit », « HPI ».
- Tout nombre cité doit exister dans l'entrée, sinon rejet et repli.
- `mise_en_garde` remplacé par le texte fixe du dépôt.
- Bandeau : « Texte généré par un modèle local, à titre indicatif ».

## 10. Repli (`fallback.js`)

- Domaine le plus haut et le plus bas de la passation, écart en points.
- Rappel de chaque limite, mention de la fidélité non estimable.
- Même schéma de sortie que la voie IA, champ `source: "fallback"`.

## 11. Sécurité et confidentialité

- Hôtes autorisés : `localhost`, `127.0.0.1`, `[::1]`. Aucune URL distante.
- Aucune clé en dur ; le jeton éventuel reste en mémoire de session.
- Aucune télémétrie ; le diagnostic copié ne contient ni jeton ni résultats.
- Option MCP de LM Studio désactivée en v1.

## 12. Planning

| Étape | Durée |
|---|---|
| `settings.js`, `schema.js`, `prompt.js` | 0,5 j |
| `connection.js` et tests | 1 j |
| `client-lmstudio.js`, `guard.js` | 1 j |
| `fallback.js` | 0,5 j |
| `ui-diagnostic.js`, accessibilité | 0,5 j |
| Recette navigateurs, documentation OKF | 0,5 j |
| **Total** | **4 j** |

## 13. Documentation et journalisation

- Fiches OKF : `interpretation/architecture.md`, `garde-fous.md`, `diagnostic-connexion.md`, `limites-ia.md`.
- Limite à publier sur la landing : « L'interprétation textuelle est produite par un modèle local ou par des règles ; elle n'a aucune valeur diagnostique. »
- Entrée au changelog, au journal de refactorisation et au journal des prompts.

## 14. Version 1.1 (MCP, reportée)

- Serveur `iqeq-interpreter` (Node) : outils `get_scoring_rules`, `get_limits`, `get_reference_text`.
- Appel via `/api/v1/chat` avec `integrations` et `allowed_tools`, ou via `mcp.json`.
- Conditions : option serveur correspondante activée, authentification, outils en lecture seule.
- Nouveaux tests de connexion : liste des outils, appel d'un outil, refus d'un outil non autorisé.
