import { AVAILABILITY, DISCIPLINE, TEACHERS } from "./catalog";
import { addDays, isPast } from "./time";
import type { AppState, Family, Lesson, MakeUp, Notice, Payment, PracticeLog, PracticeTask, Student, Teacher } from "./types";

export const STATE_VERSION = 5;
export const PARENT_FAMILY = "fam-mahlangu";
export const ME_TEACHER = "anneke";

const WEEKS = ["2026-11-16", "2026-11-23", "2026-11-30", "2026-12-07", "2026-12-14"];

function prng(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// South African first names and surnames, mixed across communities. All invented pairings.
const FIRST = `Lwazi Anika Bongani Mieke Thato Zinhle Jaco Ayanda Liam Karabo Nandi Kabelo Refilwe Divan Palesa Kian Lethabo Elna Sbu Amahle
Ruben Nomsa Tumi Chloe Siya Kayla Neo Marli Ofentse Zara Kagiso Lienke Mpho Aisha Themba Carla Bandile Ilse Tshepo Keisha
Junaid Lindiwe Wian Tebogo Simone Musa Megan Katlego Riaan Dineo Yusuf Thandeka Jandre Boitumelo Leah Andile Nadia Sizwe Bianca
Kamogelo Ronel Xolani Hannah Mandla Anri Lungile Kyle Ntombi Shaun Precious Wikus Gugu Daniel Nosipho Christo Zola Reza Busi Gerhard`.split(/\s+/);
const LAST = `Nkosi Botha Dlamini Naidoo Mokoena van Wyk Ndlovu Pillay Khumalo Smit Mahlangu Jacobs Molefe Venter Sithole Govender
Mabena du Plessis Zulu Pretorius Mthembu Steyn Maseko Fourie Ngcobo Kruger Tshabalala Nel Mkhize Coetzee Radebe Moodley Mabaso
Swanepoel Baloyi Engelbrecht Mohlala Chetty Masilela Joubert Phiri Hendricks Modise Visser Shabalala Ismail Letsoalo de Beer
Mathebula Olivier Sibiya Reddy Mashaba Erasmus Hlongwane Abrahams Mazibuko Cloete Moloi Marais Ntuli Petersen Mbatha Lombard`.split(/\s+/);
const PARENTS = `Thandi Elmarie Nomvula Priya Karen Lindiwe Annelie Fatima Busisiwe Michelle Sipho Johan Kabelo Riaan Ashwin Mpho Pieter Vusi Grant Lerato`.split(/\s+/);
const SUBURBS = ["Waterkloof", "Brooklyn", "Lynnwood", "Garsfontein", "Faerie Glen", "Moreleta Park", "Centurion", "Menlo Park"];
const MOBILE = ["72", "73", "76", "79", "82", "83", "84"];

function levelFor(age: number, r: number) {
  if (age <= 6) return "Beginner";
  if (age <= 8) return r < 0.5 ? "Initial" : "Grade 1";
  if (age <= 10) return ["Grade 1", "Grade 2", "Grade 3"][Math.floor(r * 3)];
  if (age <= 13) return ["Grade 3", "Grade 4", "Grade 5"][Math.floor(r * 3)];
  if (age <= 18) return ["Grade 5", "Grade 6", "Grade 7", "Grade 8"][Math.floor(r * 4)];
  return "Adult beginner";
}

interface Enrolment {
  studentId: string;
  teacherId: string;
  discipline: string;
  weekday: number;
  start: number;
  duration: number;
  place: Lesson["place"];
}

export function createSeed(): AppState {
  const teachers: Record<string, Teacher> = Object.fromEntries(TEACHERS.map((t) => [t.id, structuredClone(t)]));
  const families: Record<string, Family> = {};
  const students: Record<string, Student> = {};
  const enrolments: Enrolment[] = [];

  // The demo family
  families[PARENT_FAMILY] = {
    id: PARENT_FAMILY,
    parent: "Thandi Mahlangu",
    email: "thandi.mahlangu@example.com",
    phone: "082 345 6789",
    suburb: "Waterkloof",
  };
  students.kabelo = { id: "kabelo", familyId: PARENT_FAMILY, first: "Kabelo", last: "Mahlangu", age: 8, level: "Grade 1" };
  students.amahle = { id: "amahle", familyId: PARENT_FAMILY, first: "Amahle", last: "Mahlangu", age: 11, level: "Grade 2" };
  const fixed: Enrolment[] = [
    { studentId: "kabelo", teacherId: "anneke", discipline: "piano", weekday: 3, start: 16 * 60, duration: 30, place: "pretoria" },
    { studentId: "amahle", teacherId: "sipho", discipline: "guitar", weekday: 3, start: 16 * 60 + 30, duration: 30, place: "pretoria" },
  ];
  enrolments.push(...fixed);

  // Fill each teacher's weekly hours with regular students.
  const rand = prng(20261130);
  let n = 0;
  for (const block of AVAILABILITY) {
    const teacher = teachers[block.teacherId];
    const online = block.place === "online";
    let t = block.start;
    while (t < block.end) {
      const clash = fixed.find((f) => f.teacherId === teacher.id && f.weekday === block.weekday && t < f.start + f.duration && f.start < t + 30);
      if (clash) {
        t = clash.start + clash.duration;
        continue;
      }
      if (rand() < (online ? 0.4 : 0.12)) {
        t += 30; // leave a gap
        continue;
      }
      const disciplines = teacher.disciplines.filter((d) => !online || DISCIPLINE[d].online);
      const discipline = rand() < 0.6 ? disciplines[0] : disciplines[Math.floor(rand() * disciplines.length)];
      const r = rand();
      let duration = r < 0.62 ? 30 : r < 0.92 ? 45 : 60;
      if (!teacher.lengths.includes(duration)) duration = 30;
      const next = fixed.find((f) => f.teacherId === teacher.id && f.weekday === block.weekday && f.start >= t && f.start < t + duration);
      if (next) duration = next.start - t;
      if (duration < 30 || t + duration > block.end) break;

      const age = teacher.id === "lerato" && rand() < 0.4 ? 4 + Math.floor(rand() * 2) : rand() < 0.08 ? 30 + Math.floor(rand() * 20) : 6 + Math.floor(rand() * 12);
      const first = FIRST[n % FIRST.length];
      const last = LAST[(n * 7 + 3) % LAST.length];
      const famId = `fam-${n}`;
      families[famId] = {
        id: famId,
        parent: age >= 18 ? `${first} ${last}` : `${PARENTS[n % PARENTS.length]} ${last}`,
        email: `${last.toLowerCase()}${n}@example.com`,
        phone: `0${MOBILE[n % MOBILE.length]} ${String(100 + ((n * 37) % 900))} ${String(1000 + ((n * 53) % 9000))}`,
        suburb: SUBURBS[n % SUBURBS.length],
      };
      const sid = `s${n}`;
      students[sid] = { id: sid, familyId: famId, first, last, age, level: levelFor(age, rand()) };
      enrolments.push({ studentId: sid, teacherId: teacher.id, discipline, weekday: block.weekday, start: t, duration, place: block.place });
      n++;
      t += duration;
    }
  }

  // Weekly lessons for the second half of Term 4.
  const lessons: Lesson[] = [];
  enrolments.forEach((e, ei) => {
    WEEKS.forEach((monday, wi) => {
      const date = addDays(monday, e.weekday - 1);
      if (date > "2026-12-19") return;
      lessons.push({
        id: `L${ei}-${wi}`,
        studentId: e.studentId,
        teacherId: e.teacherId,
        discipline: e.discipline,
        date,
        start: e.start,
        duration: e.duration,
        place: e.place,
        status: isPast(date, e.start + e.duration) ? "completed" : "booked",
        kind: "regular",
        paymentId: e.studentId === "kabelo" || e.studentId === "amahle" ? "pay-term4" : undefined,
        history: [],
      });
    });
  });

  const find = (pred: (l: Lesson) => boolean) => lessons.find(pred);
  const makeups: MakeUp[] = [];
  const notices: Notice[] = [];

  // Kabelo: notes from Ms Anneke on past lessons
  const kabeloPast = lessons.filter((l) => l.studentId === "kabelo" && l.status === "completed");
  if (kabeloPast[0]) kabeloPast[0].note = "Lovely work on the C major scale. Keep the thumb tucked under smoothly. Start bars 1 to 8 of the Minuet hands separately.";
  if (kabeloPast[1]) kabeloPast[1].note = "Great progress! Minuet bars 1 to 8 are nearly there hands together. Try 5 minutes of slow practice before speeding up.";

  // Amahle: missed Wed 18 Nov (sick), make-up saved and still to book
  const amahleSick = find((l) => l.studentId === "amahle" && l.date === "2026-11-18");
  if (amahleSick) {
    amahleSick.status = "cancelled";
    amahleSick.cancel = { by: "family", reason: "Sick", makeup: "saved" };
    amahleSick.history.push({ date: "2026-11-17", min: 19 * 60 + 12, by: "Thandi Mahlangu", text: "Cancelled (sick). Make-up saved for later." });
    makeups.push({ id: "mu-amahle-1", studentId: "amahle", teacherId: "sipho", discipline: "guitar", duration: 30, fromLessonId: amahleSick.id, reason: "Sick", status: "owed" });
  }

  // Ms Anneke's week: a couple of cancellations and lessons still to mark
  const annekeLessons = lessons.filter((l) => l.teacherId === "anneke" && l.studentId !== "kabelo");
  const sick = annekeLessons.find((l) => l.date === "2026-11-23");
  if (sick) {
    sick.status = "cancelled";
    sick.cancel = { by: "family", reason: "Sick", makeup: "saved" };
    sick.history.push({ date: "2026-11-22", min: 18 * 60 + 40, by: families[students[sick.studentId].familyId].parent, text: "Cancelled (sick). Make-up saved for later." });
    makeups.push({ id: "mu-s-1", studentId: sick.studentId, teacherId: "anneke", discipline: sick.discipline, duration: sick.duration, fromLessonId: sick.id, reason: "Sick", status: "owed" });
    notices.push({ id: "n-s-1", to: "t:anneke", date: "2026-11-22", min: 18 * 60 + 40, text: `${students[sick.studentId].first} ${students[sick.studentId].last} cancelled Mon 23 Nov (sick). A make-up is owed.`, href: `/teacher/bookings/${sick.id}`, read: true });
  }
  const school = annekeLessons.find((l) => l.date === "2026-11-25" && l.start >= 17 * 60);
  if (school) {
    school.status = "cancelled";
    school.cancel = { by: "family", reason: "School event", makeup: "saved" };
    school.history.push({ date: "2026-11-23", min: 20 * 60 + 5, by: families[students[school.studentId].familyId].parent, text: "Cancelled (school event). Make-up saved for later." });
    makeups.push({ id: "mu-s-2", studentId: school.studentId, teacherId: "anneke", discipline: school.discipline, duration: school.duration, fromLessonId: school.id, reason: "School event", status: "owed" });
  }
  const late = annekeLessons.find((l) => l.date === "2026-11-24" && l.place === "pretoria");
  if (late) {
    late.status = "cancelled";
    late.cancel = { by: "family", reason: "Other", makeup: "late" };
    late.history.push({ date: "2026-11-24", min: 14 * 60 + 10, by: families[students[late.studentId].familyId].parent, text: "Cancelled with less than 24 hours' notice. No make-up." });
  }
  annekeLessons
    .filter((l) => l.date === "2026-11-26" && l.status === "completed")
    .slice(-2)
    .forEach((l) => (l.status = "booked"));

  // A make-up Ms Anneke already booked this week
  const firstOwed = annekeLessons.find((l) => l.date === "2026-11-16" && l.place === "pretoria");
  if (firstOwed) {
    lessons.push({
      id: "L-mu-seeded",
      studentId: firstOwed.studentId,
      teacherId: "anneke",
      discipline: firstOwed.discipline,
      date: "2026-12-05",
      start: 9 * 60 + 30,
      duration: 30,
      place: "in-home",
      status: "booked",
      kind: "make-up",
      history: [{ date: "2026-11-27", min: 16 * 60, by: "Ms Anneke van der Merwe", text: "Make-up booked as an in-home lesson." }],
    });
    // Keep Saturday free of a clash
    const clash = lessons.find((l) => l.teacherId === "anneke" && l.date === "2026-12-05" && l.id !== "L-mu-seeded" && l.start < 600 && 570 < l.start + l.duration);
    if (clash) clash.status = "cancelled";
    if (clash) clash.cancel = { by: "family", reason: "Holiday", makeup: "none" };
  }

  // Payments for the demo family
  const payments: Payment[] = [
    {
      id: "pay-term4",
      familyId: PARENT_FAMILY,
      date: "2026-10-05",
      min: 9 * 60 + 14,
      description: "Term 4 weekly lessons",
      lines: [
        { label: "Kabelo, piano with Ms Anneke, 10 × 30 min", amount: 2500 },
        { label: "Amahle, guitar with Mr Sipho, 10 × 30 min", amount: 2500 },
      ],
      total: 5000,
      method: "Visa ending 4242",
    },
  ];

  // Practice corner
  const practice: PracticeTask[] = [];
  const logs: PracticeLog[] = [];
  const task = (p: Omit<PracticeTask, "status" | "created"> & Partial<Pick<PracticeTask, "status">>) =>
    practice.push({ status: "active", created: "2026-11-18", ...p });
  task({
    id: "pt-e1",
    teacherId: "anneke",
    studentId: "kabelo",
    title: "C major scale, hands together",
    details: "One octave, hands together, slowly. Thumb tucks under on F (right hand) and G (left hand). Say the finger numbers out loud.",
    minutesPerDay: 10,
    daysPerWeek: 5,
    resources: [
      { id: "r1", label: "Scale demo, slow (video)", kind: "video" },
      { id: "r2", label: "C major fingering chart", kind: "sheet" },
    ],
    feedback: "Much smoother this week. Now try it with your eyes on the music, not your hands.",
  });
  task({
    id: "pt-e2",
    teacherId: "anneke",
    studentId: "kabelo",
    title: "Minuet in G, bars 1 to 16",
    details: "Hands separately first, then hands together for bars 1 to 8. Count '1, 2, 3' out loud. Keep it slow and steady.",
    minutesPerDay: 15,
    daysPerWeek: 5,
    due: "2026-12-02",
    resources: [
      { id: "r3", label: "Minuet in G score", kind: "sheet" },
      { id: "r4", label: "Recording at practice speed", kind: "audio" },
    ],
  });
  task({
    id: "pt-e3",
    teacherId: "anneke",
    studentId: "kabelo",
    title: "Sight-reading card a day",
    details: "Pick one card, clap the rhythm, then play it once without stopping.",
    minutesPerDay: 5,
    daysPerWeek: 5,
    resources: [],
    status: "done",
    feedback: "Finished the whole first set. Well done!",
  });
  task({
    id: "pt-m1",
    teacherId: "sipho",
    studentId: "amahle",
    title: "Chord changes: G, C and D",
    details: "One minute per pair (G to C, C to D, D to G). Count how many clean changes you get and write the number down.",
    minutesPerDay: 10,
    daysPerWeek: 5,
    resources: [{ id: "r5", label: "Chord change drill (video)", kind: "video" }],
  });
  task({
    id: "pt-m2",
    teacherId: "sipho",
    studentId: "amahle",
    title: "Strumming pattern D, DU, UDU",
    details: "Play along with the backing track. Keep your hand moving even on the 'missed' strums.",
    minutesPerDay: 10,
    daysPerWeek: 4,
    resources: [{ id: "r6", label: "Backing track, 80 bpm", kind: "audio" }],
  });

  const logDays = ["2026-11-24", "2026-11-25", "2026-11-26", "2026-11-28", "2026-11-29"];
  logDays.forEach((d, i) => {
    logs.push({ id: `lg-e1-${i}`, taskId: "pt-e1", studentId: "kabelo", date: d, minutes: [10, 12, 8, 10, 10][i] });
    if (i !== 2) logs.push({ id: `lg-e2-${i}`, taskId: "pt-e2", studentId: "kabelo", date: d, minutes: [15, 15, 0, 10, 20][i], note: i === 4 ? "Bars 1 to 8 hands together!" : undefined });
    if (i % 2 === 0) logs.push({ id: `lg-m1-${i}`, taskId: "pt-m1", studentId: "amahle", date: d, minutes: [10, 0, 15, 0, 10][i] });
    if (i > 1) logs.push({ id: `lg-m2-${i}`, taskId: "pt-m2", studentId: "amahle", date: d, minutes: 10 });
  });

  // A few tasks for Ms Anneke's other students
  const annekeStudents = Array.from(new Set(lessons.filter((l) => l.teacherId === "anneke" && l.studentId !== "kabelo").map((l) => l.studentId))).slice(0, 6);
  const ideas = [
    ["Hanon exercise no. 1", "Slow and even, staccato then legato.", 10],
    ["Exam piece: list A", "Bars 9 to 24. Mark the tricky bars with a pencil and loop them.", 20],
    ["Scales for Grade 3", "All majors in the syllabus, hands together, two octaves.", 10],
    ["Aural: clap back rhythms", "Use the app's clap-back exercises, five a day.", 5],
  ] as const;
  annekeStudents.forEach((sid, i) => {
    const [title, details, mins] = ideas[i % ideas.length];
    const id = `pt-s${i}`;
    task({ id, teacherId: "anneke", studentId: sid, title, details, minutesPerDay: mins, daysPerWeek: 5, resources: [] });
    logDays.forEach((d, j) => {
      if ((i + j) % 3 !== 0) logs.push({ id: `lg-s${i}-${j}`, taskId: id, studentId: sid, date: d, minutes: mins + ((i + j) % 3) * 5 });
    });
  });

  // Notifications
  notices.push(
    { id: "n-f-1", to: `f:${PARENT_FAMILY}`, date: "2026-11-25", min: 16 * 60 + 40, text: "Ms Anneke added a lesson note for Kabelo.", href: kabeloPast[1] ? `/parent/lessons/${kabeloPast[1].id}` : undefined, read: false },
    { id: "n-f-2", to: `f:${PARENT_FAMILY}`, date: "2026-11-25", min: 17 * 60 + 5, text: "New practice task from Mr Sipho for Amahle: Strumming pattern D, DU, UDU.", href: "/parent/practice", read: false },
    { id: "n-t-2", to: "t:anneke", date: "2026-11-29", min: 20 * 60 + 15, text: "Kabelo Mahlangu logged 20 minutes on Minuet in G: \"Bars 1 to 8 hands together!\"", href: "/teacher/practice", read: false },
  );
  if (school) {
    notices.push({ id: "n-s-2", to: "t:anneke", date: "2026-11-23", min: 20 * 60 + 5, text: `${students[school.studentId].first} ${students[school.studentId].last} cancelled Wed 25 Nov (school event). A make-up is owed.`, href: `/teacher/bookings/${school.id}`, read: false });
  }

  return {
    version: STATE_VERSION,
    clock: 0,
    teachers,
    availability: structuredClone(AVAILABILITY),
    families,
    students,
    lessons,
    makeups,
    payments,
    practice,
    logs,
    notices,
    draft: null,
    seq: 1,
  };
}
