export const STATES = {
  INTRO: 'intro',
  QUESTION: 'question',
  PAUSE: 'pause',
  FINISHED: 'finished'
};

function buildSnapshot(ctx) {
  const currentItem = ctx.items[ctx.currentIndex] || null;
  const currentResponse = currentItem
    ? ctx.responses.find((r) => r.itemId === currentItem.id) || null
    : null;
  return {
    testType: ctx.testType,
    seed: ctx.seed,
    state: ctx.state,
    untimed: ctx.untimed,
    startedAt: ctx.startedAt,
    currentIndex: ctx.currentIndex,
    totalItems: ctx.items.length,
    currentItem,
    currentAnswer: currentResponse ? currentResponse.answer : null,
    responses: [...ctx.responses]
  };
}

function extractCredit(item, choiceIndex) {
  if (choiceIndex < 0) return undefined;
  const key = item.options?.[choiceIndex]?.key;
  return typeof key === 'number' ? key : undefined;
}

function recordAnswer(ctx, choiceIndex) {
  if (ctx.state !== STATES.QUESTION) return buildSnapshot(ctx);
  const item = ctx.items[ctx.currentIndex];
  const rtMs = ctx.itemShownAt ? Math.max(0, ctx.now() - ctx.itemShownAt) : 0;
  const credit = extractCredit(item, choiceIndex);
  const entry = {
    itemId: item.id,
    family: item.family,
    answer: choiceIndex,
    correct: choiceIndex >= 0 && choiceIndex === item.correctIndex,
    rtMs,
    ...(credit !== undefined ? { credit } : {})
  };
  const existing = ctx.responses.findIndex((r) => r.itemId === item.id);
  if (existing >= 0) ctx.responses[existing] = entry;
  else ctx.responses.push(entry);

  if (ctx.currentIndex + 1 >= ctx.items.length) {
    ctx.state = STATES.FINISHED;
  } else {
    ctx.currentIndex += 1;
    ctx.itemShownAt = ctx.now();
  }
  return buildSnapshot(ctx);
}

function createInitialContext({ testType, items, seed, savedSession, now }) {
  return {
    testType,
    items,
    seed,
    now,
    state: savedSession ? STATES.PAUSE : STATES.INTRO,
    currentIndex: savedSession?.currentIndex || 0,
    responses: savedSession?.responses ? [...savedSession.responses] : [],
    startedAt: savedSession?.startedAt || null,
    itemShownAt: null,
    untimed: savedSession?.untimed ?? true
  };
}

export function createRunner({ testType, items, seed, savedSession = null, now = () => Date.now() }) {
  const ctx = createInitialContext({ testType, items, seed, savedSession, now });

  return {
    start({ isUntimed = true } = {}) {
      ctx.untimed = isUntimed;
      ctx.startedAt = ctx.startedAt || new Date(ctx.now()).toISOString();
      ctx.state = STATES.QUESTION;
      ctx.itemShownAt = ctx.now();
      return buildSnapshot(ctx);
    },
    resume() {
      if (ctx.state === STATES.PAUSE) {
        ctx.state = STATES.QUESTION;
        ctx.itemShownAt = ctx.now();
      }
      return buildSnapshot(ctx);
    },
    pause() {
      if (ctx.state === STATES.QUESTION) ctx.state = STATES.PAUSE;
      return buildSnapshot(ctx);
    },
    prev() {
      if (ctx.state === STATES.QUESTION && ctx.currentIndex > 0) {
        ctx.currentIndex -= 1;
        ctx.itemShownAt = ctx.now();
      }
      return buildSnapshot(ctx);
    },
    skip: () => recordAnswer(ctx, -1),
    answer: (choiceIndex) => recordAnswer(ctx, choiceIndex),
    finishEarly() {
      ctx.state = STATES.FINISHED;
      return buildSnapshot(ctx);
    },
    snapshot: () => buildSnapshot(ctx)
  };
}
