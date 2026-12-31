import { initThemeControls } from '../ui/theme.js';
import { initLanguageControl } from '../ui/lang.js';
import { renderDomainChart } from '../ui/results-chart.js';
import { bindCorrigeFilters, renderCorrigeSection } from '../ui/corrige.js';
import { clearResultHistory, loadResultHistory, saveResultRecord } from '../core/storage.js';
import { getQueryParam } from '../core/router.js';
import { buildDomainProfile, describeRange } from '../scoring/profile.js';
import { reliabilityFromSessions } from '../scoring/reliability.js';
import { exportResultJson } from '../export/json.js';
import { exportResultCsv } from '../export/csv.js';
import { parseImportedJson } from '../export/import.js';
import { formatDuration, getDisclaimer, getTestLabel, t } from '../utils/i18n.js';
import { escapeAttr } from '../utils/svg.js';

function renderEmptyState() {
  return `
    <section class="card">
      <h1>${escapeAttr(t('resultsEmptyTitle', {}, 'Aucun résultat enregistré localement'))}</h1>
      <p class="muted">${escapeAttr(t('resultsEmptyDesc', {}, 'Passez un test ou importez un fichier JSON.'))}</p>
      <div class="btn-row">
        <a class="btn btn-primary" href="./test-qi.html">${escapeAttr(t('qiStartBtn', {}, 'Lancer le test QI'))}</a>
        <a class="btn btn-qe" href="./test-qe.html">${escapeAttr(t('qeStartBtn', {}, 'Lancer le test QE'))}</a>
        <label class="btn btn-ghost">${escapeAttr(t('btnImportJson', {}, 'Importer un JSON'))}<input id="import-json-input" type="file" accept="application/json" class="sr-only" /></label>
      </div>
      <div id="import-feedback" class="muted" style="margin-top:0.75rem"></div>
    </section>
  `;
}

function renderComparisonTable(sessions, groupReliability) {
  if (sessions.length < 2) {
    return `<p class="muted">${escapeAttr(t('compareNeedTwo', {}, 'Importez ou réalisez au moins deux passations du même test.'))}</p>`;
  }
  const rows = sessions
    .map(
      (s, i) => `<tr><td>#${i + 1}</td><td>${escapeAttr(s.startedAt.slice(0, 10))}</td><td class="mono">${s.scores.raw} / ${s.scores.max} (${s.scores.percent}%)</td><td class="mono">${formatDuration(s.durationSec)}</td><td class="mono">${s.seed}</td></tr>`
    )
    .join('');

  const alphaText =
    groupReliability.alpha !== null
      ? `Alpha : <strong>${groupReliability.alpha}</strong> • SEM : <strong>${groupReliability.sem}</strong> (${escapeAttr(groupReliability.note)})`
      : escapeAttr(groupReliability.note);

  return `<p>${alphaText}</p><table class="data-table"><thead><tr><th>#</th><th>Date</th><th>${escapeAttr(t('kpiRaw', {}, 'Score'))}</th><th>${escapeAttr(t('kpiDuration', {}, 'Durée'))}</th><th>Seed</th></tr></thead><tbody>${rows}</tbody></table>`;
}

function renderKpiCards(current) {
  return `
    <div class="kpi-grid">
      <div class="kpi-card"><div class="muted">${escapeAttr(t('kpiRaw', {}, 'Score brut'))}</div><div class="kpi-value">${current.scores.raw} / ${current.scores.max}</div></div>
      <div class="kpi-card"><div class="muted">${escapeAttr(t('kpiPercent', {}, 'Réussite'))}</div><div class="kpi-value">${current.scores.percent}%</div></div>
      <div class="kpi-card"><div class="muted">${escapeAttr(t('kpiDuration', {}, 'Durée'))}</div><div class="kpi-value">${formatDuration(current.durationSec)}</div></div>
      <div class="kpi-card"><div class="muted">${escapeAttr(t('kpiSeed', {}, 'Graine'))}</div><div class="kpi-value">${current.seed}</div></div>
    </div>
  `;
}

