"use client";

import { useRef, useState } from "react";
import { IAlert, IPlus, ITrash, IVideo } from "@/components/icons";
import { Button, Card, Chip, Field, Input, PLACE_STYLE, PageHeader, SectionTitle, Select, Switch, cx } from "@/components/ui";
import { LOCATIONS, PLACES, placeName } from "@/lib/catalog";
import { ME_TEACHER } from "@/lib/seed";
import { dispatch, toast, useApp } from "@/lib/store";
import { DOW_LONG, LAST_DATE, TODAY, addDays, fmtDayLong, fmtTime, timeOptions, weekday } from "@/lib/time";
import type { AvailabilityBlock, Place, Teacher } from "@/lib/types";

const TIMES = timeOptions(7 * 60, 21 * 60, 15);

export default function SchedulePage() {
  const s = useApp();
  const t = s.teachers[ME_TEACHER];
  const saved = s.availability.filter((b) => b.teacherId === t.id);
  const [draft, setDraft] = useState<AvailabilityBlock[] | null>(null);
  const nextId = useRef(0);
  const blocks = draft ?? saved;
  const dirty = draft !== null;

  const update = (id: string, patch: Partial<AvailabilityBlock>) => setDraft(blocks.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  const remove = (id: string) => setDraft(blocks.filter((b) => b.id !== id));
  const add = (weekday: number) => {
    const day = blocks.filter((b) => b.weekday === weekday).sort((a, b) => a.end - b.end);
    const start = day.length ? Math.min(day[day.length - 1].end + 15, 20 * 60) : 15 * 60 + 30;
    const place: Place = day[day.length - 1]?.place ?? (Object.keys(t.studios)[0] as Place) ?? "online";
    setDraft([...blocks, { id: `av-${t.id}-new-${++nextId.current}`, teacherId: t.id, weekday, start, end: Math.min(start + 120, 21 * 60), place }]);
  };

  const problems = (b: AvailabilityBlock) => {
    if (b.end <= b.start) return "Ends before it starts";
    if (blocks.some((o) => o.id !== b.id && o.weekday === b.weekday && b.start < o.end && o.start < b.end)) return "Overlaps another time";
    return null;
  };
  const hasProblems = blocks.some((b) => problems(b));
  const weeklyHours = blocks.reduce((a, b) => a + Math.max(0, b.end - b.start), 0) / 60;

  const save = () => {
    dispatch({ type: "setAvailability", teacherId: t.id, blocks });
    setDraft(null);
    toast("Weekly hours saved. Families see the new times straight away.");
  };

  return (
    <>
      <PageHeader title="Schedule" sub="Set when and where you teach. Families can only book inside these hours." />

      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <section>
            <SectionTitle>Lesson types</SectionTitle>
            <Card pad={false} className="divide-y divide-line">
              <TypeRow
                title="In-person lessons"
                sub={`At ${Array.from(new Set(blocks.filter((b) => b.place !== "online").map((b) => placeName(b.place)))).join(", ") || "no studio yet"}`}
                on={t.offersInPerson}
                onChange={(v) => {
                  dispatch({ type: "updateTeacher", teacherId: t.id, patch: { offersInPerson: v } });
                  toast(v ? "In-person bookings are open" : "In-person bookings paused. Booked lessons stay.");
                }}
              />
              <TypeRow
                title="Online lessons"
                sub="Video lessons from home"
                on={t.offersOnline}
                onChange={(v) => {
                  dispatch({ type: "updateTeacher", teacherId: t.id, patch: { offersOnline: v } });
                  toast(v ? "Online bookings are open" : "Online bookings paused. Booked lessons stay.");
                }}
              />
            </Card>
            <p className="mt-2 text-[13px] text-ink-3">Turning a type off stops new bookings and moves of that type. Lessons already booked aren't changed.</p>
          </section>

          <section>
            <SectionTitle action={<span className="text-[14px] text-ink-2">{weeklyHours.toFixed(1).replace(".0", "")} hours a week</span>}>Weekly hours</SectionTitle>
            <Card pad={false} className="divide-y divide-line">
              {[1, 2, 3, 4, 5, 6, 7].map((wd) => {
                const day = blocks.filter((b) => b.weekday === wd).sort((a, b) => a.start - b.start);
                return (
                  <div key={wd} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:p-5">
                    <div className="flex w-32 shrink-0 items-center justify-between sm:block">
                      <p className="font-bold sm:pt-2">{DOW_LONG[wd - 1]}</p>
                      {day.length === 0 && <p className="text-[13px] text-ink-3 sm:mt-0.5">Not teaching</p>}
                    </div>
                    <div className="flex-1 space-y-2">
                      {day.map((b) => {
                        const err = problems(b);
                        const st = PLACE_STYLE[b.place];
                        return (
                          <div key={b.id}>
                            <div className={cx("flex flex-wrap items-center gap-2 rounded-xl p-2", st.soft)}>
                              <Select aria-label="Start" value={b.start} onChange={(e) => update(b.id, { start: Number(e.target.value) })} className="h-10 w-[116px]">
                                {TIMES.map((m) => (
                                  <option key={m} value={m}>
                                    {fmtTime(m)}
                                  </option>
                                ))}
                              </Select>
                              <span className="text-[14px] text-ink-2">to</span>
                              <Select aria-label="End" value={b.end} onChange={(e) => update(b.id, { end: Number(e.target.value) })} className="h-10 w-[116px]">
                                {TIMES.map((m) => (
                                  <option key={m} value={m}>
                                    {fmtTime(m)}
                                  </option>
                                ))}
                              </Select>
                              <Select aria-label="Where" value={b.place} onChange={(e) => update(b.id, { place: e.target.value as Place })} className="h-10 w-[150px]">
                                {PLACES.map((p) => (
                                  <option key={p} value={p}>
                                    {placeName(p)}
                                  </option>
                                ))}
                              </Select>
                              {b.place === "online" && <IVideo className="h-4 w-4 text-online" />}
                              <button onClick={() => remove(b.id)} aria-label="Remove time" className="ml-auto flex h-10 w-10 items-center justify-center rounded-lg text-ink-2 hover:bg-white/70 hover:text-brand-red">
                                <ITrash className="h-5 w-5" />
                              </button>
                            </div>
                            {err && (
                              <p className="mt-1 flex items-center gap-1.5 text-[13px] text-brand-red">
                                <IAlert className="h-4 w-4" />
                                {err}
                              </p>
                            )}
                          </div>
                        );
                      })}
                      <button onClick={() => add(wd)} className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2 text-[14px] font-bold text-brand-ink hover:bg-brand-soft">
                        <IPlus className="h-4 w-4" /> Add time
                      </button>
                    </div>
                  </div>
                );
              })}
            </Card>
          </section>
        </div>

        <aside className="space-y-6">
          <BookingRules />
          <TimeOff />
        </aside>
      </div>

      {dirty && (
        <div className="sheet-up fixed inset-x-0 bottom-16 z-40 bg-card shadow-[0_-10px_30px_-12px_rgba(40,20,10,0.25)] lg:bottom-0 lg:left-64">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-10">
            <p className="text-[14.5px] font-bold">{hasProblems ? "Fix the times marked in red to save." : "You have unsaved changes to your weekly hours."}</p>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setDraft(null)}>
                Discard
              </Button>
              <Button disabled={hasProblems} onClick={save}>
                Save hours
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function TypeRow({ title, sub, on, onChange }: { title: string; sub: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center gap-4 p-4 sm:p-5">
      <div className="flex-1">
        <p className="font-bold">{title}</p>
        <p className="text-[13.5px] text-ink-2">{sub}</p>
      </div>
      <span className={cx("text-[13px] font-bold", on ? "text-ok" : "text-ink-3")}>{on ? "Taking bookings" : "Paused"}</span>
      <Switch on={on} onChange={onChange} label={title} />
    </div>
  );
}

function BookingRules() {
  const s = useApp();
  const t = s.teachers[ME_TEACHER];
  const set = (patch: Partial<Teacher>) => {
    dispatch({ type: "updateTeacher", teacherId: t.id, patch });
    toast("Booking rules saved");
  };
  return (
    <section>
      <SectionTitle>Booking rules</SectionTitle>
      <Card className="space-y-5">
        <div>
          <p className="text-[14px] font-bold">Notice for bookings and changes</p>
          <p className="mb-2.5 text-[13px] text-ink-3">Families can't book, move or make up a lesson closer than this.</p>
          <div className="flex flex-wrap gap-2">
            {[12, 24, 48].map((h) => (
              <Chip key={h} on={t.noticeHours === h} onClick={() => set({ noticeHours: h })}>
                {h} hours
              </Chip>
            ))}
          </div>
        </div>
        <div>
          <p className="text-[14px] font-bold">Lesson lengths you offer</p>
          <p className="mb-2.5 text-[13px] text-ink-3">At least one is needed.</p>
          <div className="flex flex-wrap gap-2">
            {[30, 45, 60].map((m) => {
              const on = t.lengths.includes(m);
              return (
                <Chip
                  key={m}
                  on={on}
                  disabled={on && t.lengths.length === 1}
                  onClick={() => set({ lengths: on ? t.lengths.filter((x) => x !== m) : [...t.lengths, m].sort((a, b) => a - b) })}
                >
                  {m} min
                </Chip>
              );
            })}
          </div>
        </div>
      </Card>
    </section>
  );
}

function TimeOff() {
  const s = useApp();
  const t = s.teachers[ME_TEACHER];
  const [date, setDate] = useState(addDays(TODAY, 4));
  const [reason, setReason] = useState("Teacher away");
  const [cancelLessons, setCancelLessons] = useState(true);
  const affected = s.lessons.filter((l) => l.teacherId === t.id && l.date === date && l.status === "booked");
  const valid = date >= TODAY && date <= LAST_DATE && !t.timeOff.some((o) => o.date === date);

  return (
    <section>
      <SectionTitle>Time off</SectionTitle>
      <Card>
        <div className="grid gap-3">
          <Field label="Day">
            <Input type="date" min={TODAY} max={LAST_DATE} value={date} onChange={(e) => setDate(e.target.value)} />
          </Field>
          <Field label="Reason">
            <Select value={reason} onChange={(e) => setReason(e.target.value)}>
              {["Teacher away", "Teacher unwell", "Exam supervising", "Public holiday", "Other"].map((r) => (
                <option key={r}>{r}</option>
              ))}
            </Select>
          </Field>
        </div>
        {date && affected.length > 0 && (
          <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl bg-warn-soft p-3 text-[14px] text-warn">
            <input type="checkbox" checked={cancelLessons} onChange={(e) => setCancelLessons(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[#800000]" />
            <span>
              <span className="font-bold">
                {affected.length} booked {affected.length === 1 ? "lesson" : "lessons"} on {weekday(date) ? fmtDayLong(date) : date}.
              </span>{" "}
              Cancel them and give each student a make-up. Families are told straight away.
            </span>
          </label>
        )}
        <Button
          full
          className="mt-4"
          disabled={!valid}
          onClick={() => {
            dispatch({ type: "addTimeOff", teacherId: t.id, date, reason, cancelLessons: cancelLessons && affected.length > 0 });
            toast(affected.length && cancelLessons ? `Time off added. ${affected.length} families told.` : "Time off added");
          }}
        >
          Add time off
        </Button>

        {t.timeOff.length > 0 && (
          <ul className="mt-5 divide-y divide-line">
            {t.timeOff.map((o) => (
              <li key={o.date} className="flex items-center justify-between gap-3 py-2.5">
                <span>
                  <span className="block text-[14.5px] font-bold">{fmtDayLong(o.date)}</span>
                  <span className="text-[13px] text-ink-3">{o.reason}</span>
                </span>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    dispatch({ type: "removeTimeOff", teacherId: t.id, date: o.date });
                    toast("Time off removed. Cancelled lessons stay cancelled.");
                  }}
                >
                  Remove
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Card>
      <p className="mt-2 text-[13px] text-ink-3">Studios: {Object.entries(t.studios).map(([k, v]) => `${LOCATIONS[k as keyof typeof LOCATIONS].name} ${v}`).join(", ")}.</p>
    </section>
  );
}
