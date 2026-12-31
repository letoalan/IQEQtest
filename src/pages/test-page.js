import { initThemeControls } from '../ui/theme.js';
import { initLanguageControl } from '../ui/lang.js';
import { announce, bindOptionKeyboard } from '../ui/a11y.js';
import { renderProgressBar } from '../ui/progress.js';
import { renderQuestionCard } from '../ui/question.js';
import { renderIntroView, renderPauseView } from '../ui/test-views.js';
import { createRunner, STATES } from '../core/runner.js';
import { createTimer } from '../core/timer.js';
import { loadPoolState, recordPassageTasks } from '../core/passage-pool.js';
import {
  clearActiveSession,
  loadActiveSession,
  saveActiveSession,
  saveResultRecord
} from '../core/storage.js';
import { navigateToResults } from '../core/router.js';
import { loadTestItemsFromBanks } from '../items/bank-loader.js';
import { buildResultPayload } from '../scoring/profile.js';
import { buildCorrige } from '../scoring/corrige.js';
import { enrichQePayload } from '../scoring/qe-profile.js';
import { generateSeed } from '../utils/rng.js';
import { formatDuration } from '../utils/i18n.js';

const DURATION_SEC = 1200;

async function buildItems(testType, seed, poolState) {
  return loadTestItemsFromBanks(testType, {
    seed,
    nextPassage: poolState.passage + 1,
    lastSeen: poolState.lastSeen
  });
}

function persistState(ctx) {
  const snap = ctx.runner.snapshot();
  const elapsedSec = ctx.timer ? ctx.timer.getState().elapsedSec : ctx.saved?.elapsedSec || 0;
  saveActiveSession(ctx.testType, { ...snap, elapsedSec, poolSnapshot: ctx.poolState });
}

function completeSession(ctx) {
  ctx.timer?.stop();
  const snap = ctx.runner.snapshot();
  const elapsed = ctx.timer ? ctx.timer.getState().elapsedSec : 0;
  const basePayload = buildResultPayload({
    testType: ctx.testType,
    startedAt: snap.startedAt,
    durationSec: elapsed,
    seed: snap.seed,
    responses: snap.responses,
    totalItems: snap.totalItems
  });
  const enriched = ctx.testType === 'qe' ? enrichQePayload(basePayload, ctx.items) : basePayload;
  const payload = { ...enriched, corrige: buildCorrige(ctx.items, snap.responses) };
  recordPassageTasks(ctx.testType, ctx.items.map((item) => item.id));
  clearActiveSession(ctx.testType);
  saveResultRecord(payload);
  navigateToResults(ctx.testType);
}

function startSessionTimer(ctx, initialElapsed, isUntimed) {
  ctx.timer?.stop();
  ctx.timer = createTimer({
    durationSec: DURATION_SEC,
    elapsedSec: initialElapsed,
    onTick: ({ remainingSec }) => {
      const el = document.getElementById('timer-display');
      if (el && !ctx.hideTimer) el.textContent = formatDuration(remainingSec);
    },
    onExpire: () => {
      if (!isUntimed) {
        ctx.runner.finishEarly();
        completeSession(ctx);
      }
    }
  });
  ctx.timer.start();
}

function bindIntroEvents(ctx, render) {
  ctx.root.querySelector('[data-action="start-new"]')?.addEventListener('click', async () => {
    const untimed = Boolean(document.getElementById('untimed-toggle')?.checked);
    ctx.hideTimer = untimed;
    clearActiveSession(ctx.testType);
    ctx.poolState = loadPoolState(ctx.testType);
    ctx.seed = generateSeed();
    ctx.items = await buildItems(ctx.testType, ctx.seed, ctx.poolState);
    ctx.runner = createRunner({ testType: ctx.testType, items: ctx.items, seed: ctx.seed });
    ctx.runner.start({ isUntimed: untimed });
    startSessionTimer(ctx, 0, untimed);
    persistState(ctx);
    render();
  });
  ctx.root.querySelector('[data-action="resume-saved"]')?.addEventListener('click', () => {
    ctx.hideTimer = ctx.saved?.untimed ?? true;
    ctx.runner.resume();
    startSessionTimer(ctx, ctx.saved?.elapsedSec || 0, ctx.hideTimer);
    render();
  });
}