function renderQeDiagnostics(current) {
  const details = current.qeDetails;
  if (!details) return '';
  const warnings = details.flags?.warnings || [];
  const warnHtml = warnings.length
    ? `<div class="notice"><strong>${escapeAttr(t('qeFlagsTitle', {}, 'Alertes :'))}</strong><ul>${warnings.map((w) => `<li>${escapeAttr(w)}</li>`).join('')}</ul></div>`
    : '';
  const gap = details.gap;
  const gapHtml =
    gap && gap.meanGap != null
      ? `<p><strong>${escapeAttr(t('qeGapLabel', {}, 'Écart exploratoire :'))}</strong> <span class="mono">${gap.meanGap}</span></p>`
      : '';
  const disp = details.profile?.dispersion ?? 0;
  return `<section class="section card"><h2>${escapeAttr(t('sectionQeDiag', {}, 'Indicateurs QE SJT'))}</h2>${warnHtml}${gapHtml}<p class="muted">${escapeAttr(t('qeDispersion', {}, 'Dispersion :'))} <span class="mono">${disp}</span></p></section>`;
}

function renderResultsView(current, sameTestSessions) {
  const profile = current.qeDetails?.profile?.domains
    ? current.qeDetails.profile.domains.map((d) => ({ key: d.key, label: d.label, correct: d.credit, total: d.maxCredit, percent: d.percent }))
    : buildDomainProfile(current.responses);
  const groupRel = reliabilityFromSessions(sameTestSessions);
  const effective = { ...current, reliability: groupRel.alpha !== null ? groupRel : current.reliability };

  return `
    <section class="card">
      <span class="badge ${current.test === 'qe' ? 'badge-qe' : ''}">${escapeAttr(getTestLabel(current.test))}</span>
      <h1>${escapeAttr(t('resultsTitle', {}, 'Résultats indicatifs'))}</h1>
      <div class="notice"><strong>${escapeAttr(t('resultsReminder', {}, 'Rappel :'))}</strong> ${escapeAttr(getDisclaimer(current.test) || current.disclaimer)}</div>
      ${renderKpiCards(current)}
      <p class="muted">${escapeAttr(describeRange(effective))}</p>
      <div class="btn-row">
        <button class="btn btn-primary" type="button" data-action="export-json">${escapeAttr(t('btnExportJson', {}, 'Exporter JSON'))}</button>
        <button class="btn btn-ghost" type="button" data-action="export-csv">${escapeAttr(t('btnExportCsv', {}, 'Exporter CSV'))}</button>
        <label class="btn btn-ghost">${escapeAttr(t('btnImportJson', {}, 'Importer un JSON'))}<input id="import-json-input" type="file" accept="application/json" class="sr-only" /></label>
        <button class="btn btn-ghost" type="button" data-action="clear-history">${escapeAttr(t('btnClearHistory', {}, 'Effacer'))}</button>
      </div>
      <div id="import-feedback" class="muted" style="margin-top:0.75rem"></div>
    </section>
    ${renderQeDiagnostics(current)}
    <section class="section card"><h2>${escapeAttr(t('sectionProfile', {}, 'Profil par domaine'))}</h2>${renderDomainChart(profile)}</section>
    ${renderCorrigeSection(current.corrige, 'all')}
    <section class="section card"><h2>${escapeAttr(t('sectionCompare', { count: sameTestSessions.length }, 'Comparaison'))}</h2>${renderComparisonTable(sameTestSessions, groupRel)}</section>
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
      if (feedback) feedback.textContent = res.error;
      return;
    }
    saveResultRecord(res.data);
    onUpdated();
  });
}

async function initResultsPage() {
  initThemeControls();
  await initLanguageControl();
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
    bindCorrigeFilters(root, current.corrige);
    bindImport(render);
  }

  window.addEventListener('iqeq:langchange', render);
  render();
}

initResultsPage();
