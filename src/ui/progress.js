import { formatDuration, t } from '../utils/i18n.js';

export function renderProgressBar({ currentIndex, totalItems, remainingSec, untimed }) {
  const segments = [];
  for (let i = 0; i < totalItems; i += 1) {
    const cls = i < currentIndex ? 'done' : i === currentIndex ? 'current' : '';
    segments.push(`<span class="progress-segment ${cls}" aria-hidden="true"></span>`);
  }
  const timerCls = untimed ? 'timer-box is-hidden' : 'timer-box';
  const timerText = untimed ? t('timerUntimed', {}, 'Sans chrono') : formatDuration(remainingSec);
  const counter = t(
    'questionCounter',
    { current: currentIndex + 1, total: totalItems },
    `Question ${currentIndex + 1} / ${totalItems}`
  );

  return `
    <div class="progress-wrap">
      <div class="progress-meta">
        <span><strong>${counter}</strong></span>
        <span id="timer-display" class="${timerCls}">${timerText}</span>
      </div>
      <div class="progress-segments" role="progressbar" aria-valuemin="1" aria-valuemax="${totalItems}" aria-valuenow="${currentIndex + 1}">
        ${segments.join('')}
      </div>
    </div>
  `;
}
