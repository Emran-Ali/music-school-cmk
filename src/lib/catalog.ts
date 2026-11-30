import type { AvailabilityBlock, Discipline, Location, LocationId, Place, Program, Teacher } from "./types";

// School contact details come from CMK's own Facebook and Instagram pages.
// Teachers, families, students and bookings are invented for the demo.

export const SCHOOL = {
  name: "CMK Music School",
  tagline: "A Pretoria based music school, online and face to face lessons",
  address: "7 Cobusoord, Airport Road, Pretoria, South Africa",
  phone: "+27 83 978 1870",
  email: "cmk.musicschool@gmail.com",
  website: "cmkmusicschool.co.za",
};

export const LOCATIONS: Record<LocationId, Location> = {
  pretoria: {
    id: "pretoria",
    name: "Pretoria",
    address: "7 Cobusoord, Airport Road, Pretoria, 0017",
    note: "CMK's main studio, off Airport Road",
  },
  johannesburg: {
    id: "johannesburg",
    name: "Johannesburg",
    address: "Johannesburg, venue confirmed when you book",
    note: "Face-to-face lessons for students in Johannesburg",
  },
  "in-home": {
    id: "in-home",
    name: "In-home",
    address: "Your home, Pretoria area",
    note: "Your teacher comes to you",
  },
};

export const LOCATION_IDS: LocationId[] = ["pretoria", "johannesburg", "in-home"];
export const PLACES: Place[] = ["pretoria", "johannesburg", "in-home", "online"];

export function placeName(p: Place) {
  return p === "online" ? "Online" : LOCATIONS[p].name;
}

export const DISCIPLINES: Discipline[] = [
  { id: "piano", name: "Piano", group: "Keys", online: true, blurb: "Classical and contemporary, ABRSM grades" },
  { id: "guitar", name: "Guitar", group: "Guitar & bass", online: true, blurb: "Acoustic and electric, beginner to advanced" },
  { id: "bass", name: "Bass guitar", group: "Guitar & bass", online: true, blurb: "Grooves, technique and reading" },
  { id: "ukulele", name: "Ukulele", group: "Guitar & bass", online: true, blurb: "A fun first instrument for all ages" },
  { id: "drums", name: "Drums", group: "Drums", online: true, blurb: "Kit, rhythm and reading" },
  { id: "violin", name: "Violin", group: "Strings", online: true, blurb: "Classical and folk, ABRSM grades" },
  { id: "cello", name: "Cello", group: "Strings", online: true, blurb: "Classical and orchestral" },
  { id: "singing", name: "Voice", group: "Voice", online: true, blurb: "Pop, soul, classical and music theatre" },
  { id: "theory", name: "Music theory", group: "Theory & creative", online: true, blurb: "ABRSM theory grades" },
  { id: "composition", name: "Composition", group: "Theory & creative", online: true, blurb: "Writing and arranging your own music" },
  { id: "production", name: "Music production", group: "Theory & creative", online: true, blurb: "Recording, mixing and beat-making" },
  { id: "songwriting", name: "Songwriting", group: "Theory & creative", online: true, blurb: "Lyrics, melody and song structure" },
];

export const DISCIPLINE: Record<string, Discipline> = Object.fromEntries(DISCIPLINES.map((d) => [d.id, d]));
export const DISCIPLINE_GROUPS = Array.from(new Set(DISCIPLINES.map((d) => d.group)));

export const PROGRAMS: Program[] = [
  { id: "abrsm", name: "ABRSM practical exam preparation" },
  { id: "abrsm-theory", name: "ABRSM theory exams" },
  { id: "matric", name: "School music and Matric practicals" },
  { id: "beginners", name: "Beginners of all ages" },
  { id: "advanced", name: "Intermediate to advanced (Grade 5 to diploma)" },
  { id: "performance", name: "Band, recitals and performance" },
];
export const PROGRAM: Record<string, Program> = Object.fromEntries(PROGRAMS.map((p) => [p.id, p]));

/** Demo prices per lesson length, in South African rand. */
export const PRICES: Record<number, number> = { 30: 250, 45: 350, 60: 450 };

/** Rand amount, e.g. R2 500 (South African style: space between thousands). */
export function money(value: number) {
  return `R${String(value).replace(/\B(?=(\d{3})+(?!\d))/g, " ")}`;
}

export const LANGUAGES = ["English", "Afrikaans", "isiZulu", "Sesotho", "Setswana", "Sepedi", "isiXhosa", "Portuguese"];

const t = (p: Omit<Teacher, "timeOff" | "noticeHours" | "lengths"> & Partial<Pick<Teacher, "lengths">>): Teacher => ({
  noticeHours: 24,
  lengths: [30, 45, 60],
  timeOff: [],
  ...p,
});

const CLEARANCE = "Police clearance certificate";

