import { AVAILABILITY, DISCIPLINE, TEACHERS } from "./catalog";
import { addDays, isPast } from "./time";
import type { AppState, Family, Lesson, MakeUp, Notice, Payment, PracticeLog, PracticeTask, Student, Teacher } from "./types";

export const STATE_VERSION = 4;
export const PARENT_FAMILY = "fam-nguyen";
export const ME_TEACHER = "sophie";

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

const FIRST = `Noah Isla Leo Ava Henry Zoe Jack Ruby Lucas Ella Archie Sienna Hudson Matilda Oscar Ivy Theo Willow Max Harper
Charlie Evie Arlo Lily Hugo Amelia Finn Olivia Felix Mila Jasper Aria Levi Hazel Elijah Layla Harrison Ellie Samuel Freya
Isaac Maya Ryan Emily Kai Yuna Haruto Mei Aarav Anika Ali Sara Lachlan Georgia Cooper Alice Marcus Leila Joshua Nina Tom
Bella Ben Poppy Zac Indie Rafael Lucy Owen Ada Sam Elsie Jude Clara Miles Rosie Arjun Hana Eli Daisy Ezra Nora Luca Tessa`.split(/\s+/);
const LAST = `Williams Brown Wilson Taylor Martin Anderson Thompson White Harris Clarke Walker Hall Young King Wright Scott Green
Baker Adams Hill Campbell Mitchell Roberts Carter Phillips Evans Turner Parker Collins Edwards Stewart Morris Murphy Cook Rogers
Reed Bailey Cooper Kelly Howard Ward Cox Lim Chen Tanaka Ito Kimura Wong Shah Rao Hassan Haddad Ross Bell Ryan Ng Le Nasser
Kim Petrovic Russo Costa Fraser Grant Jones Watson Silva Hart Price Novak Doyle Moore Fisher Byrne Dunn Lane`.split(/\s+/);
const PARENTS = `Emma Kate Priya Rachel Hannah Mei Laura Jess Anna Mark David Chris Ming Ravi Nadia Tara Sophie Amy Grace Paul`.split(/\s+/);

