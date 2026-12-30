function variance(values) {
  if (values.length < 2) return 0;
  const mean = values.reduce((acc, v) => acc + v, 0) / values.length;
  const sumSq = values.reduce((acc, v) => acc + (v - mean) ** 2, 0);
  return sumSq / (values.length - 1);
}

export function computeCronbachAlpha(matrix) {
  if (!Array.isArray(matrix) || matrix.length < 2) {
    return { alpha: null, sem: null, note: 'effectif insuffisant' };
  }
  const itemCount = matrix[0]?.length || 0;
  if (itemCount < 2) {
    return { alpha: null, sem: null, note: 'nombre d’items insuffisant' };
  }

  const totalScores = matrix.map((row) => row.reduce((a, b) => a + b, 0));
  const totalVar = variance(totalScores);
  if (totalVar === 0) {
    return { alpha: null, sem: null, note: 'variance nulle' };
  }

  let sumItemVar = 0;
  for (let j = 0; j < itemCount; j += 1) {
    const col = matrix.map((row) => row[j]);
    sumItemVar += variance(col);
  }

  const alpha = (itemCount / (itemCount - 1)) * (1 - sumItemVar / totalVar);
  const clamped = Math.max(0, Math.min(1, alpha));
  const sd = Math.sqrt(totalVar);
  const sem = sd * Math.sqrt(1 - clamped);

  return {
    alpha: Number(alpha.toFixed(3)),
    sem: Number(sem.toFixed(2)),
    note: `estimé sur ${matrix.length} passations`
  };
}

export function buildConfidenceRange(raw, max, sem) {
  if (sem === null || sem === undefined) return null;
  return {
    low: Math.max(0, Number((raw - sem).toFixed(1))),
    high: Math.min(max, Number((raw + sem).toFixed(1)))
  };
}

export function reliabilityFromSessions(sessions) {
  if (!Array.isArray(sessions) || sessions.length < 2) {
    return { alpha: null, sem: null, note: 'effectif insuffisant' };
  }
  const itemIds = sessions[0].responses.map((r) => r.itemId);
  const matrix = sessions
    .map((s) => {
      const map = new Map(s.responses.map((r) => [r.itemId, r.correct ? 1 : 0]));
      return itemIds.map((id) => (map.has(id) ? map.get(id) : null));
    })
    .filter((row) => row.every((v) => v !== null));

  return computeCronbachAlpha(matrix);
}
