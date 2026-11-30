import type { AvailabilityBlock, Discipline, Location, LocationId, Place, Program, Teacher } from "./types";

// Studio details, teachers, families and students are invented for the demo.

export const SCHOOL = {
  name: "CMK Music School",
  tagline: "A Pretoria based music school, online and face to face lessons",
  address: "7 Cobusoord, Airport Road, Pretoria, South Africa",
  phone: "+27 83 978 1870",
  email: "cmk.musicschool@gmail.com",
  website: "cmkmusicschool.co.za",
};

export const LOCATIONS: Record<LocationId, Location> = {
  "castle-hill": {
    id: "castle-hill",
    name: "Castle Hill",
    address: "2/298 Old Northern Rd, Castle Hill NSW 2154",
    note: "5 to 7 minutes' walk from Castle Towers Metro",
  },
  dural: {
    id: "dural",
    name: "Dural",
    address: "19 Kenthurst Rd, Round Corner, Dural NSW 2158",
    note: "Across from Round Corner Shopping Village",
  },
  woodcroft: {
    id: "woodcroft",
    name: "Woodcroft",
    address: "Woodcroft NSW 2767",
    note: "Close to Blacktown, 20 minutes from Castle Hill",
  },
};

export const LOCATION_IDS: LocationId[] = ["castle-hill", "dural", "woodcroft"];
export const PLACES: Place[] = ["castle-hill", "dural", "woodcroft", "online"];

export function placeName(p: Place) {
  return p === "online" ? "Online" : LOCATIONS[p].name;
}

export const DISCIPLINES: Discipline[] = [
  { id: "piano", name: "Piano", group: "Keys", online: true, blurb: "Traditional, classical, AMEB and HSC" },
  { id: "jazz-piano", name: "Jazz piano", group: "Keys", online: true, blurb: "Chords, voicings and improvising" },
  { id: "early-piano", name: "Early childhood piano", group: "Keys", online: false, blurb: "Ages 3.5 to 5" },
  { id: "special-needs", name: "Special needs piano & music therapy", group: "Keys", online: false, blurb: "Lessons shaped around each learner" },
  { id: "guitar", name: "Guitar", group: "Guitar & drums", online: true, blurb: "Acoustic, electric and bass" },
  { id: "drums", name: "Drums", group: "Guitar & drums", online: true, blurb: "Kit, rhythm and reading" },
  { id: "violin", name: "Violin", group: "Strings", online: true, blurb: "Classical and folk" },
  { id: "viola", name: "Viola", group: "Strings", online: false, blurb: "Classical and orchestral" },
  { id: "cello", name: "Cello", group: "Strings", online: true, blurb: "Classical and orchestral" },
  { id: "singing", name: "Singing & music theatre", group: "Voice", online: true, blurb: "Pop, classical and music theatre" },
  { id: "clarinet", name: "Clarinet", group: "Woodwind", online: true, blurb: "Concert band, classical and jazz" },
  { id: "saxophone", name: "Saxophone", group: "Woodwind", online: true, blurb: "Jazz, pop and concert band" },
  { id: "trumpet", name: "Trumpet", group: "Brass", online: false, blurb: "Brass band, jazz and concert band" },
  { id: "trombone", name: "Trombone", group: "Brass", online: false, blurb: "Brass band, jazz and concert band" },
  { id: "baritone", name: "Baritone", group: "Brass", online: false, blurb: "Brass band and concert band" },
  { id: "euphonium", name: "Euphonium", group: "Brass", online: false, blurb: "Brass band and concert band" },
  { id: "theory", name: "Theory & composition", group: "Theory", online: true, blurb: "AMEB & HSC theory, songwriting, music production" },
];

export const DISCIPLINE: Record<string, Discipline> = Object.fromEntries(DISCIPLINES.map((d) => [d.id, d]));
export const DISCIPLINE_GROUPS = Array.from(new Set(DISCIPLINES.map((d) => d.group)));

export const PROGRAMS: Program[] = [
  { id: "ameb", name: "AMEB exam preparation" },
  { id: "hsc", name: "HSC music" },
  { id: "early", name: "Early childhood (3.5 to 5 years)" },
  { id: "special", name: "Special needs & music therapy" },
  { id: "tag", name: "Talented & Gifted (T.A.G.)" },
  { id: "advanced", name: "Intermediate to advanced (Grade 6 to Associate)" },
];
export const PROGRAM: Record<string, Program> = Object.fromEntries(PROGRAMS.map((p) => [p.id, p]));

/** Demo prices per lesson length. */
export const PRICES: Record<number, number> = { 30: 45, 45: 65, 60: 85 };

export const LANGUAGES = ["English", "Japanese", "Indonesian", "Mandarin", "Vietnamese", "Spanish", "Italian"];

