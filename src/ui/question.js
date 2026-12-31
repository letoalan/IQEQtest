import { labelDomain, t } from '../utils/i18n.js';
import { escapeAttr } from '../utils/svg.js';

function localizePrompt(item) {
  if (item.family === 'matrices') return t('promptMatrix', {}, item.prompt);
  if (item.family === 'series') return t('promptSeries', {}, item.prompt);
  if (item.family === 'rotation') return t('promptRotation', {}, item.prompt);
  return item.prompt;
}

function localizeStimulusText(item) {
  if (item.sjt && item.instruction === 'feriez') return t('promptQeWould', {}, item.stimulusText);
  if (item.sjt && item.instruction === 'devrait') return t('promptQeShould', {}, item.stimulusText);
  return item.stimulusText;
}

function renderStimulus(item) {
  if (item.stimulusSvg) return `<div class="stimulus-box">${item.stimulusSvg}</div>`;
  const text = localizeStimulusText(item);
  if (text) {
    return `<div class="stimulus-box"><p class="mono" style="margin:0;font-size:1.15rem">${escapeAttr(text)}</p></div>`;
  }
  return '';
}

function renderOptions(item, currentAnswer) {
  const btnCls = item.visualOptions ? 'option-btn visual-option' : 'option-btn';
  const figPrefix = t('figurePrefix', {}, 'Figure');
  return item.options
    .map((opt, idx) => {
      const checked = currentAnswer === idx ? 'true' : 'false';
      const label =
        item.family === 'rotation' && opt.label.startsWith('Figure ')
          ? `${figPrefix} ${opt.label.slice(7)}`
          : opt.label;
      const content = opt.svg
        ? `${opt.svg}<span class="muted">${escapeAttr(label)}</span>`
        : `<span>${escapeAttr(label)}</span>`;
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
      <h2>${escapeAttr(localizePrompt(item))}</h2>
      ${renderStimulus(item)}
      <div class="${gridClass}" role="radiogroup" aria-label="Options">
        ${renderOptions(item, currentAnswer)}
      </div>
      <div class="btn-row">
        <button class="btn btn-ghost" type="button" data-action="prev" ${prevDisabled}>${escapeAttr(t('btnPrev', {}, 'Précédent'))}</button>
        <button class="btn btn-ghost" type="button" data-action="skip">${escapeAttr(t('btnSkip', {}, 'Je ne sais pas / Passer'))}</button>
        <button class="btn btn-ghost" type="button" data-action="pause">${escapeAttr(t('btnPause', {}, 'Pause'))}</button>
        <button class="btn btn-ghost" type="button" data-action="toggle-timer">${escapeAttr(t('btnToggleTimer', {}, 'Afficher / masquer le chrono'))}</button>
      </div>
    </article>
  `;
}
