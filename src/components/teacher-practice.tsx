"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { DISCIPLINE } from "@/lib/catalog";
import { isUpcoming, minutesLast7, sortLessons } from "@/lib/logic";
import { ME_TEACHER } from "@/lib/seed";
import { dispatch, toast, useApp } from "@/lib/store";
import { DOW, LAST_DATE, TODAY, addDays, fmtDay, fmtTime, relDay, weekday } from "@/lib/time";
import type { PracticeTask, Resource } from "@/lib/types";
import { IBack, ICheck, IEdit, INote, IPlus, ISearch, ITrash } from "./icons";
import { DueTag, ResourceList, TaskProgress, WeekDots } from "./practice";
import { myStudentIds } from "./teacher-bits";
import { Avatar, Button, Card, EmptyState, Field, Input, Modal, Select, Textarea, cx } from "./ui";

export function PracticeWorkspace({ studentId }: { studentId?: string }) {
  const s = useApp();
  const [q, setQ] = useState("");
  const ids = myStudentIds(s)
    .filter((id) => s.lessons.some((l) => l.studentId === id && l.teacherId === ME_TEACHER && l.status !== "cancelled"))
    .sort((a, b) => (s.students[a].first < s.students[b].first ? -1 : 1));
  const shown = ids.filter((id) => `${s.students[id].first} ${s.students[id].last}`.toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
      <div className={cx(studentId && "hidden lg:block")}>
        <div className="relative mb-3">
          <ISearch className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-3" />
          <Input placeholder="Search students" value={q} onChange={(e) => setQ(e.target.value)} className="pl-11" />
        </div>
        <Card pad={false} className="max-h-[70vh] divide-y divide-line overflow-y-auto">
          {shown.map((id) => {
            const st = s.students[id];
            const mins = minutesLast7(s, { studentId: id });
            const active = s.practice.filter((p) => p.studentId === id && p.teacherId === ME_TEACHER && p.status === "active").length;
            return (
              <Link key={id} href={`/teacher/practice/${id}`} className={cx("flex items-center gap-3 px-4 py-3 transition-colors", id === studentId ? "bg-brand-soft" : "hover:bg-black/[0.02]")}>
                <Avatar name={`${st.first} ${st.last}`} tone={st.first.length} size={36} />
                <span className="min-w-0 flex-1">
                  <span className={cx("block truncate text-[14.5px] font-bold", id === studentId && "text-brand-ink")}>
                    {st.first} {st.last}
                  </span>
                  <span className="text-[12.5px] text-ink-3">{active ? `${active} ${active === 1 ? "task" : "tasks"}` : "No tasks"}</span>
                </span>
                <span className={cx("text-[13px] tabular-nums", mins ? "font-bold text-ink" : "text-ink-3")}>{mins} min</span>
              </Link>
            );
          })}
          {shown.length === 0 && <p className="p-4 text-[14px] text-ink-3">No students found.</p>}
        </Card>
      </div>

      <div className="min-w-0">
        {studentId && s.students[studentId] ? (
          <StudentPractice studentId={studentId} />
        ) : (
          <div className="hidden lg:block">
            <EmptyState icon={<INote className="h-8 w-8" />} title="Pick a student" text="See what they've practised, set new tasks and leave feedback." />
          </div>
        )}
      </div>
    </div>
  );
}

