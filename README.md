# Melody Land Music School: lessons app (demo)

A working demo of a lesson booking app for Melody Land Music School, with a **parent/student panel** and a **teacher panel**. It runs entirely in the browser on mock data. There's no backend, no login and no real payments.

- School facts (disciplines, programs, locations, phone) come from melodylandmusic.com.au.
- Teachers, families, students, bookings and payments are all made up.
- The demo clock is fixed at **Monday 30 November 2026, 10:00am** (Term 4, Week 8). Lessons run to Sat 19 Dec.

## Run it

```bash
npm install
npm run dev          # http://localhost:3000
# or a production build
npm run build && npm start
```

Open `/`. A notice pops up saying it's a demo. From there:

- **Browse teachers** at `/teachers` without logging in (public).
- **Book** asks you to log in first. Logging in is demo-only: pick **Sarah Nguyen** (parent of Ethan and Mia) or **Ms Sophie Tran** (piano teacher). No password.
- `/parent/*` and `/teacher/*` need the matching demo login. Logged out, you're sent to `/login` and brought back afterwards.
- Both panels have a white top bar, a sidebar menu on desktop and tabs at the bottom on phones. The Melody Land wordmark always goes to `/`.
- The avatar menu switches account, resets the demo data or logs out.

## What's in it

### Public (`/`, `/teachers`, `/login`)
| Page | What you can do |
|---|---|
| Home | What the app does, demo logins, studios and instruments. Shows the demo notice on load |
| Teachers | Browse all 8 teachers, filter by instrument and location (Castle Hill, Dural, Woodcroft, Online), search |
| Teacher profile | Bio, instruments, programs, languages, qualifications, weekly teaching hours, next open times. Booking asks you to log in |
| Log in | Demo accounts, no password |

### Parent / student (`/parent`)
| Page | What you can do |
|---|---|
| Home | Next lesson for each child, make-ups to book, this week, practice progress |
| Book a lesson | Student → instrument → in person or online → length (30/45/60) → once or weekly to end of term → pick a time |
| Payment | Mock card payment (demo card filled in), then a receipt |
| Lessons | Upcoming / past / cancelled, by child; reschedule, cancel, book make-ups |
| Lesson detail | Place and address or online join link, teacher note, full change history, payment |
| Practice corner | Tasks from teachers your child has booked with: resources, 7-day tracker, teacher feedback, log practice |
| Profile | Family details (editable), students (add one), payments and receipts, make-up policy |

### Teacher (`/teacher`)
| Page | What you can do |
|---|---|
| Dashboard | Today's lessons, week stats, make-ups owed, lessons to mark attended, recent updates, practice leaders |
| Bookings | List (upcoming / past / cancelled) or week calendar; filter by place, search students |
| Booking detail | Reschedule, change to online / in person, cancel (gives a make-up), mark attended / no-show, lesson note to family, book a make-up, history |
| Schedule | Weekly hours with several time blocks per day, each at a studio or online; turn in-person / online bookings on or off; notice period; lesson lengths; time off (optionally cancels that day with make-ups) |
| Practice corner | Students list with minutes practised; per student: tasks, resources, 7-day chart, logs, feedback, new / edit / done / delete |
| Profile | Edit name, headline, bio, instruments, programs, styles, languages, qualifications, with a live preview of what families see |

### Rules the app follows
- Families only see times inside a teacher's weekly hours that aren't already booked.
- Booking, moving or making up a lesson needs the teacher's notice period (24 hours by default). Times inside it are shown greyed out with the reason.
- Cancel with enough notice and a make-up is saved. Late cancellations can't be made up. Teacher cancellations always give a make-up. No refunds or credits.
- Every change is recorded in the lesson's history and notifies the other side (bell icon).

## How it's built
- Next.js 16 (App Router) + React 19 + Tailwind CSS 4.
- `src/lib/catalog.ts`: disciplines, programs, locations, teachers and their weekly hours.
- `src/lib/seed.ts`: generates the demo families, students, weekly lessons, make-ups, practice tasks and logs.
- `src/lib/session.ts`: demo login (which account is logged in), saved in the browser.
- `src/lib/store.ts`: one shared store (all actions in a reducer), saved to `localStorage`.
- `src/lib/logic.ts`: open-time search, notice rule, weekly bookings, practice totals.
- `src/components/*`: UI kit, shells, time picker, reschedule / cancel / make-up dialogs, profile view, practice pieces.
- Theme: maroon `#800000`, red `#AB1616`, Cabin + Lato (from the school's site). Each place has its own colour, always shown with its name.