export const TEACHERS: Teacher[] = [
  t({
    id: "anneke",
    title: "Ms",
    first: "Anneke",
    last: "van der Merwe",
    headline: "Classical piano and ABRSM theory",
    bio: "I've taught piano at CMK since we opened, from first lessons right through to ABRSM Grade 8. Lessons are calm and structured: good technique first, then pieces each student is excited to play. I especially enjoy getting nervous students ready for their exams.",
    disciplines: ["piano", "theory", "composition"],
    programs: ["abrsm", "abrsm-theory", "advanced", "matric"],
    styles: ["Classical", "Contemporary", "Film music"],
    languages: ["English", "Afrikaans"],
    ages: "6 to adult",
    yearsTeaching: 9,
    qualifications: ["BMus (Performance), piano", "DipABRSM, piano", CLEARANCE],
    offersInPerson: true,
    offersOnline: true,
    studios: { pretoria: "Studio 1", "in-home": "At your home" },
    tone: 0,
  }),
  t({
    id: "lerato",
    title: "Ms",
    first: "Lerato",
    last: "Mokoena",
    headline: "Beginner piano and voice for young learners",
    bio: "Little hands, big ideas. I teach our youngest musicians through singing, movement and games, then build reading and technique step by step. Lessons can be in English, Sesotho or isiZulu.",
    disciplines: ["piano", "singing"],
    programs: ["beginners", "abrsm"],
    styles: ["Classical", "Pop", "Choral"],
    languages: ["English", "Sesotho", "isiZulu"],
    ages: "4 to 12",
    yearsTeaching: 7,
    qualifications: ["BMus (Music Education)", "ABRSM Grade 8, piano", CLEARANCE],
    offersInPerson: true,
    offersOnline: true,
    lengths: [30, 45],
    studios: { pretoria: "Studio 2" },
    tone: 1,
  }),
  t({
    id: "sipho",
    title: "Mr",
    first: "Sipho",
    last: "Dlamini",
    headline: "Acoustic, electric and bass guitar, plus ukulele",
    bio: "From first chords to playing in a band. I mix technique with songs students love, and we record progress so you can hear how far you've come. Rock, jazz and exam students welcome.",
    disciplines: ["guitar", "bass", "ukulele"],
    programs: ["abrsm", "performance", "advanced"],
    styles: ["Rock", "Pop", "Blues", "Jazz"],
    languages: ["English", "isiZulu"],
    ages: "7 to adult",
    yearsTeaching: 11,
    qualifications: ["Diploma in Jazz Performance", "Rockschool Grade 8, guitar", CLEARANCE],
    offersInPerson: true,
    offersOnline: true,
    studios: { pretoria: "Studio 3", johannesburg: "Studio J" },
    tone: 2,
  }),
  t({
    id: "pieter",
    title: "Mr",
    first: "Pieter",
    last: "Botha",
    headline: "Violin and cello",
    bio: "I help string players build a beautiful tone and a solid technique, whether they're aiming for ABRSM exams, a school orchestra or just love playing. Strong focus on posture and listening.",
    disciplines: ["violin", "cello"],
    programs: ["abrsm", "advanced", "performance"],
    styles: ["Classical", "Orchestral", "Folk"],
    languages: ["English", "Afrikaans"],
    ages: "5 to adult",
    yearsTeaching: 8,
    qualifications: ["MMus (Performance), violin", CLEARANCE],
    offersInPerson: true,
    offersOnline: true,
    studios: { pretoria: "Studio 2" },
    tone: 3,
  }),
  t({
    id: "naledi",
    title: "Ms",
    first: "Naledi",
    last: "Khumalo",
    headline: "Voice and songwriting",
    bio: "Healthy technique, confident performing and plenty of fun. I coach pop, soul, choral and music theatre singers for ABRSM exams, school productions and auditions.",
    disciplines: ["singing", "songwriting"],
    programs: ["abrsm", "matric", "performance"],
    styles: ["Pop", "Soul", "Music theatre", "Choral"],
    languages: ["English", "isiZulu", "Setswana"],
    ages: "8 to adult",
    yearsTeaching: 6,
    qualifications: ["BMus (Voice)", CLEARANCE],
    offersInPerson: true,
    offersOnline: true,
    studios: { johannesburg: "Studio J", pretoria: "Studio 3" },
    tone: 4,
  }),
  t({
    id: "thabo",
    title: "Mr",
    first: "Thabo",
    last: "Nkosi",
    headline: "Music production, songwriting and composition",
    bio: "Producer and session player for twelve years. We'll build tracks from scratch, learn to record and mix, and finish songs you're proud to share, in any genre from amapiano to film scores.",
    disciplines: ["production", "songwriting", "composition"],
    programs: ["performance", "matric"],
    styles: ["Amapiano", "Afro-pop", "Hip hop", "Electronic"],
    languages: ["English", "isiXhosa"],
    ages: "12 to adult",
    yearsTeaching: 12,
    qualifications: ["Diploma in Sound Engineering", CLEARANCE],
    offersInPerson: true,
    offersOnline: true,
    studios: { johannesburg: "Studio J" },
    tone: 5,
  }),
  t({
    id: "ruan",
    title: "Mr",
    first: "Ruan",
    last: "Pretorius",
    headline: "Drums, from first beats to band-ready",
    bio: "I've played in bands since high school. Lessons focus on solid time, clean technique and reading, with songs and grade pieces as we go. I also teach at home for students with their own kit.",
    disciplines: ["drums"],
    programs: ["beginners", "performance"],
    styles: ["Rock", "Pop", "Funk", "Worship"],
    languages: ["English", "Afrikaans"],
    ages: "7 to adult",
    yearsTeaching: 10,
    qualifications: ["Trinity Rock & Pop Grade 8, drums", CLEARANCE],
    offersInPerson: true,
    offersOnline: false,
    lengths: [30, 45],
    studios: { pretoria: "Drum room", "in-home": "At your home" },
    tone: 6,
  }),
  t({
    id: "priya",
    title: "Ms",
    first: "Priya",
    last: "Naidoo",
    headline: "Piano, ukulele and music theory",
    bio: "Every learner is different. I teach piano and ukulele for beginners of every age, plus ABRSM theory, with gentle, flexible lessons that fit around school and work.",
    disciplines: ["piano", "ukulele", "theory"],
    programs: ["beginners", "abrsm-theory"],
    styles: ["Contemporary", "Classical", "Pop"],
    languages: ["English"],
    ages: "All ages",
    yearsTeaching: 10,
    qualifications: ["BMus (Music Education)", "ABRSM Grade 8, piano", CLEARANCE],
    offersInPerson: true,
    offersOnline: true,
    studios: { pretoria: "Studio 1", "in-home": "At your home" },
    tone: 7,
  }),
];