const t = (p: Omit<Teacher, "timeOff" | "noticeHours" | "lengths"> & Partial<Pick<Teacher, "lengths">>): Teacher => ({
  noticeHours: 24,
  lengths: [30, 45, 60],
  timeOff: [],
  ...p,
});

export const TEACHERS: Teacher[] = [
  t({
    id: "sophie",
    title: "Ms",
    first: "Sophie",
    last: "Tran",
    headline: "Classical piano, AMEB and HSC",
    bio: "I've taught piano at CMK for nine years, from first lessons right through to AMEB Grade 8 and HSC performance. Lessons are calm and structured: good technique first, then pieces each student is excited to play. I especially enjoy getting nervous students ready for their exams.",
    disciplines: ["piano", "theory"],
    programs: ["ameb", "hsc", "advanced", "tag"],
    styles: ["Traditional", "Classical", "Russian (European) method"],
    languages: ["English", "Vietnamese"],
    ages: "6 to adult",
    yearsTeaching: 9,
    qualifications: ["Bachelor of Music (Performance)", "AMusA, piano", "Working With Children Check"],
    offersInPerson: true,
    offersOnline: true,
    studios: { "castle-hill": "Studio 1", dural: "Studio A" },
    tone: 0,
  }),
  t({
    id: "aiko",
    title: "Ms",
    first: "Aiko",
    last: "Sato",
    headline: "Early childhood and beginner piano, in English or Japanese",
    bio: "Little hands, big ideas. I teach our youngest pianists through singing, movement and games, then build reading and technique step by step. Lessons can be in English or Japanese.",
    disciplines: ["piano", "early-piano"],
    programs: ["early", "ameb"],
    styles: ["Suzuki-inspired", "Classical"],
    languages: ["English", "Japanese"],
    ages: "3.5 to 12",
    yearsTeaching: 7,
    qualifications: ["Bachelor of Music Education", "Suzuki piano teacher training", "Working With Children Check"],
    offersInPerson: true,
    offersOnline: true,
    lengths: [30, 45],
    studios: { dural: "Studio A" },
    tone: 1,
  }),
  t({
    id: "daniel",
    title: "Mr",
    first: "Daniel",
    last: "Okafor",
    headline: "Acoustic, electric and bass guitar, plus drums",
    bio: "From first chords to playing in a band. I mix technique with songs students love, and we record progress so you can hear how far you've come. AMEB and HSC students welcome.",
    disciplines: ["guitar", "drums"],
    programs: ["ameb", "hsc"],
    styles: ["Rock", "Pop", "Blues", "Contemporary"],
    languages: ["English"],
    ages: "7 to adult",
    yearsTeaching: 11,
    qualifications: ["Diploma of Music Performance", "Rockschool Grade 8, guitar", "Working With Children Check"],
    offersInPerson: true,
    offersOnline: true,
    studios: { "castle-hill": "Studio 2" },
    tone: 2,
  }),
  t({
    id: "liam",
    title: "Mr",
    first: "Liam",
    last: "Brennan",
    headline: "Violin, viola and cello",
    bio: "I help string players build a beautiful tone and a solid technique, whether they're aiming for AMEB exams, a school orchestra or just love playing. Strong focus on posture and listening.",
    disciplines: ["violin", "viola", "cello"],
    programs: ["ameb", "tag"],
    styles: ["Classical", "Orchestral", "Folk"],
    languages: ["English"],
    ages: "5 to adult",
    yearsTeaching: 8,
    qualifications: ["Master of Music (Performance)", "Working With Children Check"],
    offersInPerson: true,
    offersOnline: true,
    studios: { dural: "Studio B" },
    tone: 3,
  }),
  t({
    id: "olivia",
    title: "Ms",
    first: "Olivia",
    last: "Reyes",
    headline: "Singing and music theatre",
    bio: "Healthy technique, confident performing and plenty of fun. I coach pop, classical and music theatre singers for AMEB exams, school musicals and auditions.",
    disciplines: ["singing"],
    programs: ["ameb", "hsc"],
    styles: ["Music theatre", "Pop", "Classical voice"],
    languages: ["English", "Spanish"],
    ages: "8 to adult",
    yearsTeaching: 6,
    qualifications: ["Bachelor of Music (Voice)", "Working With Children Check"],
    offersInPerson: true,
    offersOnline: true,
    studios: { "castle-hill": "Studio 3", woodcroft: "Studio W" },
    tone: 4,
  }),
  t({
    id: "marco",
    title: "Mr",
    first: "Marco",
    last: "Bellini",
    headline: "Clarinet and saxophone",
    bio: "Woodwind teacher and band player for twelve years. Concert band, jazz or exams, I'll get you sounding great and reading confidently.",
    disciplines: ["clarinet", "saxophone"],
    programs: ["ameb", "hsc"],
    styles: ["Concert band", "Jazz", "Classical"],
    languages: ["English", "Italian"],
    ages: "8 to adult",
    yearsTeaching: 12,
    qualifications: ["Bachelor of Music (Jazz Performance)", "Working With Children Check"],
    offersInPerson: true,
    offersOnline: true,
    studios: { "castle-hill": "Studio 3", dural: "Studio B" },
    tone: 5,
  }),
  t({
    id: "tom",
    title: "Mr",
    first: "Tom",
    last: "Hughes",
    headline: "Brass: trumpet, trombone, baritone and euphonium",
    bio: "Brass band kid turned brass teacher. Lessons focus on breathing, a full sound and reading, with band parts and exam pieces as we go.",
    disciplines: ["trumpet", "trombone", "baritone", "euphonium"],
    programs: ["ameb"],
    styles: ["Brass band", "Concert band", "Jazz"],
    languages: ["English"],
    ages: "8 to adult",
    yearsTeaching: 10,
    qualifications: ["Bachelor of Music Education", "Working With Children Check"],
    offersInPerson: true,
    offersOnline: false,
    lengths: [30, 45],
    studios: { dural: "Studio B", woodcroft: "Studio W" },
    tone: 6,
  }),
  t({
    id: "dewi",
    title: "Ms",
    first: "Dewi",
    last: "Santoso",
    headline: "Jazz piano, special needs piano and music therapy",
    bio: "Every learner is different. I teach jazz and contemporary piano, theory and songwriting, and run gentle, flexible lessons for students with special needs. Lessons in English or Indonesian.",
    disciplines: ["piano", "jazz-piano", "special-needs", "theory"],
    programs: ["special", "hsc"],
    styles: ["Jazz", "Contemporary", "Songwriting"],
    languages: ["English", "Indonesian"],
    ages: "All ages",
    yearsTeaching: 10,
    qualifications: ["Bachelor of Music (Jazz)", "Graduate Certificate in Music Therapy", "Working With Children Check"],
    offersInPerson: true,
    offersOnline: true,
    studios: { "castle-hill": "Studio 1", woodcroft: "Studio W" },
    tone: 7,
  }),
];

