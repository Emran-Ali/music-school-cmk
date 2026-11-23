"use client";

import { useParams, useRouter } from "next/navigation";
import { useMemo, useState, type ReactNode } from "react";
import { familyStudents } from "@/components/family";
import { IAlert, IVideo } from "@/components/icons";
import { SlotPicker, type SlotValue } from "@/components/slot-picker";
import { Avatar, BackLink, Button, ButtonLink, Card, ChoiceCard, Chip, EmptyState, Money, PlaceTag, Segmented, cx } from "@/components/ui";
import { DISCIPLINE, PRICES, placeName, teacherName, teacherShort } from "@/lib/catalog";
import { openSlots, price, teacherPlaces, weeklyClashes, weeklyDates } from "@/lib/logic";
import { dispatch, useApp } from "@/lib/store";
import { LAST_DATE, fmtDay, fmtDayLong, fmtTimeRange } from "@/lib/time";
import type { Place } from "@/lib/types";

function Step({ n, title, children, hint }: { n: number; title: string; children: ReactNode; hint?: string }) {
  return (
    <Card className="p-5 sm:p-6">
      <div className="mb-4 flex items-center gap-3">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-soft text-[13.5px] font-bold text-brand">{n}</span>
        <div>
          <h2 className="font-display text-[18px] font-bold leading-tight">{title}</h2>
          {hint && <p className="text-[13px] text-ink-3">{hint}</p>}
        </div>
      </div>
      {children}
    </Card>
  );
}