const PM = (h: number, m = 0) => (h + 12) * 60 + m;
const AM = (h: number, m = 0) => h * 60 + m;

type B = [weekday: number, start: number, end: number, place: Place];
const AV: Record<string, B[]> = {
  anneke: [
    [1, PM(3, 30), PM(7), "pretoria"],
    [2, PM(3, 30), PM(7), "pretoria"],
    [2, PM(7, 15), PM(8, 15), "online"],
    [3, PM(3, 30), PM(7), "pretoria"],
    [4, PM(3, 30), PM(7), "pretoria"],
    [6, AM(9), AM(11), "in-home"],
  ],
  lerato: [
    [1, PM(3, 30), PM(7), "pretoria"],
    [3, PM(3, 30), PM(7), "pretoria"],
    [4, PM(4), PM(6), "online"],
    [6, AM(11), PM(1), "pretoria"],
  ],
  sipho: [
    [2, PM(3, 30), PM(7), "pretoria"],
    [3, PM(3, 30), PM(7), "pretoria"],
    [3, PM(7, 15), PM(8, 15), "online"],
    [4, PM(3, 30), PM(7), "pretoria"],
    [5, PM(3, 30), PM(7), "johannesburg"],
  ],
  pieter: [
    [1, PM(5), PM(7), "online"],
    [2, PM(3, 30), PM(7), "pretoria"],
    [4, PM(3, 30), PM(7), "pretoria"],
    [5, PM(3, 30), PM(7), "pretoria"],
  ],
  naledi: [
    [1, PM(3, 30), PM(7), "johannesburg"],
    [3, PM(3, 30), PM(7), "johannesburg"],
    [4, PM(5), PM(7), "online"],
    [6, AM(9), PM(12), "pretoria"],
  ],
  thabo: [
    [2, PM(5), PM(7), "online"],
    [4, PM(3, 30), PM(7), "johannesburg"],
    [5, PM(3, 30), PM(7), "johannesburg"],
    [6, AM(9), PM(12), "johannesburg"],
  ],
  ruan: [
    [3, PM(3, 30), PM(7), "pretoria"],
    [6, PM(12, 30), PM(3), "in-home"],
  ],
  priya: [
    [1, PM(6), PM(7, 30), "online"],
    [2, PM(3, 30), PM(7), "pretoria"],
    [4, PM(3, 30), PM(7), "pretoria"],
    [5, PM(3, 30), PM(6), "in-home"],
  ],
};

export const AVAILABILITY: AvailabilityBlock[] = Object.entries(AV).flatMap(([teacherId, blocks]) =>
  blocks.map(([weekday, start, end, place], i) => ({ id: `av-${teacherId}-${i}`, teacherId, weekday, start, end, place })),
);

export function teacherName(t: Pick<Teacher, "title" | "first" | "last">) {
  return `${t.title} ${t.first} ${t.last}`;
}
export function teacherShort(t: Pick<Teacher, "title" | "first">) {
  return `${t.title} ${t.first}`;
}

export const LEVELS = [
  "Beginner",
  "Initial",
  "Grade 1",
  "Grade 2",
  "Grade 3",
  "Grade 4",
  "Grade 5",
  "Grade 6",
  "Grade 7",
  "Grade 8",
  "Adult beginner",
];
