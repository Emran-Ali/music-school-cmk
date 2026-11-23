"use client";

import { useSyncExternalStore } from "react";
import { DISCIPLINE, placeName, teacherName, teacherShort } from "./catalog";
import { price, weeklyDates } from "./logic";
import { STATE_VERSION, createSeed } from "./seed";
import { fmtDay, fmtTime, stamp } from "./time";
import type {
  Actor,
  AppState,
  AvailabilityBlock,
  BookingDraft,
  Family,
  Lesson,
  Place,
  PracticeTask,
  Student,
  Teacher,
} from "./types";

export type Action =
  | { type: "reset" }
  | { type: "setDraft"; draft: BookingDraft | null }
  | { type: "book"; draft: BookingDraft; method: string }
  | { type: "reschedule"; lessonId: string; date: string; start: number; place: Place; by: Actor }
  | { type: "cancel"; lessonId: string; by: Actor; reason: string; makeup: "saved" | "none" | "late" }
  | { type: "bookMakeup"; makeupId: string; date: string; start: number; place: Place; by: Actor }
  | { type: "setStatus"; lessonId: string; status: "completed" | "no-show" | "booked" }
  | { type: "setNote"; lessonId: string; note: string }
  | { type: "switchPlace"; lessonId: string; place: Place }
  | { type: "updateTeacher"; teacherId: string; patch: Partial<Teacher> }
  | { type: "setAvailability"; teacherId: string; blocks: AvailabilityBlock[] }
  | { type: "addTimeOff"; teacherId: string; date: string; reason: string; cancelLessons: boolean }
  | { type: "removeTimeOff"; teacherId: string; date: string }
  | { type: "addTask"; task: Omit<PracticeTask, "id" | "created" | "status"> }
  | { type: "updateTask"; id: string; patch: Partial<PracticeTask> }
  | { type: "deleteTask"; id: string }
  | { type: "logPractice"; taskId: string; minutes: number; note?: string; date: string }
  | { type: "updateFamily"; familyId: string; patch: Partial<Family> }
  | { type: "addStudent"; student: Omit<Student, "id"> }
  | { type: "readNotices"; to: string };

