export function getQueryParam(name, search = globalThis.location?.search || '') {
  const params = new URLSearchParams(search);
  return params.get(name);
}

export function navigateToResults(testType, win = globalThis) {
  const target = `./resultats.html?test=${encodeURIComponent(testType)}`;
  if (win.location) {
    win.location.href = target;
  }
  return target;
}