function StudentPractice({ studentId }: { studentId: string }) {
  const s = useApp();
  const st = s.students[studentId];
  const [editing, setEditing] = useState<PracticeTask | "new" | null>(null);
  const tasks = s.practice.filter((p) => p.studentId === studentId && p.teacherId === ME_TEACHER);
  const active = tasks.filter((p) => p.status === "active");
  const done = tasks.filter((p) => p.status === "done");
  const lessons = s.lessons.filter((l) => l.studentId === studentId && l.teacherId === ME_TEACHER);
  const next = lessons.filter(isUpcoming).sort(sortLessons)[0];
  const disc = Array.from(new Set(lessons.map((l) => DISCIPLINE[l.discipline]?.name))).join(", ");
  const days = Array.from({ length: 7 }, (_, i) => addDays(TODAY, i - 6));
  const perDay = days.map((d) => s.logs.filter((g) => g.studentId === studentId && g.date === d && tasks.some((p) => p.id === g.taskId)).reduce((a, g) => a + g.minutes, 0));
  const max = Math.max(30, ...perDay);
  const total = perDay.reduce((a, b) => a + b, 0);

  return (
    <div className="space-y-5">
      <Link href="/teacher/practice" className="-ml-1 inline-flex items-center gap-1 text-[14px] font-bold text-ink-2 hover:text-brand-ink lg:hidden">
        <IBack className="h-4 w-4" /> All students
      </Link>
      <div className="flex flex-wrap items-center gap-4">
        <Avatar name={`${st.first} ${st.last}`} tone={st.first.length} size={56} />
        <div className="min-w-0 flex-1 basis-[220px]">
          <h1 className="font-display text-[30px] font-bold leading-tight">
            {st.first} {st.last}
          </h1>
          <p className="text-[14.5px] text-ink-2">
            {disc} · Age {st.age} · {st.level}
            {next ? ` · next lesson ${relDay(next.date) === fmtDay(next.date) ? fmtDay(next.date) : relDay(next.date).toLowerCase()}, ${fmtTime(next.start)}` : ""}
          </p>
        </div>
        <Button onClick={() => setEditing("new")}>
          <IPlus className="h-4 w-4" /> New task
        </Button>
      </div>

      <Card>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[13.5px] font-bold text-ink-2">Practice, last 7 days</p>
            <p className="mt-1 font-display text-[34px] font-bold leading-none">
              {total} <span className="text-[16px] text-ink-3">min</span>
            </p>
          </div>
          <div className="flex h-[92px] items-end gap-2.5">
            {perDay.map((m, i) => (
              <div key={days[i]} className="flex flex-col items-center gap-1">
                <span className="text-[11px] tabular-nums text-ink-3">{m || ""}</span>
                <span className={cx("w-7 rounded-md", m ? "bg-brand" : "bg-black/[0.06]")} style={{ height: `${Math.max(4, (m / max) * 56)}px` }} />
                <span className="text-[11px] text-ink-3">{DOW[weekday(days[i]) - 1][0]}</span>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {active.length === 0 ? (
        <EmptyState title={`No practice set for ${st.first}`} action={<Button onClick={() => setEditing("new")}>Set a task</Button>} />
      ) : (
        <div className="space-y-3">
          {active.map((p) => (
            <TaskCard key={p.id} task={p} onEdit={() => setEditing(p)} />
          ))}
        </div>
      )}

      {done.length > 0 && (
        <details className="rounded-2xl bg-card px-5 py-3 ring-1 ring-line">
          <summary className="cursor-pointer text-[14px] font-bold text-ink-2">Finished ({done.length})</summary>
          <ul className="mt-3 divide-y divide-line">
            {done.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-3 py-2.5">
                <span className="flex items-center gap-2 text-[14.5px] font-bold">
                  <ICheck className="h-4 w-4 text-ok" />
                  {p.title}
                </span>
                <Button size="sm" variant="ghost" onClick={() => dispatch({ type: "updateTask", id: p.id, patch: { status: "active" } })}>
                  Reopen
                </Button>
              </li>
            ))}
          </ul>
        </details>
      )}

      {editing && <TaskModal studentId={studentId} task={editing === "new" ? null : editing} onClose={() => setEditing(null)} />}
    </div>
  );
}

function TaskCard({ task, onEdit }: { task: PracticeTask; onEdit: () => void }) {
  const s = useApp();
  const [fb, setFb] = useState<string | null>(null);
  const feedback = fb ?? task.feedback ?? "";
  const logs = s.logs
    .filter((g) => g.taskId === task.id)
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 3);

  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-display text-[22px] font-bold leading-snug">{task.title}</p>
            <DueTag task={task} />
          </div>
          <p className="mt-1 text-[14.5px] leading-snug text-ink-2">{task.details}</p>
          <p className="mt-1.5 text-[13px] font-bold text-ink-3">
            {task.minutesPerDay} min a day · {task.daysPerWeek} days a week
          </p>
        </div>
        <div className="flex gap-1">
          <button onClick={onEdit} aria-label="Edit task" className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-2 hover:bg-black/[0.05]">
            <IEdit className="h-4.5 w-4.5" />
          </button>
          <button
            onClick={() => {
              dispatch({ type: "deleteTask", id: task.id });
              toast("Task deleted");
            }}
            aria-label="Delete task"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-2 hover:bg-black/[0.05] hover:text-brand-red"
          >
            <ITrash className="h-4.5 w-4.5" />
          </button>
        </div>
      </div>

      {task.resources.length > 0 && (
        <div className="mt-4">
          <ResourceList items={task.resources} />
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-end justify-between gap-3 rounded-xl bg-paper/70 p-3">
        <WeekDots task={task} />
        <TaskProgress task={task} />
      </div>

      {logs.length > 0 && (
        <ul className="mt-3 space-y-1 text-[13.5px] text-ink-2">
          {logs.map((g) => (
            <li key={g.id}>
              <span className="font-bold text-ink">{relDay(g.date)}</span> · {g.minutes} min{g.note ? ` · “${g.note}”` : ""}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 grid gap-2 sm:grid-cols-[1fr_auto]">
        <Input value={feedback} onChange={(e) => setFb(e.target.value)} placeholder={`Feedback for ${s.students[task.studentId].first}`} />
        <div className="flex gap-2">
          <Button
            variant="outline"
            disabled={feedback.trim() === (task.feedback ?? "")}
            onClick={() => {
              dispatch({ type: "updateTask", id: task.id, patch: { feedback: feedback.trim() } });
              setFb(null);
              toast("Feedback sent");
            }}
          >
            Send feedback
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              dispatch({ type: "updateTask", id: task.id, patch: { status: "done" } });
              toast("Marked as done");
            }}
          >
            <ICheck className="h-4 w-4" /> Done
          </Button>
        </div>
      </div>
    </Card>
  );
}

const KINDS: { value: Resource["kind"]; label: string }[] = [
  { value: "video", label: "Video" },
  { value: "sheet", label: "Sheet music" },
  { value: "audio", label: "Recording" },
  { value: "link", label: "Link" },
];

function TaskModal({ studentId, task, onClose }: { studentId: string; task: PracticeTask | null; onClose: () => void }) {
  const s = useApp();
  const st = s.students[studentId];
  const initial = useMemo(
    () => ({
      title: task?.title ?? "",
      details: task?.details ?? "",
      minutesPerDay: task?.minutesPerDay ?? 10,
      daysPerWeek: task?.daysPerWeek ?? 5,
      due: task?.due ?? "",
      resources: task?.resources ?? [],
    }),
    [task],
  );
  const [f, setF] = useState(initial);
  const ok = f.title.trim().length > 0;

  const save = () => {
    const resources = f.resources.filter((r) => r.label.trim());
    if (task) {
      dispatch({ type: "updateTask", id: task.id, patch: { ...f, due: f.due || undefined, resources } });
      toast("Task updated");
    } else {
      dispatch({ type: "addTask", task: { teacherId: ME_TEACHER, studentId, ...f, title: f.title.trim(), due: f.due || undefined, resources } });
      toast(`Task sent to ${st.first}'s family`);
    }
    onClose();
  };

  return (
    <Modal
      open
      onClose={onClose}
      wide
      title={task ? "Edit task" : `New task for ${st.first}`}
      sub={task ? undefined : `${st.first}'s family will see it in their practice corner straight away.`}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button disabled={!ok} onClick={save}>
            {task ? "Save task" : "Send task"}
          </Button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Title" className="sm:col-span-2">
          <Input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="For example: G major scale, hands together" autoFocus />
        </Field>
        <Field label="What to do" className="sm:col-span-2">
          <Textarea value={f.details} onChange={(e) => setF({ ...f, details: e.target.value })} placeholder="Steps, tempo, what to listen for." />
        </Field>
        <Field label="Minutes a day">
          <Select value={f.minutesPerDay} onChange={(e) => setF({ ...f, minutesPerDay: Number(e.target.value) })}>
            {[5, 10, 15, 20, 25, 30, 45].map((m) => (
              <option key={m} value={m}>
                {m} min
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Days a week">
          <Select value={f.daysPerWeek} onChange={(e) => setF({ ...f, daysPerWeek: Number(e.target.value) })}>
            {[3, 4, 5, 6, 7].map((d) => (
              <option key={d} value={d}>
                {d} days
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Due (optional)" className="sm:col-span-2">
          <Input type="date" min={TODAY} max={LAST_DATE} value={f.due} onChange={(e) => setF({ ...f, due: e.target.value })} />
        </Field>
      </div>

      <p className="mb-2 mt-5 text-[13.5px] font-bold text-ink-2">Resources</p>
      <div className="space-y-2">
        {f.resources.map((r, i) => (
          <div key={r.id} className="flex gap-2">
            <Select
              aria-label="Type"
              value={r.kind}
              onChange={(e) => setF({ ...f, resources: f.resources.map((x, j) => (j === i ? { ...x, kind: e.target.value as Resource["kind"] } : x)) })}
              className="w-[150px] shrink-0"
            >
              {KINDS.map((k) => (
                <option key={k.value} value={k.value}>
                  {k.label}
                </option>
              ))}
            </Select>
            <Input
              aria-label="Name"
              value={r.label}
              placeholder="For example: Scale demo, slow"
              onChange={(e) => setF({ ...f, resources: f.resources.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) })}
            />
            <button
              onClick={() => setF({ ...f, resources: f.resources.filter((_, j) => j !== i) })}
              aria-label="Remove resource"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-ink-2 hover:bg-black/[0.05]"
            >
              <ITrash className="h-5 w-5" />
            </button>
          </div>
        ))}
        <button
          onClick={() => setF({ ...f, resources: [...f.resources, { id: `r-${f.resources.length}-${f.title.length}-${Math.round(Math.random() * 1e6)}`, label: "", kind: "video" }] })}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2 text-[14px] font-bold text-brand-ink hover:bg-brand-soft"
        >
          <IPlus className="h-4 w-4" /> Add video, sheet music or recording
        </button>
      </div>
    </Modal>
  );
}
