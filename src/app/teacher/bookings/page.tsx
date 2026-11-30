"use client";

import Link from "next/link";
import { useState } from "react";
import { IBack, IGrid, IList, INext, ISearch } from "@/components/icons";
import { LessonRow } from "@/components/lesson-row";
import { myLessons } from "@/components/teacher-bits";
import { Chip, EmptyState, Input, PLACE_STYLE, PageHeader, Segmented, cx } from "@/components/ui";
import { placeName } from "@/lib/catalog";
import { isUpcoming, sortLessons, studentShortName, teacherPlaces } from "@/lib/logic";
import { ME_TEACHER } from "@/lib/seed";
import { useApp } from "@/lib/store";
import { DOW, FIRST_DATE, LAST_DATE, TODAY, addDays, fmtDateShort, fmtDay, fmtTime, mondayOf, relDay, termWeek } from "@/lib/time";
import type { Lesson, Place } from "@/lib/types";

type Tab = "upcoming" | "past" | "cancelled";

export default function TeacherBookings() {
  const s = useApp();
  const [view, setView] = useState<"list" | "week">("list");
  const [tab, setTab] = useState<Tab>("upcoming");
  const [place, setPlace] = useState<Place | "all">("all");
  const [q, setQ] = useState("");
  const [week, setWeek] = useState(mondayOf(TODAY));

  const places = teacherPlaces(s, ME_TEACHER);
  const mine = myLessons(s).filter((l) => {
    if (place !== "all" && l.place !== place) return false;
    if (q.trim()) {
      const st = s.students[l.studentId];
      if (!`${st.first} ${st.last}`.toLowerCase().includes(q.trim().toLowerCase())) return false;
    }
    return true;
  });

  return (
    <>
      <PageHeader
        title="Bookings"
        sub="Every lesson, make-up and cancellation, across all your locations."
        actions={
          <Segmented
            value={view}
            onChange={setView}
            options={[
              { value: "list", label: <><IList className="h-4 w-4" /> List</> },
              { value: "week", label: <><IGrid className="h-4 w-4" /> Week</> },
            ]}
          />
        }
      />

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {view === "list" && (
            <Segmented
              value={tab}
              onChange={setTab}
              options={[
                { value: "upcoming", label: "Upcoming" },
                { value: "past", label: "Past" },
                { value: "cancelled", label: "Cancelled" },
              ]}
            />
          )}
          <div className="no-scrollbar flex gap-2 overflow-x-auto">
            <Chip on={place === "all"} onClick={() => setPlace("all")}>
              All places
            </Chip>
            {places.map((p) => (
              <Chip key={p} on={place === p} onClick={() => setPlace(place === p ? "all" : p)}>
                {placeName(p)}
              </Chip>
            ))}
          </div>
        </div>
        <div className="relative w-full lg:w-64">
          <ISearch className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-3" />
          <Input placeholder="Search students" value={q} onChange={(e) => setQ(e.target.value)} className="pl-11" />
        </div>
      </div>

      {view === "list" ? <ListView lessons={mine} tab={tab} /> : <WeekView lessons={mine} week={week} setWeek={setWeek} />}
    </>
  );
}

