export function announce(message, doc = document) {
  let region = doc.getElementById('a11y-live-region');
  if (!region) {
    region = doc.createElement('div');
    region.id = 'a11y-live-region';
    region.className = 'sr-only';
    region.setAttribute('aria-live', 'polite');
    region.setAttribute('aria-atomic', 'true');
    doc.body.appendChild(region);
  }
  region.textContent = '';
  requestAnimationFrame(() => {
    region.textContent = message;
  });
}

export function prefersReducedMotion(win = globalThis) {
  return Boolean(win.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}

export function bindOptionKeyboard(container, onSelect) {
  container.addEventListener('keydown', (event) => {
    const buttons = [...container.querySelectorAll('.option-btn')];
    const currentIdx = buttons.indexOf(document.activeElement);
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      event.preventDefault();
      const next = buttons[(currentIdx + 1) % buttons.length];
      next?.focus();
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      event.preventDefault();
      const prev = buttons[(currentIdx - 1 + buttons.length) % buttons.length];
      prev?.focus();
    } else if (/^[1-6]$/.test(event.key)) {
      const idx = Number(event.key) - 1;
      if (buttons[idx]) {
        event.preventDefault();
        onSelect(idx);
      }
    }
  });
}
