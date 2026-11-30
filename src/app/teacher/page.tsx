"use client";

import Link from "next/link";
import { IArrow, IBell } from "@/components/icons";
import { LessonRow } from "@/components/lesson-row";
import { AttendanceButtons, OfferMakeUpButton, makeupLabel, myLessons } from "@/components/teacher-bits";
import { Avatar, Card, EmptyState, PageHeader, SectionTitle, Stat } from "@/components/ui";
import { DISCIPLINE } from "@/lib/catalog";
import { isUpcoming, minutesLast7, sortLessons } from "@/lib/logic";
import { ME_TEACHER } from "@/lib/seed";
import { useApp } from "@/lib/store";
import { NOW_MIN, TODAY, addDays, fmtDay, fmtStamp, fmtTime, isPast, mondayOf } from "@/lib/time";

export default function TeacherDashboard() {
  const s = useApp();
  const t = s.teachers[ME_TEACHER];
  const mine = myLessons(s);
  const today = mine.filter((l) => l.date === TODAY && l.status !== "cancelled").sort(sortLessons);
  const weekStart = mondayOf(TODAY);
  const weekEnd = addDays(weekStart, 6);
  const week = mine.filter((l) => l.date >= weekStart && l.date <= weekEnd && (l.status === "booked" || l.status === "completed"));
  const weekHours = week.reduce((a, l) => a + l.duration, 0) / 60;
  const students = new Set(mine.filter(isUpcoming).map((l) => l.studentId));
  const owed = s.makeups.filter((m) => m.teacherId === ME_TEACHER && m.status === "owed");
  const unmarked = mine.filter((l) => l.status === "booked" && isPast(l.date, l.start + l.duration)).sort(sortLessons);
  const notices = s.notices.filter((n) => n.to === `t:${ME_TEACHER}`).slice(0, 6);
  const nextUp = mine.filter(isUpcoming).sort(sortLessons)[0];

  const practisers = Array.from(students)
    .map((sid) => ({ sid, mins: minutesLast7(s, { studentId: sid }) }))
    .filter((x) => x.mins > 0)
    .sort((a, b) => b.mins - a.mins)
    .slice(0, 5);

  const hour = Math.floor(NOW_MIN / 60);
  const greet = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <>
      <PageHeader title={`${greet}, ${t.first}`} sub={nextUp ? `Next lesson: ${nextUp.date === TODAY ? "today" : fmtDay(nextUp.date)} at ${fmtTime(nextUp.start)} with ${s.students[nextUp.studentId].first}.` : "No upcoming lessons."} />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Today" value={today.length} sub={today[0] ? `First at ${fmtTime(today[0].start)}` : "No lessons"} href="/teacher/bookings" />
        <Stat label="This week" value={week.length} sub={`${weekHours.toFixed(1).replace(".0", "")} hours of lessons`} href="/teacher/bookings" />
        <Stat label="Students" value={students.size} sub="With upcoming lessons" href="/teacher/practice" />
        <Stat label="Make-ups owed" value={owed.length} sub={owed.length ? "Waiting for a time" : "All caught up"} />
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.35fr_1fr]">
        <div className="space-y-8">
          <section>
            <SectionTitle
              action={
                <Link href="/teacher/bookings" className="inline-flex items-center gap-1 text-[14px] font-bold text-brand-ink hover:underline">
                  All bookings <IArrow className="h-4 w-4" />
                </Link>
              }
            >
              Today, {fmtDay(TODAY)}
            </SectionTitle>
            {today.length === 0 ? (
              <EmptyState title="No lessons today" />
            ) : (
              <div className="space-y-2">
                {today.map((l) => (
                  <LessonRow key={l.id} lesson={l} view="teacher" showDate={false} href={`/teacher/bookings/${l.id}`} />
                ))}
              </div>
            )}
          </section>

          {(unmarked.length > 0 || owed.length > 0) && (
            <section>
              <SectionTitle>Needs your attention</SectionTitle>
              <div className="space-y-2">
                {unmarked.map((l) => (
                  <div key={l.id} className="flex flex-col gap-3 rounded-2xl bg-card p-4 ring-1 ring-line sm:flex-row sm:items-center">
                    <Link href={`/teacher/bookings/${l.id}`} className="min-w-0 flex-1">
                      <p className="font-bold">
                        Mark attendance: {s.students[l.studentId].first} {s.students[l.studentId].last}
                      </p>
                      <p className="text-[13.5px] text-ink-2">
                        {fmtDay(l.date)}, {fmtTime(l.start)} · {DISCIPLINE[l.discipline]?.name}
                      </p>
                    </Link>
                    <AttendanceButtons lesson={l} />
                  </div>
                ))}
                {owed.map((m) => (
                  <div key={m.id} className="flex flex-col gap-3 rounded-2xl bg-card p-4 ring-1 ring-line sm:flex-row sm:items-center">
                    <div className="min-w-0 flex-1">
                      <p className="font-bold">
                        Make-up owed: {s.students[m.studentId].first} {s.students[m.studentId].last}
                      </p>
                      <p className="text-[13.5px] text-ink-2">{makeupLabel(s, m)}</p>
                    </div>
                    <OfferMakeUpButton makeup={m} />
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        <div className="space-y-8">
          <section>
            <SectionTitle>Recent updates</SectionTitle>
            <Card pad={false} className="divide-y divide-line">
              {notices.length === 0 && <p className="p-5 text-[14px] text-ink-3">Nothing new.</p>}
              {notices.map((n) => {
                const body = (
                  <>
                    <IBell className="mt-0.5 h-4 w-4 text-ink-3" />
                    <span className="min-w-0">
                      <span className="block text-[14px] leading-snug">{n.text}</span>
                      <span className="text-[12.5px] text-ink-3">{fmtStamp(n)}</span>
                    </span>
                  </>
                );
                return n.href ? (
                  <Link key={n.id} href={n.href} className="flex gap-3 p-4 hover:bg-black/[0.02]">
                    {body}
                  </Link>
                ) : (
                  <div key={n.id} className="flex gap-3 p-4">
                    {body}
                  </div>
                );
              })}
            </Card>
          </section>

          <section>
            <SectionTitle
              action={
                <Link href="/teacher/practice" className="inline-flex items-center gap-1 text-[14px] font-bold text-brand-ink hover:underline">
                  Practice corner <IArrow className="h-4 w-4" />
                </Link>
              }
            >
              Practice, last 7 days
            </SectionTitle>
            <Card pad={false} className="divide-y divide-line">
              {practisers.length === 0 && <p className="p-5 text-[14px] text-ink-3">No practice logged yet.</p>}
              {practisers.map(({ sid, mins }) => {
                const st = s.students[sid];
                return (
                  <Link key={sid} href={`/teacher/practice/${sid}`} className="flex items-center gap-3 p-4 hover:bg-black/[0.02]">
                    <Avatar name={`${st.first} ${st.last}`} tone={st.first.length} size={36} />
                    <span className="min-w-0 flex-1 truncate font-bold">
                      {st.first} {st.last}
                    </span>
                    <span className="text-[14px] text-ink-2">
                      <span className="font-bold text-ink">{mins}</span> min
                    </span>
                  </Link>
                );
              })}
            </Card>
          </section>
        </div>
      </div>
    </>
  );
}
