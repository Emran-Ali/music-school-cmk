"use client";

import Link from "next/link";
import { BookMakeUpButton, FamilyLessonActions, familyStudents } from "@/components/family";
import { IArrow, INote } from "@/components/icons";
import { LessonRow } from "@/components/lesson-row";
import { Avatar, ButtonLink, Card, EmptyState, PageHeader, PlaceTag, SectionTitle, Tag } from "@/components/ui";
import { DISCIPLINE, teacherShort } from "@/lib/catalog";
import { isUpcoming, minutesLast7, sortLessons, studioFor } from "@/lib/logic";
import { PARENT_FAMILY } from "@/lib/seed";
import { useApp } from "@/lib/store";
import { TODAY, addDays, fmtDay, fmtDayLong, fmtTime, fmtTimeRange, hoursUntil, mondayOf, termWeek } from "@/lib/time";

function until(date: string, start: number) {
  const h = hoursUntil(date, start);
  if (h < 1) return "Starting soon";
  if (h < 24) return `In ${Math.round(h)} hours`;
  const d = Math.round(h / 24);
  return d === 1 ? "Tomorrow" : `In ${d} days`;
}

export default function ParentHome() {
  const s = useApp();
  const fam = s.families[PARENT_FAMILY];
  const kids = familyStudents(s);
  const ids = kids.map((k) => k.id);
  const upcoming = s.lessons.filter((l) => ids.includes(l.studentId) && isUpcoming(l)).sort(sortLessons);
  const owed = s.makeups.filter((m) => ids.includes(m.studentId) && m.status === "owed");
  const weekStart = mondayOf(TODAY);
  const weekEnd = addDays(weekStart, 6);
  const thisWeek = s.lessons.filter((l) => ids.includes(l.studentId) && l.date >= weekStart && l.date <= weekEnd).sort(sortLessons);

  return (
    <>
      <PageHeader
        title={`Hi ${fam.parent.split(" ")[0]}`}
        sub={`${fmtDayLong(TODAY)} · Term 4, Week ${termWeek(TODAY)}`}
        actions={<ButtonLink href="/teachers">Book a lesson</ButtonLink>}
      />

      {owed.length > 0 && (
        <div className="mb-6 space-y-2">
          {owed.map((m) => {
            const from = s.lessons.find((l) => l.id === m.fromLessonId);
            return (
              <div key={m.id} className="rise flex flex-col gap-3 rounded-2xl bg-brand-soft p-4 sm:flex-row sm:items-center sm:p-5">
                <div className="flex-1">
                  <p className="font-bold text-brand-ink">
                    {s.students[m.studentId].first} has a make-up lesson to book
                  </p>
                  <p className="mt-0.5 text-[14.5px] text-ink-2">
                    Missed {from ? fmtDay(from.date) : ""} ({m.reason.toLowerCase()}). {m.duration} min with {teacherShort(s.teachers[m.teacherId])}, no charge.
                  </p>
                </div>
                <BookMakeUpButton makeup={m} />
              </div>
            );
          })}
        </div>
      )}

      <SectionTitle>Next lessons</SectionTitle>
      <div className="grid gap-4 md:grid-cols-2">
        {kids.map((k) => {
          const next = upcoming.find((l) => l.studentId === k.id);
          if (!next) {
            return (
              <Card key={k.id}>
                <div className="flex items-center gap-3">
                  <Avatar name={`${k.first} ${k.last}`} tone={2} />
                  <div>
                    <p className="font-bold">{k.first}</p>
                    <p className="text-[14px] text-ink-2">No lessons booked</p>
                  </div>
                </div>
                <ButtonLink href="/teachers" variant="secondary" className="mt-4" full>
                  Find a teacher
                </ButtonLink>
              </Card>
            );
          }
          const t = s.teachers[next.teacherId];
          return (
            <Card key={k.id} className="flex flex-col">
              <div className="flex items-start gap-3">
                <Avatar name={`${k.first} ${k.last}`} tone={k.id === "mia" ? 2 : 1} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[15px] font-bold">
                      {k.first} · {DISCIPLINE[next.discipline]?.name}
                    </p>
                    <Tag tone={next.kind === "make-up" ? "brand" : "muted"}>{next.kind === "make-up" ? "Make-up" : until(next.date, next.start)}</Tag>
                  </div>
                  <Link href={`/parent/lessons/${next.id}`} className="mt-1 block font-display text-[26px] font-bold leading-snug hover:text-brand-ink">
                    {fmtDay(next.date)}, {fmtTime(next.start)}
                  </Link>
                  <p className="text-[14.5px] text-ink-2">
                    with {teacherShort(t)} · {fmtTimeRange(next.start, next.duration)}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <PlaceTag place={next.place} />
                    <span className="text-[13px] text-ink-3">{studioFor(t, next.place)}</span>
                  </div>
                </div>
              </div>
              <div className="mt-5 border-t border-line pt-4">
                <FamilyLessonActions lesson={next} full />
              </div>
            </Card>
          );
        })}
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <section>
          <SectionTitle
            action={
              <Link href="/parent/lessons" className="inline-flex items-center gap-1 text-[14px] font-bold text-brand-ink hover:underline">
                All lessons <IArrow className="h-4 w-4" />
              </Link>
            }
          >
            This week
          </SectionTitle>
          {thisWeek.length === 0 ? (
            <EmptyState title="No lessons this week" />
          ) : (
            <div className="space-y-2">
              {thisWeek.map((l) => (
                <LessonRow key={l.id} lesson={l} view="family" href={`/parent/lessons/${l.id}`} />
              ))}
            </div>
          )}
        </section>

        <section>
          <SectionTitle
            action={
              <Link href="/parent/practice" className="inline-flex items-center gap-1 text-[14px] font-bold text-brand-ink hover:underline">
                Practice corner <IArrow className="h-4 w-4" />
              </Link>
            }
          >
            Practice, last 7 days
          </SectionTitle>
          <div className="space-y-2">
            {kids.map((k) => {
              const tasks = s.practice.filter((p) => p.studentId === k.id && p.status === "active");
              const goal = tasks.reduce((a, p) => a + p.minutesPerDay * p.daysPerWeek, 0);
              const done = minutesLast7(s, { studentId: k.id });
              const pct = goal ? Math.min(100, Math.round((done / goal) * 100)) : 0;
              return (
                <Link key={k.id} href="/parent/practice" className="block rounded-2xl bg-card p-4 ring-1 ring-line hover:ring-line-strong">
                  <div className="flex items-center justify-between">
                    <p className="font-bold">{k.first}</p>
                    <p className="text-[14px] text-ink-2">
                      <span className="font-bold text-ink">{done}</span> of {goal} min
                    </p>
                  </div>
                  <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-black/[0.06]">
                    <div className="h-full rounded-full bg-brand" style={{ width: `${pct}%` }} />
                  </div>
                  <p className="mt-2 flex items-center gap-1.5 text-[13px] text-ink-3">
                    <INote className="h-4 w-4" />
                    {tasks.length} {tasks.length === 1 ? "task" : "tasks"} from {Array.from(new Set(tasks.map((p) => teacherShort(s.teachers[p.teacherId])))).join(" and ") || "no teacher yet"}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </>
  );
}
