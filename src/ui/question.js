import { labelDomain } from '../utils/i18n.js';
import { escapeAttr } from '../utils/svg.js';

function renderStimulus(item) {
  if (item.stimulusSvg) return `<div class="stimulus-box">${item.stimulusSvg}</div>`;
  if (item.stimulusText) {
    return `<div class="stimulus-box"><p class="mono" style="margin:0;font-size:1.15rem">${escapeAttr(item.stimulusText)}</p></div>`;
  }
  return '';
}

function renderOptions(item, currentAnswer) {
  const btnCls = item.visualOptions ? 'option-btn visual-option' : 'option-btn';
  return item.options
    .map((opt, idx) => {
      const checked = currentAnswer === idx ? 'true' : 'false';
      const content = opt.svg
        ? `${opt.svg}<span class="muted">${escapeAttr(opt.label)}</span>`
        : `<span>${escapeAttr(opt.label)}</span>`;
      return `<button class="${btnCls}" type="button" role="radio" aria-checked="${checked}" data-choice="${idx}"><span class="option-key" aria-hidden="true">${idx + 1}</span>${content}</button>`;
    })
    .join('');
}

export function renderQuestionCard(item, { currentIndex = 0, currentAnswer = null } = {}) {
  const gridClass = item.visualOptions ? 'options-grid visual-grid' : 'options-grid';
  const prevDisabled = currentIndex === 0 ? 'disabled' : '';
  return `
    <article class="card">
      <span class="badge">${escapeAttr(labelDomain(item.family))}</span>
      <h2>${escapeAttr(item.prompt)}</h2>
      ${renderStimulus(item)}
      <div class="${gridClass}" role="radiogroup" aria-label="Choix de réponse">
        ${renderOptions(item, currentAnswer)}
      </div>
      <div class="btn-row">
        <button class="btn btn-ghost" type="button" data-action="prev" ${prevDisabled}>Précédent</button>
        <button class="btn btn-ghost" type="button" data-action="skip">Je ne sais pas / Passer</button>
        <button class="btn btn-ghost" type="button" data-action="pause">Pause</button>
        <button class="btn btn-ghost" type="button" data-action="toggle-timer">Afficher / masquer le chrono</button>
      </div>
    </article>
  `;
}
