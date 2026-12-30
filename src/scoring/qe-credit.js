export const MAX_CREDIT_PER_ITEM = 2;

export function creditForResponse(response) {
  if (typeof response.credit === 'number') {
    return Math.max(0, Math.min(MAX_CREDIT_PER_ITEM, response.credit));
  }
  return response.correct ? MAX_CREDIT_PER_ITEM : 0;
}

export function computeQeCredit(responses, totalItems) {
  const count = Math.max(1, totalItems || responses.length);
  const maxCredit = count * MAX_CREDIT_PER_ITEM;
  const totalCredit = responses.reduce((sum, r) => sum + creditForResponse(r), 0);
  const percent = Number(((totalCredit / maxCredit) * 100).toFixed(1));
  return { totalCredit, maxCredit, percent, itemCount: count };
}
