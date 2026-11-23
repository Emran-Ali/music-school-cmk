import Link from "next/link";
import { IArrow, IPin } from "@/components/icons";
import { Avatar, Wordmark } from "@/components/ui";
import { DISCIPLINE_GROUPS, LOCATIONS, LOCATION_IDS, SCHOOL } from "@/lib/catalog";

const ROLES = [
  {
    href: "/parent",
    title: "Parent or student",
    who: "Sarah Nguyen",
    detail: "Mum of Ethan (piano) and Mia (guitar)",
    does: "Find a teacher, book and pay, move or cancel lessons, see practice tasks.",
    tone: 0,
  },
  {
    href: "/teacher",
    title: "Teacher",
    who: "Ms Sophie Tran",
    detail: "Piano, Castle Hill and Dural",
    does: "See bookings, set weekly hours, handle make-ups, set practice.",
    tone: 1,
  },
];

export default function Welcome() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col px-5 py-10 sm:px-8 sm:py-16">
      <Wordmark size="lg" />
      <h1 className="mt-10 max-w-2xl font-display text-[34px] font-bold leading-[1.1] sm:text-[46px]">
        Lessons, make-ups and practice, all in one place.
      </h1>
      <p className="mt-4 max-w-xl text-[17px] text-ink-2">{SCHOOL.tagline}. Pick an account to look around.</p>

      <div className="mt-10 grid gap-4 md:grid-cols-2">
        {ROLES.map((r) => (
          <Link key={r.href} href={r.href} className="group flex flex-col rounded-3xl bg-card p-6 ring-1 ring-line transition-colors hover:ring-brand sm:p-7">
            <p className="text-[14px] font-bold text-brand">{r.title}</p>
            <div className="mt-4 flex items-center gap-3">
              <Avatar name={r.who} tone={r.tone} size={52} />
              <div>
                <p className="font-display text-[21px] font-bold leading-tight">{r.who}</p>
                <p className="text-[14.5px] text-ink-2">{r.detail}</p>
              </div>
            </div>
            <p className="mt-5 flex-1 text-[15px] leading-snug text-ink-2">{r.does}</p>
            <span className="mt-6 inline-flex items-center gap-2 text-[15px] font-bold text-brand">
              Continue as {r.who.split(" ")[0] === "Ms" ? "Ms Sophie" : r.who.split(" ")[0]}
              <IArrow className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        ))}
      </div>

      <div className="mt-12 grid gap-8 sm:grid-cols-2">
        <div>
          <p className="text-[13.5px] font-bold text-ink-3">Lessons in</p>
          <p className="mt-2 text-[15px] leading-relaxed text-ink-2">
            {DISCIPLINE_GROUPS.map((g) => (g === "Keys" ? "Piano" : g === "Voice" ? "Singing" : g)).join(" · ")}
          </p>
        </div>
        <div>
          <p className="text-[13.5px] font-bold text-ink-3">Studios</p>
          <ul className="mt-2 space-y-1.5">
            {LOCATION_IDS.map((id) => (
              <li key={id} className="flex items-start gap-2 text-[15px] text-ink-2">
                <IPin className="mt-0.5 h-4 w-4 text-ink-3" />
                <span>
                  <span className="font-bold text-ink">{LOCATIONS[id].name}</span> · {LOCATIONS[id].address}
                </span>
              </li>
            ))}
            <li className="pl-6 text-[15px] text-ink-2">Plus online lessons from home</li>
          </ul>
        </div>
      </div>

      <p className="mt-auto pt-14 text-[13px] text-ink-3">
        Demo app built for Melody Land Music School. Teachers, families, bookings and payments are all made up. No real payments are taken.
      </p>
    </main>
  );
}