function reduce(prev: AppState, a: Action): AppState {
  if (a.type === "reset") return createSeed();
  const s: AppState = structuredClone(prev);
  s.clock += 2;
  const now = stamp(s.clock);
  const id = (p: string) => `${p}-${s.seq++}`;
  const lesson = (lid: string) => s.lessons.find((l) => l.id === lid)!;
  const st = (sid: string) => s.students[sid];
  const fam = (sid: string) => s.families[st(sid).familyId];
  const tch = (tid: string) => s.teachers[tid];
  const who = (by: Actor, l: Pick<Lesson, "studentId" | "teacherId">) => (by === "family" ? fam(l.studentId).parent : teacherName(tch(l.teacherId)));
  const notify = (to: string, text: string, href?: string) =>
    s.notices.unshift({ id: id("n"), to, date: now.date, min: now.min, text, href, read: false });
  const tellOther = (by: Actor, l: Lesson, text: string) => {
    if (by === "family") notify(`t:${l.teacherId}`, text, `/teacher/bookings/${l.id}`);
    else notify(`f:${st(l.studentId).familyId}`, text, `/parent/lessons/${l.id}`);
  };
  const where = (p: Place) => placeName(p);

  switch (a.type) {
    case "setDraft":
      s.draft = a.draft;
      s.clock -= 2;
      return s;

    case "book": {
      const d = a.draft;
      const t = tch(d.teacherId);
      const dates = d.plan === "weekly" ? weeklyDates(d.date) : [d.date];
      const free = dates.filter(
        (date) =>
          !s.lessons.some(
            (l) =>
              (l.status === "booked" || l.status === "completed") &&
              l.date === date &&
              (l.teacherId === d.teacherId || l.studentId === d.studentId) &&
              d.start < l.start + l.duration &&
              l.start < d.start + d.duration,
          ) && !t.timeOff.some((o) => o.date === date),
      );
      const payId = id("pay");
      const each = price(d.duration);
      const pupil = st(d.studentId);
      const disc = DISCIPLINE[d.discipline]?.name ?? d.discipline;
      s.payments.unshift({
        id: payId,
        familyId: pupil.familyId,
        date: now.date,
        min: now.min,
        description: `${disc} with ${teacherShort(t)}`,
        lines: [{ label: `${pupil.first}, ${disc.toLowerCase()} with ${teacherShort(t)}, ${free.length} × ${d.duration} min (${where(d.place)})`, amount: each * free.length }],
        total: each * free.length,
        method: a.method,
      });
      free.forEach((date) =>
        s.lessons.push({
          id: id("L"),
          studentId: d.studentId,
          teacherId: d.teacherId,
          discipline: d.discipline,
          date,
          start: d.start,
          duration: d.duration,
          place: d.place,
          status: "booked",
          kind: d.plan === "weekly" ? "regular" : "casual",
          paymentId: payId,
          history: [{ ...now, by: fam(d.studentId).parent, text: d.plan === "weekly" ? "Booked weekly until the end of term." : "Booked and paid." }],
        }),
      );
      notify(
        `t:${d.teacherId}`,
        `New booking: ${pupil.first} ${pupil.last}, ${disc.toLowerCase()}, ${d.plan === "weekly" ? `weekly from ${fmtDay(d.date)}` : fmtDay(d.date)} at ${fmtTime(d.start)} (${where(d.place)}).`,
        "/teacher/bookings",
      );
      s.draft = null;
      return s;
    }

    case "reschedule": {
      const l = lesson(a.lessonId);
      const before = `${fmtDay(l.date)}, ${fmtTime(l.start)}`;
      const placeChanged = l.place !== a.place;
      l.date = a.date;
      l.start = a.start;
      l.place = a.place;
      const after = `${fmtDay(l.date)}, ${fmtTime(l.start)}${placeChanged ? ` (${where(a.place)})` : ""}`;
      l.history.push({ ...now, by: who(a.by, l), text: `Moved from ${before} to ${after}.` });
      const pupil = st(l.studentId);
      tellOther(
        a.by,
        l,
        a.by === "family"
          ? `${pupil.first} ${pupil.last} moved ${before} → ${after}.`
          : `${teacherShort(tch(l.teacherId))} moved ${pupil.first}'s lesson from ${before} to ${after}.`,
      );
      return s;
    }

    case "cancel": {
      const l = lesson(a.lessonId);
      const pupil = st(l.studentId);
      const makeup = a.by === "teacher" ? "saved" : a.makeup;
      l.status = "cancelled";
      l.cancel = { by: a.by, reason: a.reason, makeup };
      const when = `${fmtDay(l.date)}, ${fmtTime(l.start)}`;
      const tail = makeup === "saved" ? "A make-up is owed." : makeup === "late" ? "Less than 24 hours' notice, no make-up." : "No make-up needed.";
      l.history.push({ ...now, by: who(a.by, l), text: `Cancelled (${a.reason.toLowerCase()}). ${tail}` });
      if (makeup === "saved") {
        s.makeups.push({
          id: id("mu"),
          studentId: l.studentId,
          teacherId: l.teacherId,
          discipline: l.discipline,
          duration: l.duration,
          fromLessonId: l.id,
          reason: a.reason,
          status: "owed",
        });
      }
      tellOther(
        a.by,
        l,
        a.by === "family"
          ? `${pupil.first} ${pupil.last} cancelled ${when} (${a.reason.toLowerCase()}). ${tail}`
          : `${teacherShort(tch(l.teacherId))} cancelled ${pupil.first}'s lesson on ${when} (${a.reason.toLowerCase()}). A make-up has been added for you to book.`,
      );
      return s;
    }

    case "bookMakeup": {
      const m = s.makeups.find((x) => x.id === a.makeupId)!;
      const lid = id("L");
      s.lessons.push({
        id: lid,
        studentId: m.studentId,
        teacherId: m.teacherId,
        discipline: m.discipline,
        date: a.date,
        start: a.start,
        duration: m.duration,
        place: a.place,
        status: "booked",
        kind: "make-up",
        history: [{ ...now, by: who(a.by, m), text: `Make-up booked for the lesson missed on ${fmtDay(lesson(m.fromLessonId).date)}.` }],
      });
      m.status = "booked";
      m.lessonId = lid;
      const pupil = st(m.studentId);
      const l = lesson(lid);
      tellOther(
        a.by,
        l,
        a.by === "family"
          ? `${pupil.first} ${pupil.last} booked a make-up: ${fmtDay(a.date)}, ${fmtTime(a.start)} (${where(a.place)}).`
          : `${teacherShort(tch(m.teacherId))} booked ${pupil.first}'s make-up: ${fmtDay(a.date)}, ${fmtTime(a.start)} (${where(a.place)}).`,
      );
      return s;
    }

    case "setStatus": {
      const l = lesson(a.lessonId);
      l.status = a.status;
      const label = a.status === "completed" ? "Marked as attended." : a.status === "no-show" ? "Marked as a no-show." : "Attendance cleared.";
      l.history.push({ ...now, by: teacherName(tch(l.teacherId)), text: label });
      return s;
    }

    case "setNote": {
      const l = lesson(a.lessonId);
      const had = !!l.note;
      l.note = a.note.trim() || undefined;
      if (l.note) {
        l.history.push({ ...now, by: teacherName(tch(l.teacherId)), text: had ? "Updated the lesson note." : "Added a lesson note." });
        notify(`f:${st(l.studentId).familyId}`, `${teacherShort(tch(l.teacherId))} added a lesson note for ${st(l.studentId).first}.`, `/parent/lessons/${l.id}`);
      }
      return s;
    }

    case "switchPlace": {
      const l = lesson(a.lessonId);
      const from = where(l.place);
      l.place = a.place;
      l.history.push({ ...now, by: teacherName(tch(l.teacherId)), text: `Changed from ${from} to ${where(a.place)}.` });
      notify(
        `f:${st(l.studentId).familyId}`,
        `${st(l.studentId).first}'s lesson on ${fmtDay(l.date)} is now ${a.place === "online" ? "online" : `at ${where(a.place)}`}.`,
        `/parent/lessons/${l.id}`,
      );
      return s;
    }

    case "updateTeacher":
      Object.assign(s.teachers[a.teacherId], a.patch);
      return s;

    case "setAvailability":
      s.availability = [...s.availability.filter((b) => b.teacherId !== a.teacherId), ...a.blocks];
      return s;

    case "addTimeOff": {
      const t = tch(a.teacherId);
      if (!t.timeOff.some((o) => o.date === a.date)) t.timeOff.push({ date: a.date, reason: a.reason });
      t.timeOff.sort((x, y) => (x.date < y.date ? -1 : 1));
      if (a.cancelLessons) {
        s.lessons
          .filter((l) => l.teacherId === t.id && l.date === a.date && l.status === "booked")
          .forEach((l) => {
            l.status = "cancelled";
            l.cancel = { by: "teacher", reason: a.reason || "Teacher away", makeup: "saved" };
            l.history.push({ ...now, by: teacherName(t), text: `Cancelled (${(a.reason || "teacher away").toLowerCase()}). A make-up is owed.` });
            s.makeups.push({ id: id("mu"), studentId: l.studentId, teacherId: t.id, discipline: l.discipline, duration: l.duration, fromLessonId: l.id, reason: a.reason || "Teacher away", status: "owed" });
            notify(`f:${st(l.studentId).familyId}`, `${teacherShort(t)} can't teach on ${fmtDay(l.date)}. ${st(l.studentId).first}'s lesson is cancelled and a make-up has been added for you to book.`, `/parent/lessons/${l.id}`);
          });
      }
      return s;
    }

    case "removeTimeOff": {
      const t = tch(a.teacherId);
      t.timeOff = t.timeOff.filter((o) => o.date !== a.date);
      return s;
    }

    case "addTask": {
      const task: PracticeTask = { ...a.task, id: id("pt"), created: now.date, status: "active" };
      s.practice.unshift(task);
      notify(`f:${st(task.studentId).familyId}`, `New practice task from ${teacherShort(tch(task.teacherId))} for ${st(task.studentId).first}: ${task.title}.`, "/parent/practice");
      return s;
    }

    case "updateTask": {
      const task = s.practice.find((p) => p.id === a.id)!;
      const feedbackAdded = a.patch.feedback && a.patch.feedback !== task.feedback;
      Object.assign(task, a.patch);
      if (feedbackAdded) notify(`f:${st(task.studentId).familyId}`, `${teacherShort(tch(task.teacherId))} left feedback on "${task.title}".`, "/parent/practice");
      return s;
    }

    case "deleteTask":
      s.practice = s.practice.filter((p) => p.id !== a.id);
      s.logs = s.logs.filter((g) => g.taskId !== a.id);
      return s;

    case "logPractice": {
      const task = s.practice.find((p) => p.id === a.taskId)!;
      s.logs.push({ id: id("lg"), taskId: a.taskId, studentId: task.studentId, date: a.date, minutes: a.minutes, note: a.note?.trim() || undefined });
      const pupil = st(task.studentId);
      notify(`t:${task.teacherId}`, `${pupil.first} ${pupil.last} logged ${a.minutes} minutes on ${task.title}${a.note ? `: "${a.note.trim()}"` : "."}`, "/teacher/practice");
      return s;
    }

    case "updateFamily":
      Object.assign(s.families[a.familyId], a.patch);
      return s;

    case "addStudent": {
      const sid = id("st");
      s.students[sid] = { ...a.student, id: sid };
      return s;
    }

    case "readNotices":
      s.notices.forEach((n) => {
        if (n.to === a.to) n.read = true;
      });
      s.clock -= 2;
      return s;
  }
}