function levelFor(age: number, r: number) {
  if (age <= 6) return "Beginner";
  if (age <= 8) return r < 0.5 ? "Preliminary" : "Grade 1";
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
    parent: "Sarah Nguyen",
    email: "sarah.nguyen@example.com",
    phone: "0412 345 678",
    suburb: "Castle Hill",
  };
  students.ethan = { id: "ethan", familyId: PARENT_FAMILY, first: "Ethan", last: "Nguyen", age: 8, level: "Grade 1" };
  students.mia = { id: "mia", familyId: PARENT_FAMILY, first: "Mia", last: "Nguyen", age: 11, level: "Grade 2" };
  const fixed: Enrolment[] = [
    { studentId: "ethan", teacherId: "sophie", discipline: "piano", weekday: 3, start: 16 * 60, duration: 30, place: "castle-hill" },
    { studentId: "mia", teacherId: "daniel", discipline: "guitar", weekday: 3, start: 16 * 60 + 30, duration: 30, place: "castle-hill" },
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
      if (!teacher.lengths.includes(duration) || discipline === "early-piano") duration = 30;
      const next = fixed.find((f) => f.teacherId === teacher.id && f.weekday === block.weekday && f.start >= t && f.start < t + duration);
      if (next) duration = next.start - t;
      if (duration < 30 || t + duration > block.end) break;

      const age = discipline === "early-piano" ? 4 + Math.floor(rand() * 2) : rand() < 0.08 ? 30 + Math.floor(rand() * 20) : 6 + Math.floor(rand() * 12);
      const first = FIRST[n % FIRST.length];
      const last = LAST[(n * 7 + 3) % LAST.length];
      const famId = `fam-${n}`;
      families[famId] = {
        id: famId,
        parent: age >= 18 ? `${first} ${last}` : `${PARENTS[n % PARENTS.length]} ${last}`,
        email: `${last.toLowerCase()}${n}@example.com`,
        phone: `04${String(10000000 + ((n * 7919) % 89999999)).slice(0, 2)} ${String(100 + (n * 37) % 900)} ${String(100 + (n * 53) % 900)}`,
        suburb: ["Castle Hill", "Baulkham Hills", "Kellyville", "Dural", "Rouse Hill", "Cherrybrook", "Bella Vista", "Glenhaven"][n % 8],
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
        paymentId: e.studentId === "ethan" || e.studentId === "mia" ? "pay-term4" : undefined,
        history: [],
      });
    });
  });

  const find = (pred: (l: Lesson) => boolean) => lessons.find(pred);
  const makeups: MakeUp[] = [];
  const notices: Notice[] = [];

  // Ethan: notes from Ms Sophie on past lessons
  const ethanPast = lessons.filter((l) => l.studentId === "ethan" && l.status === "completed");
  if (ethanPast[0]) ethanPast[0].note = "Lovely work on the C major scale. Keep the thumb tucked under smoothly. Start bars 1 to 8 of the Minuet hands separately.";
  if (ethanPast[1]) ethanPast[1].note = "Great progress! Minuet bars 1 to 8 are nearly there hands together. Try 5 minutes of slow practice before speeding up.";

  // Mia: missed Wed 18 Nov (sick), make-up saved and still to book
  const miaSick = find((l) => l.studentId === "mia" && l.date === "2026-11-18");
  if (miaSick) {
    miaSick.status = "cancelled";
    miaSick.cancel = { by: "family", reason: "Sick", makeup: "saved" };
    miaSick.history.push({ date: "2026-11-17", min: 19 * 60 + 12, by: "Sarah Nguyen", text: "Cancelled (sick). Make-up saved for later." });
    makeups.push({ id: "mu-mia-1", studentId: "mia", teacherId: "daniel", discipline: "guitar", duration: 30, fromLessonId: miaSick.id, reason: "Sick", status: "owed" });
  }

  // Ms Sophie's week: a couple of cancellations and lessons still to mark
  const sophieLessons = lessons.filter((l) => l.teacherId === "sophie" && l.studentId !== "ethan");
  const sick = sophieLessons.find((l) => l.date === "2026-11-23");
  if (sick) {
    sick.status = "cancelled";
    sick.cancel = { by: "family", reason: "Sick", makeup: "saved" };
    sick.history.push({ date: "2026-11-22", min: 18 * 60 + 40, by: families[students[sick.studentId].familyId].parent, text: "Cancelled (sick). Make-up saved for later." });
    makeups.push({ id: "mu-s-1", studentId: sick.studentId, teacherId: "sophie", discipline: sick.discipline, duration: sick.duration, fromLessonId: sick.id, reason: "Sick", status: "owed" });
    notices.push({ id: "n-s-1", to: "t:sophie", date: "2026-11-22", min: 18 * 60 + 40, text: `${students[sick.studentId].first} ${students[sick.studentId].last} cancelled Mon 23 Nov (sick). A make-up is owed.`, href: `/teacher/bookings/${sick.id}`, read: true });
  }
  const school = sophieLessons.find((l) => l.date === "2026-11-25" && l.start >= 17 * 60);
  if (school) {
    school.status = "cancelled";
    school.cancel = { by: "family", reason: "School event", makeup: "saved" };
    school.history.push({ date: "2026-11-23", min: 20 * 60 + 5, by: families[students[school.studentId].familyId].parent, text: "Cancelled (school event). Make-up saved for later." });
    makeups.push({ id: "mu-s-2", studentId: school.studentId, teacherId: "sophie", discipline: school.discipline, duration: school.duration, fromLessonId: school.id, reason: "School event", status: "owed" });
  }
  const late = sophieLessons.find((l) => l.date === "2026-11-24" && l.place === "castle-hill");
  if (late) {
    late.status = "cancelled";
    late.cancel = { by: "family", reason: "Other", makeup: "late" };
    late.history.push({ date: "2026-11-24", min: 14 * 60 + 10, by: families[students[late.studentId].familyId].parent, text: "Cancelled with less than 24 hours' notice. No make-up." });
  }
  sophieLessons
    .filter((l) => l.date === "2026-11-26" && l.status === "completed")
    .slice(-2)
    .forEach((l) => (l.status = "booked"));

  // A make-up Ms Sophie already booked this week
  const firstOwed = sophieLessons.find((l) => l.date === "2026-11-16" && l.place === "castle-hill");
  if (firstOwed) {
    lessons.push({
      id: "L-mu-seeded",
      studentId: firstOwed.studentId,
      teacherId: "sophie",
      discipline: firstOwed.discipline,
      date: "2026-12-05",
      start: 9 * 60 + 30,
      duration: 30,
      place: "dural",
      status: "booked",
      kind: "make-up",
      history: [{ date: "2026-11-27", min: 16 * 60, by: "Ms Sophie Tran", text: "Make-up booked at Dural." }],
    });
    // Keep Saturday free of a clash
    const clash = lessons.find((l) => l.teacherId === "sophie" && l.date === "2026-12-05" && l.id !== "L-mu-seeded" && l.start < 600 && 570 < l.start + l.duration);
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
        { label: "Ethan, piano with Ms Sophie, 10 × 30 min", amount: 450 },
        { label: "Mia, guitar with Mr Daniel, 10 × 30 min", amount: 450 },
      ],
      total: 900,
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
    teacherId: "sophie",
    studentId: "ethan",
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
    teacherId: "sophie",
    studentId: "ethan",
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
    teacherId: "sophie",
    studentId: "ethan",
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
    teacherId: "daniel",
    studentId: "mia",
    title: "Chord changes: G, C and D",
    details: "One minute per pair (G to C, C to D, D to G). Count how many clean changes you get and write the number down.",
    minutesPerDay: 10,
    daysPerWeek: 5,
    resources: [{ id: "r5", label: "Chord change drill (video)", kind: "video" }],
  });
  task({
    id: "pt-m2",
    teacherId: "daniel",
    studentId: "mia",
    title: "Strumming pattern D, DU, UDU",
    details: "Play along with the backing track. Keep your hand moving even on the 'missed' strums.",
    minutesPerDay: 10,
    daysPerWeek: 4,
    resources: [{ id: "r6", label: "Backing track, 80 bpm", kind: "audio" }],
  });

  const logDays = ["2026-11-24", "2026-11-25", "2026-11-26", "2026-11-28", "2026-11-29"];
  logDays.forEach((d, i) => {
    logs.push({ id: `lg-e1-${i}`, taskId: "pt-e1", studentId: "ethan", date: d, minutes: [10, 12, 8, 10, 10][i] });
    if (i !== 2) logs.push({ id: `lg-e2-${i}`, taskId: "pt-e2", studentId: "ethan", date: d, minutes: [15, 15, 0, 10, 20][i], note: i === 4 ? "Bars 1 to 8 hands together!" : undefined });
    if (i % 2 === 0) logs.push({ id: `lg-m1-${i}`, taskId: "pt-m1", studentId: "mia", date: d, minutes: [10, 0, 15, 0, 10][i] });
    if (i > 1) logs.push({ id: `lg-m2-${i}`, taskId: "pt-m2", studentId: "mia", date: d, minutes: 10 });
  });

  // A few tasks for Ms Sophie's other students
  const sophieStudents = Array.from(new Set(lessons.filter((l) => l.teacherId === "sophie" && l.studentId !== "ethan").map((l) => l.studentId))).slice(0, 6);
  const ideas = [
    ["Hanon exercise no. 1", "Slow and even, staccato then legato.", 10],
    ["Exam piece: list A", "Bars 9 to 24. Mark the tricky bars with a pencil and loop them.", 20],
    ["Scales for Grade 3", "All majors in the syllabus, hands together, two octaves.", 10],
    ["Aural: clap back rhythms", "Use the app's clap-back exercises, five a day.", 5],
  ] as const;
  sophieStudents.forEach((sid, i) => {
    const [title, details, mins] = ideas[i % ideas.length];
    const id = `pt-s${i}`;
    task({ id, teacherId: "sophie", studentId: sid, title, details, minutesPerDay: mins, daysPerWeek: 5, resources: [] });
    logDays.forEach((d, j) => {
      if ((i + j) % 3 !== 0) logs.push({ id: `lg-s${i}-${j}`, taskId: id, studentId: sid, date: d, minutes: mins + ((i + j) % 3) * 5 });
    });
  });

  // Notifications
  notices.push(
    { id: "n-f-1", to: `f:${PARENT_FAMILY}`, date: "2026-11-25", min: 16 * 60 + 40, text: "Ms Sophie added a lesson note for Ethan.", href: ethanPast[1] ? `/parent/lessons/${ethanPast[1].id}` : undefined, read: false },
    { id: "n-f-2", to: `f:${PARENT_FAMILY}`, date: "2026-11-25", min: 17 * 60 + 5, text: "New practice task from Mr Daniel for Mia: Strumming pattern D, DU, UDU.", href: "/parent/practice", read: false },
    { id: "n-t-2", to: "t:sophie", date: "2026-11-29", min: 20 * 60 + 15, text: "Ethan Nguyen logged 20 minutes on Minuet in G: \"Bars 1 to 8 hands together!\"", href: "/teacher/practice", read: false },
  );
  if (school) {
    notices.push({ id: "n-s-2", to: "t:sophie", date: "2026-11-23", min: 20 * 60 + 5, text: `${students[school.studentId].first} ${students[school.studentId].last} cancelled Wed 25 Nov (school event). A make-up is owed.`, href: `/teacher/bookings/${school.id}`, read: false });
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
