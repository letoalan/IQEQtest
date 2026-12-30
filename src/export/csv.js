import { triggerFileDownload } from './json.js';

function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replaceAll('"', '""')}"`;
  }
  return str;
}

export function serializeResultCsv(result) {
  const headers = ['test', 'seed', 'startedAt', 'itemId', 'family', 'answer', 'correct', 'rtMs'];
  const rows = [headers.join(',')];
  for (const r of result.responses || []) {
    rows.push(
      [
        result.test,
        result.seed,
        result.startedAt,
        r.itemId,
        r.family,
        r.answer,
        r.correct,
        r.rtMs
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }
  return rows.join('\n');
}

export function exportResultCsv(result, doc = document) {
  const date = (result.startedAt || new Date().toISOString()).slice(0, 10);
  const filename = `resultat-${result.test}-${date}.csv`;
  triggerFileDownload(serializeResultCsv(result), filename, 'text/csv;charset=utf-8', doc);
  return filename;
}
