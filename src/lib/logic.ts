import { LOCATIONS, PRICES, placeName, teacherName, teacherShort } from "./catalog";
import { LAST_DATE, TODAY, addDays, dateRange, fmtDay, fmtTime, hoursUntil, weekday } from "./time";
import type { AppState, Lesson, Place, Student, Teacher } from "./types";

export interface SlotOption {
  date: string;
  start: number;
  duration: number;
  place: Place;
  blocked?: string;
}

const overlaps = (a: number, ad: number, b: number, bd: number) => a < b + bd && b < a + ad;
const active = (l: Lesson) => l.status === "booked" || l.status === "completed";

/**
 * Open lesson times for a teacher, built from their weekly hours minus booked lessons and time off.
 * Times inside the notice window come back with `blocked` set, so the UI can show them greyed with the reason.
 */
export function openSlots(
  s: AppState,
  opts: {
    teacherId: string;
    duration: number;
    mode?: "in-person" | "online" | "any";
    place?: Place;
    from?: string;
    to?: string;
    ignoreLessonId?: string;
    studentId?: string;
    ignoreNotice?: boolean;
    ignoreTypeSwitch?: boolean;
  },
): SlotOption[] {
  const t = s.teachers[opts.teacherId];
  const from = opts.from ?? TODAY;
  const to = opts.to ?? LAST_DATE;
  const blocks = s.availability.filter((b) => b.teacherId === t.id);
  const theirs = s.lessons.filter((l) => l.teacherId === t.id && active(l) && l.id !== opts.ignoreLessonId);
  const student = opts.studentId ? s.lessons.filter((l) => l.studentId === opts.studentId && active(l) && l.id !== opts.ignoreLessonId) : [];
  const out: SlotOption[] = [];

  for (const date of dateRange(from, to)) {
    if (t.timeOff.some((o) => o.date === date)) continue;
    const wd = weekday(date);
    for (const b of blocks.filter((x) => x.weekday === wd)) {
      const online = b.place === "online";
      if (!opts.ignoreTypeSwitch && ((online && !t.offersOnline) || (!online && !t.offersInPerson))) continue;
      if (opts.mode === "online" && !online) continue;
      if (opts.mode === "in-person" && online) continue;
      if (opts.place && b.place !== opts.place) continue;
      const inBlock: SlotOption[] = [];
      for (let start = b.start; start + opts.duration <= b.end; start += 15) {
        if (theirs.some((l) => l.date === date && overlaps(start, opts.duration, l.start, l.duration))) continue;
        if (student.some((l) => l.date === date && overlaps(start, opts.duration, l.start, l.duration))) continue;
        const h = hoursUntil(date, start);
        if (h <= 0) continue;
        const blocked = !opts.ignoreNotice && h < t.noticeHours ? `Needs ${t.noticeHours} hours' notice` : undefined;
        inBlock.push({ date, start, duration: opts.duration, place: b.place, blocked });
      }
      // Prefer start times on the hour or half hour (relative to the block) so lists stay short.
      const clean = inBlock.filter((o) => (o.start - b.start) % 30 === 0);
      out.push(...(clean.length ? clean : inBlock));
    }
  }
  return out.sort((a, b) => (a.date === b.date ? a.start - b.start : a.date < b.date ? -1 : 1));
}

/** Dates for a weekly booking from `date` until the end of term. */
export function weeklyDates(date: string) {
  const out: string[] = [];
  for (let d = date; d <= LAST_DATE; d = addDays(d, 7)) out.push(d);
  return out;
}

export function weeklyClashes(s: AppState, draft: { teacherId: string; studentId: string; date: string; start: number; duration: number }) {
  return weeklyDates(draft.date).filter((d) =>
    s.lessons.some(
      (l) =>
        active(l) &&
        l.date === d &&
        (l.teacherId === draft.teacherId || l.studentId === draft.studentId) &&
        overlaps(draft.start, draft.duration, l.start, l.duration),
    ) || s.teachers[draft.teacherId].timeOff.some((o) => o.date === d),
  );
}

export const price = (duration: number) => PRICES[duration] ?? Math.round((duration / 30) * 45);

export function studentName(st?: Student) {
  return st ? `${st.first} ${st.last}` : "";
}
export function studentShortName(st?: Student) {
  return st ? `${st.first} ${st.last[0]}.` : "";
}

export function lessonWhen(l: Pick<Lesson, "date" | "start">) {
  return `${fmtDay(l.date)}, ${fmtTime(l.start)}`;
}

export function studioFor(t: Teacher, place: Place) {
  return place === "online" ? "Video lesson" : (t.studios[place] ?? "Studio");
}

export function placeLabel(t: Teacher, place: Place) {
  return place === "online" ? "Online" : `${LOCATIONS[place].name}, ${studioFor(t, place)}`;
}

export { placeName, teacherName, teacherShort };

export function canFamilyChange(l: Lesson, t: Teacher) {
  return l.status === "booked" && hoursUntil(l.date, l.start) >= t.noticeHours;
}

export function isUpcoming(l: Lesson) {
  return l.status === "booked" && hoursUntil(l.date, l.start + l.duration) > 0;
}

export function sortLessons(a: Lesson, b: Lesson) {
  return a.date === b.date ? a.start - b.start : a.date < b.date ? -1 : 1;
}

/** Minutes practised on a task, or by a student, over the last 7 days (inclusive of today). */
export function minutesLast7(s: AppState, f: { taskId?: string; studentId?: string }) {
  const from = addDays(TODAY, -6);
  return s.logs
    .filter((g) => g.date >= from && g.date <= TODAY && (!f.taskId || g.taskId === f.taskId) && (!f.studentId || g.studentId === f.studentId))
    .reduce((a, g) => a + g.minutes, 0);
}

export function daysPractisedLast7(s: AppState, taskId: string) {
  const from = addDays(TODAY, -6);
  return new Set(s.logs.filter((g) => g.taskId === taskId && g.date >= from && g.minutes > 0).map((g) => g.date)).size;
}

export function initials(name: string) {
  return name
    .split(" ")
    .filter((p) => !["Ms", "Mr", "Mrs", "Dr"].includes(p))
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function teacherPlaces(s: AppState, teacherId: string): Place[] {
  const t = s.teachers[teacherId];
  const set = new Set(s.availability.filter((b) => b.teacherId === teacherId).map((b) => b.place));
  return (["pretoria", "johannesburg", "in-home", "online"] as Place[]).filter(
    (p) => set.has(p) && (p === "online" ? t.offersOnline : t.offersInPerson),
  );
}