function ListView({ lessons, tab }: { lessons: Lesson[]; tab: Tab }) {
  const list = lessons
    .filter((l) => (tab === "upcoming" ? isUpcoming(l) : tab === "cancelled" ? l.status === "cancelled" : l.status !== "cancelled" && !isUpcoming(l)))
    .sort(sortLessons);
  if (tab !== "upcoming") list.reverse();
  const days = new Map<string, Lesson[]>();
  list.forEach((l) => days.set(l.date, [...(days.get(l.date) ?? []), l]));

  if (!list.length) return <div className="mt-6"><EmptyState title="Nothing here" text="Try another filter." /></div>;
  return (
    <div className="mt-6 space-y-7">
      {Array.from(days.entries()).map(([d, items]) => (
        <section key={d}>
          <h2 className="mb-2 flex items-baseline gap-2 text-[14px] font-bold text-ink-2">
            {relDay(d) !== fmtDay(d) ? `${relDay(d)} · ` : ""}
            {fmtDay(d)}
            <span className="font-normal text-ink-3">· {items.length} {items.length === 1 ? "lesson" : "lessons"}</span>
          </h2>
          <div className="space-y-2">
            {items.map((l) => (
              <LessonRow key={l.id} lesson={l} view="teacher" showDate={false} href={`/teacher/bookings/${l.id}`} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function WeekView({ lessons, week, setWeek }: { lessons: Lesson[]; week: string; setWeek: (w: string) => void }) {
  const s = useApp();
  const days = Array.from({ length: 7 }, (_, i) => addDays(week, i));
  const inWeek = lessons.filter((l) => l.date >= week && l.date <= days[6]);
  const showSunday = inWeek.some((l) => l.date === days[6]);
  const cols = showSunday ? days : days.slice(0, 6);
  const canPrev = week > mondayOf(FIRST_DATE);
  const canNext = addDays(week, 7) <= LAST_DATE;

  return (
    <div className="mt-6">
      <div className="mb-3 flex items-center gap-2">
        <button disabled={!canPrev} onClick={() => setWeek(addDays(week, -7))} aria-label="Previous week" className="flex h-9 w-9 items-center justify-center rounded-lg bg-card ring-1 ring-line disabled:opacity-40">
          <IBack className="h-4 w-4" />
        </button>
        <button disabled={!canNext} onClick={() => setWeek(addDays(week, 7))} aria-label="Next week" className="flex h-9 w-9 items-center justify-center rounded-lg bg-card ring-1 ring-line disabled:opacity-40">
          <INext className="h-4 w-4" />
        </button>
        <p className="ml-2 font-bold">
          Week {termWeek(week)} · {fmtDateShort(week)} to {fmtDateShort(days[6])}
        </p>
        {week !== mondayOf(TODAY) && (
          <button onClick={() => setWeek(mondayOf(TODAY))} className="ml-auto text-[14px] font-bold text-brand-ink hover:underline">
            This week
          </button>
        )}
      </div>
      <div className="no-scrollbar overflow-x-auto rounded-2xl bg-card ring-1 ring-line">
        <div className="grid min-w-[880px]" style={{ gridTemplateColumns: `repeat(${cols.length}, minmax(0, 1fr))` }}>
          {cols.map((d, i) => {
            const items = inWeek.filter((l) => l.date === d).sort(sortLessons);
            return (
              <div key={d} className={cx("min-h-[420px]", i > 0 && "border-l border-line", d === TODAY && "bg-brand-soft/40")}>
                <div className="px-3 py-3">
                  <p className={cx("text-[13px] font-bold", d === TODAY ? "text-brand-ink" : "text-ink-3")}>{DOW[i]}</p>
                  <p className="font-display text-[22px] font-bold">{fmtDateShort(d)}</p>
                </div>
                <div className="space-y-1.5 px-2 pb-3">
                  {items.length === 0 && <p className="px-1 text-[12.5px] text-ink-3">No lessons</p>}
                  {items.map((l) => {
                    const st = PLACE_STYLE[l.place];
                    const cancelled = l.status === "cancelled";
                    return (
                      <Link
                        key={l.id}
                        href={`/teacher/bookings/${l.id}`}
                        className={cx("block rounded-lg px-2 py-1.5 text-[12.5px] leading-tight transition-opacity hover:opacity-80", cancelled ? "bg-black/[0.03] text-ink-3" : l.kind === "make-up" ? "bg-brand text-on-brand" : `${st.soft} text-ink`)}
                      >
                        <span className={cx("block font-bold tabular-nums", cancelled && "line-through")}>{fmtTime(l.start)}</span>
                        <span className={cx("block truncate", cancelled && "line-through")}>{studentShortName(s.students[l.studentId])}</span>
                        <span className={cx("block truncate text-[11px]", l.kind === "make-up" && !cancelled ? "text-on-brand/70" : "text-ink-3")}>
                          {l.kind === "make-up" ? "Make-up · " : ""}
                          {placeName(l.place)}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <p className="mt-3 text-[13px] text-ink-3">Colours match each place: Pretoria, Johannesburg, In-home and Online. Make-ups are shown in amber.</p>
    </div>
  );
}