/* ---------- External store (persists to localStorage) ---------- */

const KEY = "melodyland-app";
const serverState = createSeed();
let state: AppState = serverState;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppState;
      if (parsed.version === STATE_VERSION) state = parsed;
    }
  } catch {
    // Storage unavailable: keep the seed data.
  }
}

function save() {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Ignore quota or privacy-mode errors; the demo still works in memory.
  }
}

export function dispatch(a: Action): AppState {
  load();
  state = reduce(state, a);
  save();
  listeners.forEach((l) => l());
  return state;
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

function getSnapshot() {
  load();
  return state;
}

export function useApp() {
  return useSyncExternalStore(subscribe, getSnapshot, () => serverState);
}

/* ---------- Toasts ---------- */

export interface Toast {
  id: number;
  text: string;
}
let toasts: Toast[] = [];
let toastSeq = 0;
const toastListeners = new Set<() => void>();

export function toast(text: string) {
  const t = { id: ++toastSeq, text };
  toasts = [...toasts, t];
  toastListeners.forEach((l) => l());
  setTimeout(() => {
    toasts = toasts.filter((x) => x.id !== t.id);
    toastListeners.forEach((l) => l());
  }, 3800);
}

const emptyToasts: Toast[] = [];
export function useToasts() {
  return useSyncExternalStore(
    (l) => {
      toastListeners.add(l);
      return () => toastListeners.delete(l);
    },
    () => toasts,
    () => emptyToasts,
  );
}
