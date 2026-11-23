"use client";

import { useState, type ReactNode } from "react";
import { ICard, ICheck, ILock } from "@/components/icons";
import { Avatar, BackLink, Button, ButtonLink, Card, EmptyState, Field, Input, Money, PlaceTag } from "@/components/ui";
import { DISCIPLINE, teacherName, teacherShort } from "@/lib/catalog";
import { price, studioFor, weeklyClashes, weeklyDates } from "@/lib/logic";
import { PARENT_FAMILY } from "@/lib/seed";
import { dispatch, useApp } from "@/lib/store";
import { fmtDay, fmtStamp, fmtTimeRange } from "@/lib/time";

export default function CheckoutPage() {
  const s = useApp();
  const [paidId, setPaidId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const fam = s.families[PARENT_FAMILY];
  const [card, setCard] = useState({ name: fam.parent, number: "4242 4242 4242 4242", expiry: "12 / 28", cvc: "123" });

  if (paidId) return <Receipt paymentId={paidId} />;

  const d = s.draft;
  if (!d) {
    return (
      <EmptyState
        title="Nothing to pay for yet"
        text="Pick a teacher and a time first."
        action={<ButtonLink href="/parent/teachers">Find a teacher</ButtonLink>}
      />
    );
  }

  const t = s.teachers[d.teacherId];
  const st = s.students[d.studentId];
  const dates = d.plan === "weekly" ? weeklyDates(d.date) : [d.date];
  const skipped = d.plan === "weekly" ? weeklyClashes(s, d) : [];
  const booked = dates.filter((x) => !skipped.includes(x));
  const total = price(d.duration) * booked.length;
  const valid = card.name.trim() && card.number.replace(/\s/g, "").length >= 12 && card.expiry.trim() && card.cvc.trim().length >= 3;

  const pay = () => {
    setBusy(true);
    setTimeout(() => {
      const next = dispatch({ type: "book", draft: d, method: `Card ending ${card.number.replace(/\s/g, "").slice(-4)}` });
      setPaidId(next.payments[0].id);
      setBusy(false);
      window.scrollTo({ top: 0 });
    }, 1100);
  };

  return (
    <>
      <BackLink href={`/parent/book/${d.teacherId}`} label="Back to booking" />
      <h1 className="mb-6 font-display text-[26px] font-bold leading-tight sm:text-[30px]">Payment</h1>

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-4">
          <p className="flex items-center gap-2.5 rounded-2xl bg-online-soft px-4 py-3 text-[14px] text-online">
            <ILock className="h-4 w-4" />
            Demo payment. No card is charged and no details are sent anywhere.
          </p>
          <Card className="p-5 sm:p-6">
            <div className="mb-5 flex items-center gap-2">
              <ICard className="h-5 w-5 text-ink-2" />
              <h2 className="font-display text-[18px] font-bold">Card details</h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name on card" className="sm:col-span-2">
                <Input value={card.name} onChange={(e) => setCard({ ...card, name: e.target.value })} autoComplete="off" />
              </Field>
              <Field label="Card number" className="sm:col-span-2" hint="Demo card number filled in for you.">
                <Input value={card.number} inputMode="numeric" onChange={(e) => setCard({ ...card, number: e.target.value })} autoComplete="off" />
              </Field>
              <Field label="Expiry">
                <Input value={card.expiry} onChange={(e) => setCard({ ...card, expiry: e.target.value })} autoComplete="off" />
              </Field>
              <Field label="CVC">
                <Input value={card.cvc} inputMode="numeric" onChange={(e) => setCard({ ...card, cvc: e.target.value })} autoComplete="off" />
              </Field>
            </div>
            <Button size="lg" full className="mt-6" disabled={!valid || busy || booked.length === 0} onClick={pay}>
              {busy ? (
                <>
                  <span className="spin h-4 w-4 rounded-full border-2 border-white/40 border-t-white" />
                  Processing…
                </>
              ) : (
                <>
                  Pay <Money value={total} />
                </>
              )}
            </Button>
            <p className="mt-3 text-[13px] text-ink-3">Melody Land is an approved NSW Creative Kids provider. Ask the front desk about using a voucher.</p>
          </Card>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <Card className="p-5 sm:p-6">
            <h2 className="font-display text-[18px] font-bold">Order summary</h2>
            <div className="mt-4 flex items-center gap-3">
              <Avatar name={teacherName(t)} tone={t.tone} size={44} />
              <div className="min-w-0">
                <p className="font-bold">
                  {st.first}, {DISCIPLINE[d.discipline]?.name.toLowerCase()}
                </p>
                <p className="text-[13.5px] text-ink-2">with {teacherName(t)}</p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <PlaceTag place={d.place} />
              <span className="text-[13px] text-ink-3">{studioFor(t, d.place)}</span>
            </div>
            <ul className="mt-4 space-y-1.5 text-[14px]">
              {dates.map((x) => (
                <li key={x} className="flex justify-between gap-3">
                  <span className={skipped.includes(x) ? "text-ink-3 line-through" : ""}>
                    {fmtDay(x)}, {fmtTimeRange(d.start, d.duration)}
                  </span>
                  <span className="tabular-nums text-ink-2">{skipped.includes(x) ? "Taken" : `$${price(d.duration)}`}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-end justify-between border-t border-line pt-4">
              <span className="text-[14px] text-ink-2">
                {booked.length} × {d.duration} min
              </span>
              <span className="font-display text-[28px] font-bold leading-none">
                <Money value={total} />
              </span>
            </div>
            <p className="mt-4 text-[12.5px] leading-snug text-ink-3">
              {teacherShort(t)} is told as soon as you pay. Cancel with {t.noticeHours} hours' notice to keep a make-up.
            </p>
          </Card>
        </aside>
      </div>
    </>
  );
}

function Receipt({ paymentId }: { paymentId: string }) {
  const s = useApp();
  const p = s.payments.find((x) => x.id === paymentId);
  const lessons = s.lessons.filter((l) => l.paymentId === paymentId);
  const t = lessons[0] ? s.teachers[lessons[0].teacherId] : null;
  if (!p) return null;
  return (
    <div className="mx-auto max-w-xl">
      <div className="rise flex flex-col items-center text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand text-white">
          <ICheck className="h-8 w-8" />
        </span>
        <h1 className="mt-5 font-display text-[30px] font-bold leading-tight">You're booked!</h1>
        <p className="mt-1.5 text-[16px] text-ink-2">
          {lessons.length} {lessons.length === 1 ? "lesson" : "lessons"} booked. {t ? `${teacherShort(t)} has been told.` : ""}
        </p>
      </div>
      <Card className="rise mt-8 p-6">
        <div className="flex items-center justify-between">
          <p className="font-bold">Receipt</p>
          <p className="text-[13px] text-ink-3">{p.id.toUpperCase()}</p>
        </div>
        <p className="mt-0.5 text-[13.5px] text-ink-3">{fmtStamp(p)}</p>
        <ul className="mt-4 space-y-2 text-[14.5px]">
          {p.lines.map((l) => (
            <Line key={l.label} label={l.label} value={<Money value={l.amount} />} />
          ))}
        </ul>
        <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
          <span className="text-ink-2">Paid with {p.method}</span>
          <span className="font-display text-[24px] font-bold">
            <Money value={p.total} />
          </span>
        </div>
        <ul className="mt-5 space-y-1 text-[14px] text-ink-2">
          {lessons.map((l) => (
            <li key={l.id}>
              {fmtDay(l.date)}, {fmtTimeRange(l.start, l.duration)}
            </li>
          ))}
        </ul>
      </Card>
      <div className="mt-6 grid grid-cols-2 gap-2">
        <ButtonLink href="/parent/lessons" variant="outline">
          See lessons
        </ButtonLink>
        <ButtonLink href="/parent">Done</ButtonLink>
      </div>
    </div>
  );
}

function Line({ label, value }: { label: string; value: ReactNode }) {
  return (
    <li className="flex justify-between gap-4">
      <span className="text-ink">{label}</span>
      <span className="shrink-0 tabular-nums font-bold">{value}</span>
    </li>
  );
}
