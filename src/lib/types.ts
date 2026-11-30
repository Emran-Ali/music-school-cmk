export type LocationId = "pretoria" | "johannesburg" | "in-home";
/** Where a lesson or an availability block happens. */
export type Place = LocationId | "online";
export type Mode = "in-person" | "online";

export interface Location {
  id: LocationId;
  name: string;
  address: string;
  note: string;
}

export interface Discipline {
  id: string;
  name: string;
  group: string;
  online: boolean;
  blurb: string;
}

export interface Program {
  id: string;
  name: string;
}

export interface Teacher {
  id: string;
  title: string;
  first: string;
  last: string;
  headline: string;
  bio: string;
  disciplines: string[];
  programs: string[];
  styles: string[];
  languages: string[];
  ages: string;
  yearsTeaching: number;
  qualifications: string[];
  offersInPerson: boolean;
  offersOnline: boolean;
  lengths: number[];
  noticeHours: number;
  studios: Partial<Record<LocationId, string>>;
  timeOff: { date: string; reason: string }[];
  tone: number;
}

export interface AvailabilityBlock {
  id: string;
  teacherId: string;
  weekday: number; // 1 = Mon … 7 = Sun
  start: number;
  end: number;
  place: Place;
}

export interface Family {
  id: string;
  parent: string;
  email: string;
  phone: string;
  suburb: string;
}

export interface Student {
  id: string;
  familyId: string;
  first: string;
  last: string;
  age: number;
  level: string;
}

export type LessonStatus = "booked" | "completed" | "cancelled" | "no-show";
export type LessonKind = "regular" | "casual" | "make-up";
export type Actor = "family" | "teacher";

export interface HistoryItem {
  date: string;
  min: number;
  by: string;
  text: string;
}

export interface Lesson {
  id: string;
  studentId: string;
  teacherId: string;
  discipline: string;
  date: string;
  start: number;
  duration: number;
  place: Place;
  status: LessonStatus;
  kind: LessonKind;
  paymentId?: string;
  note?: string;
  cancel?: { by: Actor; reason: string; makeup: "saved" | "none" | "late" };
  history: HistoryItem[];
}

export interface MakeUp {
  id: string;
  studentId: string;
  teacherId: string;
  discipline: string;
  duration: number;
  fromLessonId: string;
  reason: string;
  status: "owed" | "booked";
  lessonId?: string;
}

export interface Payment {
  id: string;
  familyId: string;
  date: string;
  min: number;
  description: string;
  lines: { label: string; amount: number }[];
  total: number;
  method: string;
}

export interface Resource {
  id: string;
  label: string;
  kind: "video" | "sheet" | "audio" | "link";
}

export interface PracticeTask {
  id: string;
  teacherId: string;
  studentId: string;
  title: string;
  details: string;
  minutesPerDay: number;
  daysPerWeek: number;
  due?: string;
  resources: Resource[];
  status: "active" | "done";
  feedback?: string;
  created: string;
}

export interface PracticeLog {
  id: string;
  taskId: string;
  studentId: string;
  date: string;
  minutes: number;
  note?: string;
}

export interface Notice {
  id: string;
  to: string; // "t:<teacherId>" or "f:<familyId>"
  date: string;
  min: number;
  text: string;
  href?: string;
  read: boolean;
}

export interface BookingDraft {
  teacherId: string;
  studentId: string;
  discipline: string;
  place: Place;
  duration: number;
  plan: "single" | "weekly";
  date: string;
  start: number;
}

export interface AppState {
  version: number;
  clock: number;
  teachers: Record<string, Teacher>;
  availability: AvailabilityBlock[];
  families: Record<string, Family>;
  students: Record<string, Student>;
  lessons: Lesson[];
  makeups: MakeUp[];
  payments: Payment[];
  practice: PracticeTask[];
  logs: PracticeLog[];
  notices: Notice[];
  draft: BookingDraft | null;
  seq: number;
}
