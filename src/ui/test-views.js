import { TEST_LABELS } from '../utils/i18n.js';

export function renderIntroView(testType, hasSaved, itemCount, passageNumber = 1) {
  const resumeBtn = hasSaved
    ? '<button class="btn btn-primary" type="button" data-action="resume-saved">Reprendre la session en cours</button>'
    : '';
  const extraNotice =
    testType === 'qe'
      ? '<p class="muted"><strong>Format SJT v2 à crédit partiel :</strong> situations originales rédigées en français, non étalonnées, avec dilemmes (crédit 0/1/2) et paires « devrait / feriez ». Une clé par consensus reflète une norme sociale, pas une vérité objective.</p>'
      : '<p class="muted"><strong>Format inspiré de l’ICAR-16 :</strong> 4 blocs de 4 exercices (verbal, suites, matrices, rotation 3D) tirés d’une banque de 320 tâches. Aucune tâche ne se répète avant au moins 10 passages. Passation auto-rythmée (temps libre par défaut) et option « Je ne sais pas ».</p>';

  return `
    <section class="card">
      <span class="badge ${testType === 'qe' ? 'badge-qe' : ''}">${TEST_LABELS[testType]} • Passage #${passageNumber}</span>
      <h1>Prêt à commencer ?</h1>
      <p>Ce passage comprend <strong>${itemCount} questions</strong>. Vos réponses et l’historique de rotation restent 100 % locaux dans votre navigateur.</p>
      ${extraNotice}
      <label style="display:flex;align-items:center;gap:0.5rem;margin:1rem 0;">
        <input id="untimed-toggle" type="checkbox" checked />
        <span>Passation à temps libre (modalité ICAR-16 par défaut ; décochez pour activer un chrono de 20 min)</span>
      </label>
      <div class="btn-row">
        ${resumeBtn}
        <button class="btn ${hasSaved ? 'btn-ghost' : 'btn-primary'}" type="button" data-action="start-new">
          ${hasSaved ? 'Démarrer un nouveau passage' : 'Commencer le passage'}
        </button>
      </div>
    </section>
  `;
}

export function renderPauseView(snap) {
  return `
    <section class="card">
      <span class="badge badge-warn">Session en pause</span>
      <h2>Progression sauvegardée localement</h2>
      <p>Vous avez répondu à <strong>${snap.responses.length}</strong> question(s) sur ${snap.totalItems}.</p>
      <div class="btn-row">
        <button class="btn btn-primary" type="button" data-action="resume">Reprendre le test</button>
        <button class="btn btn-ghost" type="button" data-action="finish-now">Terminer et voir les résultats</button>
        <button class="btn btn-ghost" type="button" data-action="restart">Recommencer à zéro</button>
      </div>
    </section>
  `;
}
