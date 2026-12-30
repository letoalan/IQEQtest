import { initThemeControls } from '../ui/theme.js';
import { renderDomainChart } from '../ui/results-chart.js';
import { clearResultHistory, loadResultHistory, saveResultRecord } from '../core/storage.js';
import { getQueryParam } from '../core/router.js';
import { buildDomainProfile, describeRange } from '../scoring/profile.js';
import { reliabilityFromSessions } from '../scoring/reliability.js';
import { exportResultJson } from '../export/json.js';
import { exportResultCsv } from '../export/csv.js';
import { parseImportedJson } from '../export/import.js';
import { formatDuration, TEST_LABELS } from '../utils/i18n.js';
import { escapeAttr } from '../utils/svg.js';

function renderEmptyState() {
  return `
    <section class="card">
      <h1>Aucun résultat enregistré localement</h1>
      <p class="muted">
        Passez un test de QI ou de QE, ou importez un fichier JSON exporté précédemment pour
        consulter et comparer des passations.
      </p>
      <div class="btn-row">
        <a class="btn btn-primary" href="./test-qi.html">Lancer le test QI</a>
        <a class="btn btn-qe" href="./test-qe.html">Lancer le test QE</a>
        <label class="btn btn-ghost">
          Importer un JSON
          <input id="import-json-input" type="file" accept="application/json" class="sr-only" />
        </label>
      </div>
      <div id="import-feedback" class="muted" style="margin-top:0.75rem"></div>
    </section>
  `;
}

function renderComparisonTable(sessions, groupReliability) {
  if (sessions.length < 2) {
    return '<p class="muted">Importez ou réalisez au moins deux passations du même test pour calculer l’alpha de Cronbach et comparer les scores.</p>';
  }
  const rows = sessions
    .map(
      (s, i) => `
      <tr>
        <td>#${i + 1}</td>
        <td>${escapeAttr(s.startedAt.slice(0, 10))}</td>
        <td class="mono">${s.scores.raw} / ${s.scores.max} (${s.scores.percent}%)</td>
        <td class="mono">${formatDuration(s.durationSec)}</td>
        <td class="mono">${s.seed}</td>
      </tr>`
    )
    .join('');

  const alphaText =
    groupReliability.alpha !== null
      ? `Alpha de Cronbach : <strong>${groupReliability.alpha}</strong> • SEM : <strong>${groupReliability.sem}</strong> (${escapeAttr(groupReliability.note)})`
      : `Fidélité : ${escapeAttr(groupReliability.note)}`;

  return `<p>${alphaText}</p>
    <table class="data-table">
      <thead><tr><th>Session</th><th>Date</th><th>Score brut</th><th>Durée</th><th>Graine</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>`;
}

function renderKpiCards(current) {
  return `
    <div class="kpi-grid">
      <div class="kpi-card"><div class="muted">Score brut</div><div class="kpi-value">${current.scores.raw} / ${current.scores.max}</div></div>
      <div class="kpi-card"><div class="muted">Réussite</div><div class="kpi-value">${current.scores.percent}%</div></div>
      <div class="kpi-card"><div class="muted">Durée</div><div class="kpi-value">${formatDuration(current.durationSec)}</div></div>
      <div class="kpi-card"><div class="muted">Graine (reproductibilité)</div><div class="kpi-value">${current.seed}</div></div>
    </div>
  `;
}

function renderQeDiagnostics(current) {
  const details = current.qeDetails;
  if (!details) return '';
  const warnings = details.flags?.warnings || [];
  const warnHtml = warnings.length
    ? `<div class="notice"><strong>Alertes qualité de passation :</strong><ul>${warnings.map((w) => `<li>${escapeAttr(w)}</li>`).join('')}</ul></div>`
    : '';
  const gap = details.gap;
  const gapHtml =
    gap && gap.meanGap != null
      ? `<p><strong>Écart exploratoire (« devrait » − « feriez ») :</strong> <span class="mono">${gap.meanGap}</span> (${escapeAttr(gap.note)}). <span class="muted">${escapeAttr(gap.disclaimer)}</span></p>`
      : '';
  const disp = details.profile?.dispersion ?? 0;
  return `<section class="section card"><h2>Indicateurs QE SJT (crédit partiel)</h2>${warnHtml}${gapHtml}<p class="muted">Dispersion des crédits : <span class="mono">${disp}</span></p></section>`;
}

function renderResultsView(current, sameTestSessions) {
  const profile = current.qeDetails?.profile?.domains
    ? current.qeDetails.profile.domains.map((d) => ({ key: d.key, label: d.label, correct: d.credit, total: d.maxCredit, percent: d.percent }))
    : buildDomainProfile(current.responses);
  const groupRel = reliabilityFromSessions(sameTestSessions);
  const effective = { ...current, reliability: groupRel.alpha !== null ? groupRel : current.reliability };

  return `
    <section class="card">
      <span class="badge ${current.test === 'qe' ? 'badge-qe' : ''}">${TEST_LABELS[current.test]}</span>
      <h1>Résultats indicatifs</h1>
      <div class="notice"><strong>Rappel méthodologique :</strong> ${escapeAttr(current.disclaimer)}</div>
      ${renderKpiCards(current)}
      <p class="muted">${escapeAttr(describeRange(effective))}</p>
      <div class="btn-row">
        <button class="btn btn-primary" type="button" data-action="export-json">Exporter JSON (v1)</button>
        <button class="btn btn-ghost" type="button" data-action="export-csv">Exporter CSV</button>
        <label class="btn btn-ghost">Importer un JSON<input id="import-json-input" type="file" accept="application/json" class="sr-only" /></label>
        <button class="btn btn-ghost" type="button" data-action="clear-history">Effacer l'historique local</button>
      </div>
      <div id="import-feedback" class="muted" style="margin-top:0.75rem"></div>
    </section>
    ${renderQeDiagnostics(current)}
    <section class="section card"><h2>Profil par domaine</h2>${renderDomainChart(profile)}</section>
    <section class="section card"><h2>Comparaison et fidélité (${sameTestSessions.length} passation(s) ${current.test.toUpperCase()})</h2>${renderComparisonTable(sameTestSessions, groupRel)}</section>
  `;
}

function bindImport(onUpdated) {
  const input = document.getElementById('import-json-input');
  const feedback = document.getElementById('import-feedback');
  if (!input) return;
  input.addEventListener('change', async () => {
    const file = input.files?.[0];
    if (!file) return;
    const res = parseImportedJson(await file.text());
    if (!res.valid) {
      if (feedback) feedback.textContent = `Erreur d'import : ${res.error}`;
      return;
    }
    saveResultRecord(res.data);
    onUpdated();
  });
}

function initResultsPage() {
  initThemeControls();
  const root = document.getElementById('results-app');
  if (!root) return;

  function render() {
    const history = loadResultHistory();
    if (history.length === 0) {
      root.innerHTML = renderEmptyState();
      return bindImport(render);
    }
    const requestedTest = getQueryParam('test');
    const current = requestedTest ? history.find((r) => r.test === requestedTest) || history[0] : history[0];
    const sameTest = history.filter((r) => r.test === current.test);
    root.innerHTML = renderResultsView(current, sameTest);
    root.querySelector('[data-action="export-json"]')?.addEventListener('click', () => exportResultJson(current));
    root.querySelector('[data-action="export-csv"]')?.addEventListener('click', () => exportResultCsv(current));
    root.querySelector('[data-action="clear-history"]')?.addEventListener('click', () => {
      clearResultHistory();
      render();
    });
    bindImport(render);
  }

  render();
}

initResultsPage();
