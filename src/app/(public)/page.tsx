import { DemoAccounts, DemoNotice } from "@/components/auth";
import { IArrow, IPin, IVideo } from "@/components/icons";
import { ButtonLink } from "@/components/ui";
import { DISCIPLINE_GROUPS, LOCATIONS, LOCATION_IDS, SCHOOL } from "@/lib/catalog";

const GROUP_LABEL: Record<string, string> = { Keys: "Piano", Voice: "Singing" };

export default function Home() {
  return (
    <>
      <DemoNotice />

      <section className="pb-4 pt-4 sm:pt-10">
        <h1 className="max-w-2xl font-display text-[36px] font-bold leading-[1.08] sm:text-[50px]">Lessons, make-ups and practice, all in one place.</h1>
        <p className="mt-4 max-w-xl text-[17px] text-ink-2">{SCHOOL.tagline}. Find a teacher, book in person or online, and keep track of practice between lessons.</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <ButtonLink href="/teachers" size="lg">
            Browse teachers <IArrow className="h-4 w-4" />
          </ButtonLink>
          <ButtonLink href="/login" size="lg" variant="outline">
            Log in
          </ButtonLink>
        </div>
      </section>

      <section className="mt-14">
        <h2 className="font-display text-[20px] font-bold">Try the demo</h2>
        <p className="mb-4 mt-1 text-[15px] text-ink-2">Log in with a demo account. No password needed.</p>
        <DemoAccounts />
      </section>

      <section className="mt-14 grid gap-8 sm:grid-cols-2">
        <div>
          <p className="text-[13.5px] font-bold text-ink-3">Lessons in</p>
          <p className="mt-2 text-[15px] leading-relaxed text-ink-2">{DISCIPLINE_GROUPS.map((g) => GROUP_LABEL[g] ?? g).join(" · ")}</p>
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
            <li className="flex items-start gap-2 text-[15px] text-ink-2">
              <IVideo className="mt-0.5 h-4 w-4 text-ink-3" />
              <span>
                <span className="font-bold text-ink">Online</span> · lessons from home
              </span>
            </li>
          </ul>
        </div>
      </section>

      <p className="mt-16 text-[13px] text-ink-3">
        Built by MVP Craft · A demonstration prepared for Melody Land Music School. All names, bookings and payments shown are sample data.{" "}
        <a href="https://mvpcraft.dev" target="_blank" rel="noopener noreferrer" className="font-bold text-ink-2 hover:text-brand">
          mvpcraft.dev
        </a>
      </p>
    </>
  );
}