const PM = (h: number, m = 0) => (h + 12) * 60 + m;
const AM = (h: number, m = 0) => h * 60 + m;

type B = [weekday: number, start: number, end: number, place: Place];
const AV: Record<string, B[]> = {
  sophie: [
    [1, PM(3, 30), PM(7), "castle-hill"],
    [2, PM(3, 30), PM(7), "castle-hill"],
    [2, PM(7, 15), PM(8, 15), "online"],
    [3, PM(3, 30), PM(7), "castle-hill"],
    [4, PM(3, 30), PM(7), "castle-hill"],
    [6, AM(9), AM(11), "dural"],
  ],
  aiko: [
    [1, PM(3, 30), PM(7), "dural"],
    [3, PM(3, 30), PM(7), "dural"],
    [4, PM(4), PM(6), "online"],
    [6, AM(11), PM(1), "dural"],
  ],
  daniel: [
    [2, PM(3, 30), PM(7), "castle-hill"],
    [3, PM(3, 30), PM(7), "castle-hill"],
    [3, PM(7, 15), PM(8, 15), "online"],
    [4, PM(3, 30), PM(7), "castle-hill"],
    [5, PM(3, 30), PM(7), "castle-hill"],
  ],
  liam: [
    [1, PM(5), PM(7), "online"],
    [2, PM(3, 30), PM(7), "dural"],
    [4, PM(3, 30), PM(7), "dural"],
    [5, PM(3, 30), PM(7), "dural"],
  ],
  olivia: [
    [1, PM(3, 30), PM(7), "castle-hill"],
    [3, PM(3, 30), PM(7), "castle-hill"],
    [4, PM(5), PM(7), "online"],
    [6, AM(9), PM(12), "woodcroft"],
  ],
  marco: [
    [2, PM(5), PM(7), "online"],
    [4, PM(3, 30), PM(7), "castle-hill"],
    [5, PM(3, 30), PM(7), "castle-hill"],
    [6, AM(9), PM(12), "dural"],
  ],
  tom: [
    [3, PM(3, 30), PM(7), "dural"],
    [6, PM(12, 30), PM(3), "woodcroft"],
  ],
  dewi: [
    [1, PM(6), PM(7, 30), "online"],
    [2, PM(3, 30), PM(7), "woodcroft"],
    [4, PM(3, 30), PM(7), "woodcroft"],
    [5, PM(3, 30), PM(6), "castle-hill"],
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
  "Preliminary",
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
