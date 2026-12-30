export function serializeResultJson(result) {
  return JSON.stringify(result, null, 2);
}

export function triggerFileDownload(content, filename, mimeType, doc = document) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = doc.createElement('a');
  link.href = url;
  link.download = filename;
  doc.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportResultJson(result, doc = document) {
  const date = (result.startedAt || new Date().toISOString()).slice(0, 10);
  const filename = `resultat-${result.test}-${date}.json`;
  triggerFileDownload(serializeResultJson(result), filename, 'application/json', doc);
  return filename;
}
