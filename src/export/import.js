const REQUIRED_KEYS = [
  'schemaVersion',
  'test',
  'startedAt',
  'durationSec',
  'seed',
  'responses',
  'scores',
  'reliability',
  'disclaimer'
];

export function validateResultObject(obj) {
  if (!obj || typeof obj !== 'object') {
    return { valid: false, error: 'Objet JSON invalide.' };
  }
  for (const key of REQUIRED_KEYS) {
    if (!(key in obj)) {
      return { valid: false, error: `Champ obligatoire manquant : ${key}` };
    }
  }
  if (obj.schemaVersion !== '1.0.0') {
    return { valid: false, error: `Version de schéma non supportée : ${obj.schemaVersion}` };
  }
  if (obj.test !== 'qi' && obj.test !== 'qe') {
    return { valid: false, error: `Type de test invalide : ${obj.test}` };
  }
  if (!Array.isArray(obj.responses)) {
    return { valid: false, error: 'Le champ responses doit être un tableau.' };
  }
  return { valid: true, error: null };
}

export function parseImportedJson(rawText) {
  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { valid: false, data: null, error: 'Fichier JSON illisible.' };
  }
  const check = validateResultObject(parsed);
  if (!check.valid) return { valid: false, data: null, error: check.error };
  return { valid: true, data: parsed, error: null };
}