function bindPauseEvents(ctx, render) {
  ctx.root.querySelector('[data-action="resume"]')?.addEventListener('click', () => {
    ctx.runner.resume();
    ctx.timer?.start();
    render();
  });
  ctx.root.querySelector('[data-action="finish-now"]')?.addEventListener('click', () => {
    ctx.runner.finishEarly();
    completeSession(ctx);
  });
  ctx.root.querySelector('[data-action="restart"]')?.addEventListener('click', () => {
    clearActiveSession(ctx.testType);
    window.location.reload();
  });
}

function bindQuestionEvents(ctx, render) {
  const selectChoice = (idx) => {
    ctx.runner.answer(idx);
    persistState(ctx);
    render();
  };
  for (const btn of ctx.root.querySelectorAll('[data-choice]')) {
    btn.addEventListener('click', () => selectChoice(Number(btn.dataset.choice)));
  }
  const group = ctx.root.querySelector('[role="radiogroup"]');
  if (group) bindOptionKeyboard(group, selectChoice);
  ctx.root.querySelector('[data-action="prev"]')?.addEventListener('click', () => {
    ctx.runner.prev();
    persistState(ctx);
    render();
  });
  ctx.root.querySelector('[data-action="skip"]')?.addEventListener('click', () => {
    ctx.runner.skip();
    persistState(ctx);
    render();
  });
  ctx.root.querySelector('[data-action="pause"]')?.addEventListener('click', () => {
    ctx.timer?.pause();
    ctx.runner.pause();
    persistState(ctx);
    render();
  });
  ctx.root.querySelector('[data-action="toggle-timer"]')?.addEventListener('click', () => {
    ctx.hideTimer = !ctx.hideTimer;
    document.getElementById('timer-display')?.classList.toggle('is-hidden', ctx.hideTimer);
  });
}

function renderView(ctx) {
  const snap = ctx.runner.snapshot();
  if (snap.state === STATES.FINISHED) return completeSession(ctx);
  if (snap.state === STATES.INTRO) {
    const nextNum = ctx.poolState.passage + 1;
    ctx.root.innerHTML = renderIntroView(ctx.testType, Boolean(ctx.saved), ctx.items.length, nextNum);
    return bindIntroEvents(ctx, () => renderView(ctx));
  }
  if (snap.state === STATES.PAUSE) {
    ctx.root.innerHTML = renderPauseView(snap);
    return bindPauseEvents(ctx, () => renderView(ctx));
  }
  const t = ctx.timer ? ctx.timer.getState() : { remainingSec: DURATION_SEC };
  ctx.root.innerHTML =
    renderProgressBar({
      currentIndex: snap.currentIndex,
      totalItems: snap.totalItems,
      remainingSec: t.remainingSec,
      untimed: ctx.hideTimer
    }) + renderQuestionCard(snap.currentItem, snap);
  bindQuestionEvents(ctx, () => renderView(ctx));
  announce(`Question ${snap.currentIndex + 1} sur ${snap.totalItems}`);
}

async function initTestPage() {
  initThemeControls();
  await initLanguageControl();
  const root = document.getElementById('test-app');
  if (!root) return;
  const testType = root.dataset.testType || 'qi';
  const saved = loadActiveSession(testType);
  const poolState = saved?.poolSnapshot || loadPoolState(testType);
  const seed = saved?.seed || generateSeed();
  const items = await buildItems(testType, seed, poolState);
  const ctx = {
    root,
    testType,
    saved,
    poolState,
    seed,
    items,
    runner: createRunner({ testType, items, seed, savedSession: saved }),
    timer: null,
    hideTimer: saved?.untimed ?? true
  };
  window.addEventListener('iqeq:langchange', () => renderView(ctx));
  if (saved) {
    root.innerHTML = renderIntroView(testType, true, items.length, poolState.passage + 1);
    bindIntroEvents(ctx, () => renderView(ctx));
  } else {
    renderView(ctx);
  }
}

initTestPage();
