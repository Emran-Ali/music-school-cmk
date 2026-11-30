"use client";

import { useState } from "react";
import { teacherName, teacherShort } from "@/lib/catalog";
import { daysPractisedLast7, minutesLast7 } from "@/lib/logic";
import { dispatch, toast, useApp } from "@/lib/store";
import { DOW, TODAY, addDays, fmtDateShort, fmtDay, relDay, weekday } from "@/lib/time";
import type { PracticeTask, Resource } from "@/lib/types";
import { IFile, IHeadphones, ILink, IMinus, IPlay, IPlus } from "./icons";
import { Avatar, Button, Chip, Field, Modal, Tag, Textarea, cx } from "./ui";

const RES_ICON = { video: IPlay, sheet: IFile, audio: IHeadphones, link: ILink };

export function ResourceList({ items }: { items: Resource[] }) {
  if (!items.length) return null;
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((r) => {
        const Icon = RES_ICON[r.kind];
        return (
          <button
            key={r.id}
            onClick={() => toast(`Opening "${r.label}" (demo file)`)}
            className="inline-flex h-9 items-center gap-2 rounded-xl bg-paper px-3 text-[13.5px] font-bold text-ink hover:bg-brand-soft hover:text-brand-ink"
          >
            <Icon className="h-4 w-4" />
            {r.label}
          </button>
        );
      })}
    </div>
  );
}

/** Seven dots for the last seven days, filled when practice was logged. */
export function WeekDots({ task }: { task: PracticeTask }) {
  const s = useApp();
  const days = Array.from({ length: 7 }, (_, i) => addDays(TODAY, i - 6));
  return (
    <div className="flex items-center gap-1.5">
      {days.map((d) => {
        const mins = s.logs.filter((g) => g.taskId === task.id && g.date === d).reduce((a, g) => a + g.minutes, 0);
        return (
          <span key={d} className="flex flex-col items-center gap-1" title={`${fmtDay(d)}: ${mins} min`}>
            <span className={cx("flex h-7 w-7 items-center justify-center rounded-full text-[10.5px] font-bold", mins ? "bg-brand text-on-brand" : "bg-black/[0.05] text-ink-3")}>
              {mins || ""}
            </span>
            <span className="text-[10.5px] text-ink-3">{DOW[weekday(d) - 1][0]}</span>
          </span>
        );
      })}
    </div>
  );
}

export function TaskProgress({ task }: { task: PracticeTask }) {
  const s = useApp();
  const mins = minutesLast7(s, { taskId: task.id });
  const days = daysPractisedLast7(s, task.id);
  return (
    <p className="text-[13.5px] text-ink-2">
      <span className="font-bold text-ink">{days}</span> of {task.daysPerWeek} days · <span className="font-bold text-ink">{mins}</span> min in the last 7 days
    </p>
  );
}

export function FeedbackNote({ task }: { task: PracticeTask }) {
  const s = useApp();
  if (!task.feedback) return null;
  const t = s.teachers[task.teacherId];
  return (
    <div className="flex gap-2.5 rounded-xl bg-paper p-3">
      <Avatar name={teacherName(t)} tone={t.tone} size={28} />
      <p className="text-[14px] leading-snug">
        <span className="font-bold">{teacherShort(t)}: </span>
        {task.feedback}
      </p>
    </div>
  );
}

export function LogPracticeModal({ task, open, onClose }: { task: PracticeTask; open: boolean; onClose: () => void }) {
  const [date, setDate] = useState(TODAY);
  const [minutes, setMinutes] = useState(task.minutesPerDay);
  const [note, setNote] = useState("");
  const days = Array.from({ length: 7 }, (_, i) => addDays(TODAY, i - 6)).reverse();

  const save = () => {
    dispatch({ type: "logPractice", taskId: task.id, minutes, note, date });
    toast(`${minutes} minutes logged`);
    setNote("");
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Log practice"
      sub={task.title}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save} disabled={minutes <= 0}>
            Save {minutes} min
          </Button>
        </>
      }
    >
      <p className="mb-2 text-[13.5px] font-bold text-ink-2">Day</p>
      <div className="no-scrollbar -mx-1 mb-5 flex gap-2 overflow-x-auto px-1">
        {days.map((d) => (
          <Chip key={d} on={date === d} onClick={() => setDate(d)}>
            {d === TODAY ? "Today" : relDay(d) === "Yesterday" ? "Yesterday" : `${DOW[weekday(d) - 1]} ${fmtDateShort(d)}`}
          </Chip>
        ))}
      </div>
      <p className="mb-2 text-[13.5px] font-bold text-ink-2">Minutes</p>
      <div className="mb-5 flex items-center gap-3">
        <button aria-label="Less" onClick={() => setMinutes(Math.max(5, minutes - 5))} className="flex h-11 w-11 items-center justify-center rounded-xl bg-card ring-1 ring-line-strong">
          <IMinus className="h-5 w-5" />
        </button>
        <span className="w-20 text-center font-display text-[32px] font-bold tabular-nums">{minutes}</span>
        <button aria-label="More" onClick={() => setMinutes(Math.min(120, minutes + 5))} className="flex h-11 w-11 items-center justify-center rounded-xl bg-card ring-1 ring-line-strong">
          <IPlus className="h-5 w-5" />
        </button>
        <span className="text-[14px] text-ink-3">Goal {task.minutesPerDay} min a day</span>
      </div>
      <Field label="Note for your teacher (optional)">
        <Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="How did it go? Anything tricky?" />
      </Field>
    </Modal>
  );
}

export function DueTag({ task }: { task: PracticeTask }) {
  if (!task.due || task.status === "done") return null;
  const late = task.due < TODAY;
  return <Tag tone={late ? "warn" : "muted"}>Due {relDay(task.due)}</Tag>;
}
