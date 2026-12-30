export function createTimer({ durationSec = 1200, elapsedSec = 0, onTick, onExpire } = {}) {
  let elapsed = elapsedSec;
  let intervalId = null;
  let running = false;

  function pause() {
    if (!running) return;
    clearInterval(intervalId);
    intervalId = null;
    running = false;
  }

  function step() {
    elapsed += 1;
    const remaining = Math.max(0, durationSec - elapsed);
    onTick?.({ elapsedSec: elapsed, remainingSec: remaining });
    if (remaining === 0) {
      pause();
      onExpire?.();
    }
  }

  function start() {
    if (running) return;
    running = true;
    intervalId = setInterval(step, 1000);
  }

  return {
    start,
    pause,
    stop: pause,
    getState: () => ({
      elapsedSec: elapsed,
      remainingSec: Math.max(0, durationSec - elapsed),
      running
    })
  };
}
