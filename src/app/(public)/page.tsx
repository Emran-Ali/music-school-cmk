import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { DemoAccounts, DemoNotice } from "@/components/auth";
import { IArrow } from "@/components/icons";
import { DISCIPLINES, LOCATIONS, LOCATION_IDS, PRICES, TEACHERS } from "@/lib/catalog";
import emblem from "../../../public/brand/emblem.png";
import heroPhoto from "../../../public/brand/hero-conductor.png";
import community from "../../../public/brand/journey-community.png";
import inPerson from "../../../public/brand/journey-inhome.png";
import online from "../../../public/brand/journey-online.png";
import lessonPhoto from "../../../public/brand/lesson-guitar.png";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

/* Layout from the CMK Music School homepage in Figma: 1440 canvas, 72px gutters, 64–96px section spacing. */
const wrap = "mx-auto w-full max-w-[1440px] px-6 lg:px-[72px]";

const FROM_PRICE = Math.min(...Object.values(PRICES));
const STUDIO_NAMES = LOCATION_IDS.map((id) => LOCATIONS[id].name);

/** Instruments with at least one teacher, most teachers first. */
const INSTRUMENTS = DISCIPLINES.map((d) => ({ ...d, count: TEACHERS.filter((t) => t.disciplines.includes(d.id)).length }))
  .filter((d) => d.count > 0)
  .sort((a, b) => b.count - a.count)
  .slice(0, 12);

export default function Home() {
  return (
    <>
      <DemoNotice />
      <Hero />
      <LessonPreview />
      <Instruments />
      <Teachers />
      <Matching />
      <Journey />
      <TryDemo />
      <ClosingCta />
    </>
  );
}

/* ---------- Pieces ---------- */

function Eyebrow({ children, rule, className }: { children: ReactNode; rule?: boolean; className?: string }) {
  return (
    <p className={cx("flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.14em]", className)}>
      {rule && <span className="h-0.5 w-6 bg-current" />}
      {children}
    </p>
  );
}

function H2({ children, className }: { children: ReactNode; className?: string }) {
  return <h2 className={cx("font-display text-[44px] leading-[1] sm:text-[56px] lg:text-[66px]", className)}>{children}</h2>;
}

/** Square action from the style guide: amber (main), black, or outlined for dark surfaces. */
function Action({ href, kind = "amber", children }: { href: string; kind?: "amber" | "black" | "outline"; children: ReactNode }) {
  return (
    <Link
      href={href}
      className={cx(
        "inline-flex h-12 shrink-0 items-center gap-3 px-5 text-[14px] font-bold transition-colors",
        kind === "amber" && "bg-brand text-on-brand hover:bg-brand-hover",
        kind === "black" && "bg-night text-parchment hover:bg-night-2",
        kind === "outline" && "text-parchment ring-1 ring-inset ring-parchment/80 hover:bg-white/10",
      )}
    >
      {children}
      <IArrow className="h-4 w-4" />
    </Link>
  );
}

function TextLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return (
    <Link href={href} className={cx("group inline-flex items-center gap-2 text-[14px] font-bold", className)}>
      {children}
      <IArrow className="h-4 w-4 text-brand-ink transition-transform group-hover:translate-x-1" />
    </Link>
  );
}

/* ---------- Sections ---------- */

function Hero() {
  return (
    <section className="bg-night text-parchment">
      <div className={cx(wrap, "grid items-center gap-10 pb-16 pt-12 lg:grid-cols-[1fr_1.05fr] lg:gap-16 lg:pb-[88px] lg:pt-16")}>
        <div>
          <Eyebrow rule className="text-brand">
            Live online and in person
          </Eyebrow>
          <h1 className="mt-6 font-display text-[64px] leading-[0.97] sm:text-[84px] lg:text-[104px]">
            Make real progress with the right music teacher
          </h1>
          <p className="mt-6 max-w-xl text-[17px] leading-[1.55] text-stone lg:text-[19px]">
            Learn the music you care about with personal lessons that fit your goals and schedule. Meet live online or at a studio near you.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Action href="/teachers">Browse teachers</Action>
            <Action href="/#demo" kind="outline">
              Try the demo
            </Action>
          </div>
        </div>
        <Image src={heroPhoto} alt="A conductor's hands leading an orchestra" className="h-auto w-full" sizes="(min-width: 1024px) 50vw, 100vw" loading="eager" placeholder="blur" />
      </div>
      <div className={wrap}>
        <div className="h-px bg-night-line" />
      </div>
    </section>
  );
}

