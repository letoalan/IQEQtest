import { getLang, getTestLabel, t } from '../utils/i18n.js';

export function renderIntroView(testType, hasSaved, itemCount, passageNumber = 1) {
  const resumeBtn = hasSaved
    ? `<button class="btn btn-primary" type="button" data-action="resume-saved">${t('btnResumeSaved', {}, 'Reprendre la session en cours')}</button>`
    : '';
  const extraNotice =
    testType === 'qe'
      ? `<p class="muted">${t('introNoticeQe', {}, 'Format SJT v2 à crédit partiel (184 items).')}</p>`
      : `<p class="muted">${t('introNoticeQi', {}, 'Format inspiré de l’ICAR-16 (1 280 tâches).')}</p>`;
  const itcNotice =
    getLang() !== 'fr' && t('itcBankNotice', {}, '')
      ? `<div class="notice">${t('itcBankNotice', {}, '')}</div>`
      : '';

  return `
    <section class="card">
      <span class="badge ${testType === 'qe' ? 'badge-qe' : ''}">${getTestLabel(testType)} • ${t('introPassage', { num: passageNumber }, `Passage #${passageNumber}`)}</span>
      <h1>${t('introReady', {}, 'Prêt à commencer ?')}</h1>
      <p>${t('introCount', { count: itemCount }, `Ce passage comprend ${itemCount} questions.`)}</p>
      ${extraNotice}
      ${itcNotice}
      <label style="display:flex;align-items:center;gap:0.5rem;margin:1rem 0;">
        <input id="untimed-toggle" type="checkbox" checked />
        <span>${t('introUntimed', {}, 'Passation à temps libre (modalité ICAR-16 par défaut)')}</span>
      </label>
      <div class="btn-row">
        ${resumeBtn}
        <button class="btn ${hasSaved ? 'btn-ghost' : 'btn-primary'}" type="button" data-action="start-new">
          ${hasSaved ? t('btnStartNew', {}, 'Démarrer un nouveau passage') : t('btnStartFirst', {}, 'Commencer le passage')}
        </button>
      </div>
    </section>
  `;
}

export function renderPauseView(snap) {
  return `
    <section class="card">
      <span class="badge badge-warn">${t('pauseBadge', {}, 'Session en pause')}</span>
      <h2>${t('pauseTitle', {}, 'Progression sauvegardée localement')}</h2>
      <p>${t('pauseAnswered', { done: snap.responses.length, total: snap.totalItems }, `Vous avez répondu à ${snap.responses.length} question(s) sur ${snap.totalItems}.`)}</p>
      <div class="btn-row">
        <button class="btn btn-primary" type="button" data-action="resume">${t('btnResume', {}, 'Reprendre le test')}</button>
        <button class="btn btn-ghost" type="button" data-action="finish-now">${t('btnFinishNow', {}, 'Terminer et voir les résultats')}</button>
        <button class="btn btn-ghost" type="button" data-action="restart">${t('btnRestart', {}, 'Recommencer à zéro')}</button>
      </div>
    </section>
  `;
}
