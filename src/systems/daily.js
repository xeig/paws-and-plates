// The player's local calendar date, used for the daily special and bonus.
// Uses the phone's clock: changing it only changes which dish is special.
export function todayKey(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
