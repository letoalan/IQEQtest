import { filterCorrige } from '../scoring/corrige.js';
import { labelDomain, t } from '../utils/i18n.js';
import { escapeAttr } from '../utils/svg.js';

function getStatusMeta(status) {
  if (status === 'correct') return { icon: '✓', text: t('statusCorrect', {}, 'Réussi'), cls: 'badge' };
  if (status === 'partial') return { icon: '≈', text: t('statusPartial', {}, 'Acceptable'), cls: 'badge badge-warn' };
  if (status === 'skipped') return { icon: '—', text: t('statusSkipped', {}, 'Passé'), cls: 'badge' };
  return { icon: '✕', text: t('statusIncorrect', {}, 'À revoir'), cls: 'badge badge-warn' };
}

function renderOptionScale(optionLevels) {
  if (!Array.isArray(optionLevels) || optionLevels.length === 0) return '';
  const rows = [...optionLevels]
    .sort((a, b) => b.key - a.key)
    .map((o) => `<li><span class="mono">[${o.key}/2]</span> ${escapeAttr(o.label)}</li>`)
    .join('');
  return `<ul class="muted" style="margin:0.5rem 0 0;padding-left:1.25rem">${rows}</ul>`;
}

function renderVisualOptionTag(opt) {
  const tags = [];
  if (opt.isExpected) tags.push(t('corrigeTagExpected', {}, '✓ Attendue'));
  if (opt.isChosen) tags.push(t('corrigeTagChosen', {}, 'Votre choix'));
  return tags.length ? ` • ${tags.join(' • ')}` : '';
}

function renderRotationVisuals(visuals) {
  if (!visuals || !Array.isArray(visuals.options)) return '';
  const refTitle = t('corrigeRefFigure', {}, 'Figure de référence');
  const refBlock = visuals.stimulusSvg
    ? `<div style="margin:0.5rem 0"><div class="muted" style="font-size:0.85rem;margin-bottom:0.25rem">${escapeAttr(refTitle)}</div><div class="stimulus-box" style="margin:0;padding:0.5rem">${visuals.stimulusSvg}</div></div>`
    : '';
  const optsHtml = visuals.options
    .map((opt) => {
      const border = opt.isExpected ? '2px solid var(--ok)' : opt.isChosen ? '2px solid var(--warn)' : '1px solid var(--border)';
      return `<figure style="margin:0;padding:0.5rem;border:${border};border-radius:8px;text-align:center;background:var(--surface)">${opt.svg}<figcaption class="muted" style="font-size:0.85rem;margin-top:0.25rem">${escapeAttr(opt.label + renderVisualOptionTag(opt))}</figcaption></figure>`;
    })
    .join('');
  return `${refBlock}<div class="options-grid visual-grid" style="margin:0.5rem 0">${optsHtml}</div>`;
}

function renderCorrigeItem(entry, index) {
  const meta = getStatusMeta(entry.status);
  const stimulus = entry.stimulusText
    ? `<p class="mono muted" style="margin:0.25rem 0">${escapeAttr(entry.stimulusText)}</p>`
    : '';
  const scoreBadge = `${meta.icon} ${meta.text} (${entry.credit}/${entry.maxCredit})`;

  return `
    <article class="kpi-card" style="margin-bottom:0.75rem">
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:0.5rem;align-items:center">
        <strong>#${index + 1} • ${escapeAttr(labelDomain(entry.family))}</strong>
        <span class="${meta.cls}" style="margin:0">${escapeAttr(scoreBadge)}</span>
      </div>
      <p style="margin:0.5rem 0 0.25rem">${escapeAttr(entry.prompt)}</p>
      ${stimulus}
      ${renderRotationVisuals(entry.visuals)}
      <p style="margin:0.35rem 0"><strong>${escapeAttr(t('corrigeYourAnswer', {}, 'Votre réponse :'))}</strong> ${escapeAttr(entry.chosenLabel)}</p>
      <p style="margin:0.35rem 0"><strong>${escapeAttr(t('corrigeExpected', {}, 'Réponse attendue :'))}</strong> ${escapeAttr(entry.expectedLabel)}</p>
      ${entry.explanation ? `<p class="muted" style="margin:0.35rem 0">${escapeAttr(entry.explanation)}</p>` : ''}
      ${renderOptionScale(entry.optionLevels)}
    </article>
  `;
}

export function renderCorrigeSection(corrige, filter = 'all') {
  if (!Array.isArray(corrige) || corrige.length === 0) {
    return `<section class="section card"><h2>${escapeAttr(t('corrigeTitle', { count: 0 }, 'Corrigé détaillé'))}</h2><p class="muted">${escapeAttr(t('corrigeEmpty', {}, 'Le corrigé détaillé est disponible pour toutes les nouvelles passations QI et QE.'))}</p></section>`;
  }
  const filtered = filterCorrige(corrige, filter);
  const reviewCount = corrige.filter((e) => e.status !== 'correct').length;
  const listHtml = filtered.length
    ? filtered.map((entry, idx) => renderCorrigeItem(entry, idx)).join('')
    : `<p class="muted">${escapeAttr(t('corrigeNoneInFilter', {}, 'Aucun item dans cette catégorie.'))}</p>`;

  return `
    <section class="section card" id="corrige-section">
      <h2>${escapeAttr(t('corrigeTitle', { count: corrige.length }, `Corrigé détaillé de l'épreuve (${corrige.length} items)`))}</h2>
      <div class="btn-row" role="group" style="margin-bottom:1rem">
        <button class="btn ${filter === 'all' ? 'btn-primary' : 'btn-ghost'}" type="button" data-corrige-filter="all">${escapeAttr(t('corrigeFilterAll', { count: corrige.length }, `Tout (${corrige.length})`))}</button>
        <button class="btn ${filter === 'review' ? 'btn-primary' : 'btn-ghost'}" type="button" data-corrige-filter="review">${escapeAttr(t('corrigeFilterReview', { count: reviewCount }, `À revoir (${reviewCount})`))}</button>
        <button class="btn ${filter === 'correct' ? 'btn-primary' : 'btn-ghost'}" type="button" data-corrige-filter="correct">${escapeAttr(t('corrigeFilterCorrect', { count: corrige.length - reviewCount }, `Réussis (${corrige.length - reviewCount})`))}</button>
      </div>
      <div id="corrige-list">${listHtml}</div>
    </section>
  `;
}

export function bindCorrigeFilters(root, corrige) {
  if (!Array.isArray(corrige) || corrige.length === 0) return;
  for (const btn of root.querySelectorAll('[data-corrige-filter]')) {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-corrige-filter') || 'all';
      const section = root.querySelector('#corrige-section');
      if (!section) return;
      section.outerHTML = renderCorrigeSection(corrige, mode);
      bindCorrigeFilters(root, corrige);
    });
  }
}
