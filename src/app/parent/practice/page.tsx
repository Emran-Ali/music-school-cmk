"use client";

import { useState } from "react";
import { familyStudents } from "@/components/family";
import { ICheck, INote } from "@/components/icons";
import { DueTag, FeedbackNote, LogPracticeModal, ResourceList, TaskProgress, WeekDots } from "@/components/practice";
import { Avatar, Button, ButtonLink, Card, EmptyState, PageHeader, Segmented } from "@/components/ui";
import { DISCIPLINE, teacherName } from "@/lib/catalog";
import { isUpcoming, sortLessons } from "@/lib/logic";
import { useApp } from "@/lib/store";
import { fmtDay, fmtTime, relDay } from "@/lib/time";
import type { PracticeTask } from "@/lib/types";

export default function ParentPractice() {
  const s = useApp();
  const kids = familyStudents(s);
  const [kid, setKid] = useState(kids[0]?.id);
  const st = s.students[kid];

  // Only teachers this student has booked lessons with
  const lessons = s.lessons.filter((l) => l.studentId === kid && l.status !== "cancelled");
  const teacherIds = Array.from(new Set(lessons.map((l) => l.teacherId)));

  return (
    <>
      <PageHeader title="Practice corner" sub="Tasks and recordings from your teachers. Log practice so they can see how it's going." />

      <Segmented value={kid} onChange={setKid} options={kids.map((k) => ({ value: k.id, label: k.first }))} />

      <div className="mt-6 space-y-8">
        {teacherIds.length === 0 && (
          <EmptyState
            icon={<INote className="h-8 w-8" />}
            title={`${st?.first} hasn't booked any lessons yet`}
            text="Practice tasks appear here once a teacher has lessons with them."
            action={<ButtonLink href="/parent/teachers">Find a teacher</ButtonLink>}
          />
        )}
        {teacherIds.map((tid) => {
          const t = s.teachers[tid];
          const tasks = s.practice.filter((p) => p.teacherId === tid && p.studentId === kid);
          const active = tasks.filter((p) => p.status === "active");
          const done = tasks.filter((p) => p.status === "done");
          const next = lessons.filter((l) => l.teacherId === tid && isUpcoming(l)).sort(sortLessons)[0];
          const disc = Array.from(new Set(lessons.filter((l) => l.teacherId === tid).map((l) => DISCIPLINE[l.discipline]?.name))).join(", ");
          return (
            <section key={tid}>
              <div className="mb-3 flex flex-wrap items-center gap-3">
                <Avatar name={teacherName(t)} tone={t.tone} size={40} />
                <div className="min-w-0 flex-1">
                  <p className="font-display text-[18px] font-bold leading-tight">{teacherName(t)}</p>
                  <p className="text-[13.5px] text-ink-2">
                    {disc}
                    {next ? ` · next lesson ${relDay(next.date) === fmtDay(next.date) ? fmtDay(next.date) : relDay(next.date)}, ${fmtTime(next.start)}` : ""}
                  </p>
                </div>
              </div>
              {active.length === 0 && <p className="rounded-2xl bg-black/[0.025] px-5 py-6 text-[14.5px] text-ink-2">No practice set right now.</p>}
              <div className="grid gap-3 lg:grid-cols-2">
                {active.map((p) => (
                  <TaskCard key={p.id} task={p} />
                ))}
              </div>
              {done.length > 0 && (
                <details className="mt-3 rounded-2xl bg-card px-5 py-3 ring-1 ring-line">
                  <summary className="cursor-pointer text-[14px] font-bold text-ink-2">Finished ({done.length})</summary>
                  <ul className="mt-3 space-y-3 pb-1">
                    {done.map((p) => (
                      <li key={p.id}>
                        <p className="flex items-center gap-2 text-[14.5px] font-bold">
                          <ICheck className="h-4 w-4 text-ok" />
                          {p.title}
                        </p>
                        {p.feedback && <p className="ml-6 mt-0.5 text-[14px] text-ink-2">{p.feedback}</p>}
                      </li>
                    ))}
                  </ul>
                </details>
              )}
            </section>
          );
        })}
      </div>
    </>
  );
}

function TaskCard({ task }: { task: PracticeTask }) {
  const s = useApp();
  const [log, setLog] = useState(false);
  const recent = s.logs
    .filter((g) => g.taskId === task.id)
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 2);
  return (
    <Card className="flex flex-col">
      <div className="flex items-start justify-between gap-3">
        <p className="font-display text-[17px] font-bold leading-snug">{task.title}</p>
        <DueTag task={task} />
      </div>
      <p className="mt-1.5 text-[14.5px] leading-snug text-ink-2">{task.details}</p>
      <p className="mt-2 text-[13px] font-bold text-ink-3">
        {task.minutesPerDay} min a day · {task.daysPerWeek} days a week
      </p>
      <div className="mt-4">
        <ResourceList items={task.resources} />
      </div>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-3 rounded-xl bg-paper/70 p-3">
        <WeekDots task={task} />
        <TaskProgress task={task} />
      </div>
      {recent.some((g) => g.note) && (
        <ul className="mt-3 space-y-1 text-[13.5px] text-ink-2">
          {recent
            .filter((g) => g.note)
            .map((g) => (
              <li key={g.id}>
                <span className="font-bold text-ink">{relDay(g.date)}:</span> “{g.note}”
              </li>
            ))}
        </ul>
      )}
      <div className="mt-3">
        <FeedbackNote task={task} />
      </div>
      <div className="mt-auto pt-4">
        <Button variant="secondary" full onClick={() => setLog(true)}>
          Log practice
        </Button>
      </div>
      <LogPracticeModal task={task} open={log} onClose={() => setLog(false)} />
    </Card>
  );
}