function LessonPreview() {
  return (
    <section id="how-it-works" className="scroll-mt-20 bg-paper">
      <div className={cx(wrap, "grid items-center gap-10 py-16 lg:grid-cols-[1fr_1.1fr] lg:gap-16 lg:py-24")}>
        <div>
          <Eyebrow className="text-brand-ink">Live online lessons</Eyebrow>
          <H2 className="mt-4">See how a lesson works</H2>
          <p className="mt-5 max-w-md text-[16px] leading-[1.5] text-ink-2">
            Pick a teacher, book a weekly time that suits you, and get practice tasks between lessons. Missed one? Book a make-up in a couple of taps.
          </p>
          <TextLink href="/teachers" className="mt-6">
            Meet the teachers
          </TextLink>
        </div>
        <Link href="/teachers" className="group block overflow-hidden bg-night-2">
          <Image src={lessonPhoto} alt="A guitar student during a lesson" className="h-auto w-full transition-opacity group-hover:opacity-90" sizes="(min-width: 1024px) 50vw, 100vw" placeholder="blur" />
        </Link>
      </div>
    </section>
  );
}

function Instruments() {
  return (
    <section id="instruments" className="scroll-mt-20 bg-parchment">
      <div className={cx(wrap, "py-16 lg:py-24")}>
        <H2>Browse by instrument</H2>
        <ul className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {INSTRUMENTS.map((d) => (
            <li key={d.id}>
              <Link href="/teachers" className="flex h-full items-center gap-4 bg-paper p-4 ring-1 ring-inset ring-line-strong/60 transition-colors hover:ring-brand">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-brand text-on-brand">
                  <InstrumentIcon group={d.group} />
                </span>
                <span className="min-w-0">
                  <span className="block font-display text-[24px] leading-[1.05]">{d.name}</span>
                  <span className="mt-0.5 block text-[12.5px] text-ink-2">
                    {d.count} {d.count === 1 ? "teacher" : "teachers"}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-10">
          <Action href="/teachers" kind="black">
            See all instruments
          </Action>
        </div>
      </div>
    </section>
  );
}

function Teachers() {
  const list = TEACHERS.slice(0, 7);
  return (
    <section className="bg-night text-parchment">
      <div className={cx(wrap, "py-16 lg:py-24")}>
        <H2>About our teachers</H2>
        <p className="mt-4 max-w-2xl text-[16px] leading-[1.5] text-stone">Meet trained educators and working musicians with professional teaching and performance experience.</p>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {list.map((t) => (
            <li key={t.id}>
              <Link href={`/teachers/${t.id}`} className="group flex h-full flex-col bg-night-2 p-5 ring-1 ring-inset ring-night-line transition-colors hover:ring-brand">
                <span className="h-0.5 w-6 bg-brand" />
                <Eyebrow className="mt-3 text-parchment/80">{t.offersInPerson && t.offersOnline ? "In person & online" : t.offersOnline ? "Online lessons" : "In-person lessons"}</Eyebrow>
                <span className="mt-2 font-display text-[36px] leading-[1.05]">
                  {t.first} {t.last[0]}.
                </span>
                <span className="mt-1 text-[13px] text-stone">{t.disciplines.map((d) => DISCIPLINES.find((x) => x.id === d)?.name ?? d).join(" · ")}</span>
                <span className="min-h-5 flex-1" />
                <span className="flex items-center justify-between border-t border-night-line pt-3 text-[14px] font-bold">
                  From ${FROM_PRICE}
                  <IArrow className="h-4 w-4 text-brand transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-10">
          <Action href="/teachers">See all our teachers</Action>
        </div>
        <div className="mt-16 h-px bg-night-line" />
      </div>
    </section>
  );
}

function Matching() {
  return (
    <section className="bg-ochre text-parchment">
      <div className={cx(wrap, "grid items-center gap-8 py-14 lg:grid-cols-[1.3fr_1fr] lg:py-16")}>
        <div>
          <Eyebrow className="text-ivory">Live online and in person</Eyebrow>
          <H2 className="mt-4 max-w-xl">Find a teacher who teaches what you want</H2>
        </div>
        <div>
          <p className="max-w-sm text-[15px] leading-[1.5] text-parchment/85">Browse every teacher by instrument, studio or language, then book a time that works for you.</p>
          <div className="mt-6 flex flex-wrap items-center gap-5">
            <Action href="/teachers">Get matched with a teacher</Action>
            <Link href="/teachers" className="text-[14px] font-bold text-parchment hover:text-brand">
              Browse teachers
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function Journey() {
  const cards = [
    {
      img: community,
      alt: "Two guitarists performing together",
      title: "Friendly community",
      text: "Meet other musicians and perform together at recitals.",
      link: { href: "/teachers", label: "Meet our teachers" },
    },
    {
      img: online,
      alt: "A musician playing guitar, in black and white",
      title: "Learn from anywhere",
      text: "Meet your teacher one-to-one through live online lessons.",
      link: { href: "/teachers", label: "Explore online lessons" },
    },
    {
      img: inPerson,
      alt: "A singer performing on stage",
      title: "In-person lessons",
      text: `Learn face to face at one of our studios in ${STUDIO_NAMES.slice(0, -1).join(", ")} or ${STUDIO_NAMES.at(-1)}.`,
      link: { href: "/teachers", label: "Find local teachers" },
    },
  ];
  return (
    <section id="journey" className="scroll-mt-20 bg-parchment">
      <div className={cx(wrap, "py-16 lg:py-24")}>
        <H2>Your journey starts here</H2>
        <p className="mt-4 text-[16px] text-ink-2">Personal lessons, flexible ways to learn and a creative community.</p>
        <ul className="mt-10 grid gap-6 md:grid-cols-3">
          {cards.map((c) => (
            <li key={c.title} className="flex flex-col bg-paper ring-1 ring-inset ring-line-strong/60">
              <Image src={c.img} alt={c.alt} className="aspect-[416/174] h-auto w-full object-cover" sizes="(min-width: 768px) 33vw, 100vw" placeholder="blur" />
              <div className="flex flex-1 flex-col p-5">
                <h3 className="font-display text-[34px] leading-[1.05]">{c.title}</h3>
                <p className="mt-2 flex-1 text-[15px] leading-[1.5] text-ink-2">{c.text}</p>
                <TextLink href={c.link.href} className="mt-4">
                  {c.link.label}
                </TextLink>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-12 grid gap-8 md:grid-cols-2 md:gap-8">
          <div className="border-t border-line-strong pt-6">
            <h3 className="font-display text-[28px] leading-none">Our approach</h3>
            <p className="mt-2 text-[14px] text-ink-2">Weekly lessons, make-ups when life gets busy, and practice tasks that keep students moving between lessons.</p>
            <TextLink href="/#demo" className="mt-4">
              See it in the demo
            </TextLink>
          </div>
          <div className="border-t border-line-strong pt-6">
            <h3 className="font-display text-[28px] leading-none">Begin your journey</h3>
            <p className="mt-2 text-[14px] text-ink-2">Find a teacher whose approach fits your goals.</p>
            <TextLink href="/teachers" className="mt-4">
              Find a teacher
            </TextLink>
          </div>
        </div>
      </div>
    </section>
  );
}

function TryDemo() {
  return (
    <section id="demo" className="scroll-mt-20 bg-paper">
      <div className={cx(wrap, "py-16 lg:py-24")}>
        <Eyebrow className="text-brand-ink">Demo accounts</Eyebrow>
        <H2 className="mt-4">Try the demo</H2>
        <p className="mb-8 mt-4 max-w-xl text-[16px] text-ink-2">Log in as a parent or a teacher to see booking, make-ups and the practice corner. No password needed.</p>
        <DemoAccounts />
      </div>
    </section>
  );
}

function ClosingCta() {
  return (
    <section className="bg-brand text-ink">
      <div className={cx(wrap, "flex flex-col gap-10 py-14 md:flex-row md:items-center md:justify-between lg:py-16")}>
        <div>
          <H2>Ready to make music?</H2>
          <p className="mt-4 text-[16px]">Find a teacher who fits your goals.</p>
          <div className="mt-8 flex flex-wrap items-center gap-6">
            <Action href="/teachers" kind="black">
              Browse teachers
            </Action>
            <TextLink href="/#demo" className="[&_svg]:text-ink">
              Try the demo
            </TextLink>
          </div>
        </div>
        <Image src={emblem} alt="CMK Music School emblem, established 2022" className="h-auto w-[200px] shrink-0 self-center lg:w-[240px]" sizes="240px" />
      </div>
    </section>
  );
}

/* ---------- Instrument icons (amber-backed line icons, per the style guide) ---------- */

function InstrumentIcon({ group }: { group: string }) {
  const paths: Record<string, ReactNode> = {
    Keys: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="1" />
        <path d="M8 5v14M12 5v14M16 5v14M7 5v7h2M11 5v7h2M15 5v7h2" />
      </>
    ),
    "Guitar & drums": (
      <>
        <path d="M14 10l6-6M18 2l4 4" />
        <path d="M11.5 8.5a4 4 0 0 0-5.3.3L4.6 10.4a4.5 4.5 0 0 0 6.4 6.4l1.6-1.6a4 4 0 0 0 .3-5.3" />
        <circle cx="9" cy="14" r="1.2" />
      </>
    ),
    Strings: (
      <>
        <path d="M12 2v6M10 4h4" />
        <path d="M9 8h6c0 2-1.5 2.5-1.5 4S15 14 15 16a3 3 0 0 1-3 3 3 3 0 0 1-3-3c0-2 1.5-2.5 1.5-4S9 10 9 8z" />
        <path d="M12 19v3" />
      </>
    ),
    Voice: (
      <>
        <rect x="9" y="3" width="6" height="11" rx="3" />
        <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
      </>
    ),
    Woodwind: (
      <>
        <path d="M8 3h4M10 3v11a4 4 0 0 0 8 0v-2" />
        <circle cx="10" cy="7" r=".6" fill="currentColor" />
        <circle cx="10" cy="10" r=".6" fill="currentColor" />
      </>
    ),
    Brass: (
      <>
        <path d="M3 12h12l6-5v10l-6-5" />
        <path d="M7 12v3M10 12v3" />
      </>
    ),
  };
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden>
      {paths[group] ?? (
        <>
          <path d="M9 18V5l11-2v13" />
          <circle cx="6.5" cy="18" r="2.5" />
          <circle cx="17.5" cy="16" r="2.5" />
        </>
      )}
    </svg>
  );
}