export default function BookPage() {
  const { teacherId } = useParams<{ teacherId: string }>();
  const s = useApp();
  const router = useRouter();
  const t = s.teachers[teacherId];
  const kids = familyStudents(s);
  const d0 = s.draft?.teacherId === teacherId ? s.draft : null;

  const [studentId, setStudentId] = useState(d0?.studentId ?? kids[0]?.id);
  const [discipline, setDiscipline] = useState(d0?.discipline ?? t?.disciplines[0] ?? "");
  const [mode, setMode] = useState<"in-person" | "online">(d0?.place === "online" ? "online" : "in-person");
  const [loc, setLoc] = useState<Place | "any">("any");
  const [duration, setDuration] = useState(d0?.duration ?? 30);
  const [plan, setPlan] = useState<"single" | "weekly">(d0?.plan ?? "single");
  const [slot, setSlot] = useState<SlotValue | null>(d0 ? { date: d0.date, start: d0.start, place: d0.place } : null);

  const places = t ? teacherPlaces(s, t.id) : [];
  const onlineOk = !!t && places.includes("online") && !!DISCIPLINE[discipline]?.online;
  const inPerson = places.filter((p) => p !== "online");
  const effMode = mode === "online" && !onlineOk ? "in-person" : mode === "in-person" && inPerson.length === 0 ? "online" : mode;
  const lengths = t ? (discipline === "early-piano" ? [30] : t.lengths) : [30];
  const effDuration = lengths.includes(duration) ? duration : lengths[0];

  const slots = useMemo(
    () =>
      t
        ? openSlots(s, {
            teacherId: t.id,
            duration: effDuration,
            mode: effMode,
            place: effMode === "in-person" && loc !== "any" ? loc : undefined,
            studentId,
          })
        : [],
    [s, t, effDuration, effMode, loc, studentId],
  );

  if (!t) return <EmptyState title="Teacher not found" action={<ButtonLink href="/parent/teachers">All teachers</ButtonLink>} />;

  const chosen = slot && slots.some((o) => o.date === slot.date && o.start === slot.start && o.place === slot.place && !o.blocked) ? slot : null;
  const student = s.students[studentId];
  const dates = chosen ? weeklyDates(chosen.date) : [];
  const clashes = chosen && plan === "weekly" ? weeklyClashes(s, { teacherId: t.id, studentId, date: chosen.date, start: chosen.start, duration: effDuration }) : [];
  const count = plan === "weekly" ? dates.length - clashes.length : 1;
  const total = price(effDuration) * (chosen ? count : 0);

  const proceed = () => {
    if (!chosen) return;
    dispatch({
      type: "setDraft",
      draft: { teacherId: t.id, studentId, discipline, place: chosen.place, duration: effDuration, plan, date: chosen.date, start: chosen.start },
    });
    router.push("/parent/checkout");
  };

  return (
    <>
      <BackLink href={`/parent/teachers/${t.id}`} label={`${teacherName(t)}'s profile`} />
      <h1 className="mb-6 font-display text-[26px] font-bold leading-tight sm:text-[30px]">Book a lesson with {teacherShort(t)}</h1>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          <Step n={1} title="Who's the lesson for?">
            <div className="grid gap-2 sm:grid-cols-2" role="radiogroup">
              {kids.map((k) => (
                <ChoiceCard
                  key={k.id}
                  on={studentId === k.id}
                  onClick={() => {
                    setStudentId(k.id);
                    setSlot(null);
                  }}
                  title={`${k.first} ${k.last}`}
                  sub={`Age ${k.age} · ${k.level}`}
                />
              ))}
            </div>
          </Step>

          <Step n={2} title="Instrument">
            <div className="flex flex-wrap gap-2">
              {t.disciplines.map((d) => (
                <Chip key={d} on={discipline === d} onClick={() => setDiscipline(d)}>
                  {DISCIPLINE[d]?.name}
                </Chip>
              ))}
            </div>
            {DISCIPLINE[discipline] && <p className="mt-3 text-[13.5px] text-ink-3">{DISCIPLINE[discipline].blurb}</p>}
          </Step>

          <Step n={3} title="In person or online?">
            <div className="grid gap-2 sm:grid-cols-2" role="radiogroup">
              <ChoiceCard
                on={effMode === "in-person"}
                disabled={inPerson.length === 0}
                onClick={() => {
                  setMode("in-person");
                  setSlot(null);
                }}
                title="In person"
                sub={inPerson.length ? `At ${inPerson.map(placeName).join(" or ")}` : "Not available"}
              />
              <ChoiceCard
                on={effMode === "online"}
                disabled={!onlineOk}
                onClick={() => {
                  setMode("online");
                  setSlot(null);
                }}
                title="Online"
                sub={onlineOk ? "Video lesson from home" : !t.offersOnline || !places.includes("online") ? `${teacherShort(t)} isn't teaching online` : `${DISCIPLINE[discipline]?.name} is taught in person`}
                right={<IVideo className="h-5 w-5 text-online" />}
              />
            </div>
            {effMode === "in-person" && inPerson.length > 1 && (
              <div className="mt-4 flex flex-wrap gap-2">
                <Chip on={loc === "any"} onClick={() => setLoc("any")}>
                  Any studio
                </Chip>
                {inPerson.map((p) => (
                  <Chip
                    key={p}
                    on={loc === p}
                    onClick={() => {
                      setLoc(p);
                      setSlot(null);
                    }}
                  >
                    {placeName(p)}
                  </Chip>
                ))}
              </div>
            )}
          </Step>

          <Step n={4} title="Lesson length">
            <Segmented
              value={String(effDuration)}
              onChange={(v) => {
                setDuration(Number(v));
                setSlot(null);
              }}
              options={lengths.map((l) => ({ value: String(l), label: `${l} min · $${PRICES[l]}` }))}
            />
            {discipline === "early-piano" && <p className="mt-3 text-[13.5px] text-ink-3">Early childhood lessons are 30 minutes.</p>}
          </Step>

          <Step n={5} title="How often?">
            <div className="grid gap-2 sm:grid-cols-2" role="radiogroup">
              <ChoiceCard on={plan === "single"} onClick={() => setPlan("single")} title="Just once" sub={`One lesson, $${price(effDuration)}`} />
              <ChoiceCard
                on={plan === "weekly"}
                onClick={() => setPlan("weekly")}
                title="Weekly to end of term"
                sub={chosen ? `${count} lessons, same time each week` : `Same time each week until ${fmtDay(LAST_DATE)}`}
              />
            </div>
          </Step>

          <Step n={6} title="Pick a time" hint={`Times ${teacherShort(t)} has open. Bookings need ${t.noticeHours} hours' notice.`}>
            <SlotPicker slots={slots} value={chosen} onChange={setSlot} emptyText={`${teacherShort(t)} is fully booked for this choice. Try another length or location.`} />
          </Step>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <Card className="p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <Avatar name={teacherName(t)} tone={t.tone} size={44} />
              <div>
                <p className="font-bold">{teacherName(t)}</p>
                <p className="text-[13.5px] text-ink-2">{DISCIPLINE[discipline]?.name}</p>
              </div>
            </div>
            <dl className="mt-5 space-y-2.5 text-[14.5px]">
              <Row label="Student">{student ? `${student.first} ${student.last}` : "Choose"}</Row>
              <Row label="Where">{chosen ? <PlaceTag place={chosen.place} size="sm" /> : effMode === "online" ? "Online" : loc === "any" ? "Any studio" : placeName(loc)}</Row>
              <Row label="When">{chosen ? `${fmtDayLong(chosen.date)}, ${fmtTimeRange(chosen.start, effDuration)}` : <span className="text-ink-3">Pick a time</span>}</Row>
              <Row label="Plan">{plan === "weekly" ? `Weekly, ${chosen ? count : "…"} lessons` : "One lesson"}</Row>
            </dl>
            {clashes.length > 0 && (
              <p className="mt-4 flex gap-2 rounded-xl bg-warn-soft p-3 text-[13.5px] leading-snug text-warn">
                <IAlert className="mt-px h-4 w-4" />
                <span>
                  {clashes.map(fmtDay).join(", ")} {clashes.length === 1 ? "is" : "are"} already taken, so {clashes.length === 1 ? "it's" : "they're"} skipped.
                </span>
              </p>
            )}
            <div className="mt-5 flex items-end justify-between border-t border-line pt-4">
              <span className="text-[14px] text-ink-2">Total</span>
              <span className={cx("font-display text-[28px] font-bold leading-none", !chosen && "text-ink-3")}>
                <Money value={total} />
              </span>
            </div>
            <Button size="lg" full className="mt-4" disabled={!chosen || count === 0} onClick={proceed}>
              Continue to payment
            </Button>
            <p className="mt-3 text-[12.5px] leading-snug text-ink-3">Can't make a lesson? Cancel with {t.noticeHours} hours' notice to keep a make-up. Lessons aren't refunded.</p>
          </Card>
        </aside>
      </div>
    </>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <dt className="text-ink-3">{label}</dt>
      <dd className="text-right font-bold">{children}</dd>
    </div>
  );
}
