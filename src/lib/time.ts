// Demo clock. The app always thinks it's Monday 30 November 2026, 10:00am (Term 4, Week 8).
export const TODAY = "2026-11-30";
export const NOW_MIN = 10 * 60;
export const TERM_START = "2026-10-12"; // Monday of Term 4, Week 1
export const FIRST_DATE = "2026-11-16"; // first week of seeded history
export const LAST_DATE = "2026-12-19"; // last lesson day of Term 4

export const DOW = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const DOW_LONG = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const pad = (n: number) => String(n).padStart(2, "0");

export function parseDate(d: string) {
  const [y, m, dd] = d.split("-").map(Number);
  return new Date(y, m - 1, dd, 12);
}

export function toISO(dt: Date) {
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;
}

export function addDays(d: string, n: number) {
  const dt = parseDate(d);
  dt.setDate(dt.getDate() + n);
  return toISO(dt);
}

export function daysBetween(a: string, b: string) {
  return Math.round((parseDate(b).getTime() - parseDate(a).getTime()) / 86400000);
}

/** Monday = 1 … Sunday = 7 */
export function weekday(d: string) {
  const w = parseDate(d).getDay();
  return w === 0 ? 7 : w;
}

export function mondayOf(d: string) {
  return addDays(d, 1 - weekday(d));
}

export function dateRange(from: string, to: string) {
  const out: string[] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) out.push(d);
  return out;
}

export function termWeek(d: string) {
  return Math.floor(daysBetween(TERM_START, d) / 7) + 1;
}

export function fmtDay(d: string) {
  const dt = parseDate(d);
  return `${DOW[weekday(d) - 1]} ${dt.getDate()} ${MONTHS[dt.getMonth()]}`;
}

export function fmtDayLong(d: string) {
  const dt = parseDate(d);
  return `${DOW_LONG[weekday(d) - 1]} ${dt.getDate()} ${MONTHS_LONG[dt.getMonth()]}`;
}

export function fmtDateShort(d: string) {
  const dt = parseDate(d);
  return `${dt.getDate()} ${MONTHS[dt.getMonth()]}`;
}

export function fmtTime(min: number) {
  const h = Math.floor(min / 60) % 24;
  const m = min % 60;
  return `${h % 12 || 12}:${pad(m)}${h >= 12 ? "pm" : "am"}`;
}

export function fmtTimeRange(start: number, duration: number) {
  const a = fmtTime(start);
  const b = fmtTime(start + duration);
  // "4:00–4:30pm" when both share am/pm
  return a.slice(-2) === b.slice(-2) ? `${a.slice(0, -2)}–${b}` : `${a}–${b}`;
}

export function relDay(d: string) {
  if (d === TODAY) return "Today";
  if (d === addDays(TODAY, 1)) return "Tomorrow";
  if (d === addDays(TODAY, -1)) return "Yesterday";
  return fmtDay(d);
}

export function hoursUntil(date: string, min: number) {
  return (daysBetween(TODAY, date) * 1440 + min - NOW_MIN) / 60;
}

export function isPast(date: string, endMin: number) {
  return date < TODAY || (date === TODAY && endMin <= NOW_MIN);
}

export function stamp(clock: number) {
  // clock = minutes after 10:00am today
  return { date: TODAY, min: NOW_MIN + clock };
}

export function fmtStamp(s: { date: string; min: number }) {
  return `${relDay(s.date)}, ${fmtTime(s.min)}`;
}

export function timeOptions(from = 7 * 60, to = 21 * 60, step = 15) {
  const out: number[] = [];
  for (let t = from; t <= to; t += step) out.push(t);
  return out;
}

export function fmtDuration(min: number) {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h} hr ${m} min` : `${h} hr`;
}
