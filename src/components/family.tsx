"use client";

import { useState } from "react";
import { teacherShort } from "@/lib/catalog";
import { canFamilyChange } from "@/lib/logic";
import { PARENT_FAMILY } from "@/lib/seed";
import { useApp } from "@/lib/store";
import { hoursUntil } from "@/lib/time";
import type { AppState, Lesson, MakeUp } from "@/lib/types";
import { IClock } from "./icons";
import { CancelModal, MakeUpModal, RescheduleModal } from "./lesson-actions";
import { Button } from "./ui";

export function familyStudents(s: AppState) {
  return Object.values(s.students).filter((st) => st.familyId === PARENT_FAMILY);
}

export function familyStudentIds(s: AppState) {
  return familyStudents(s).map((st) => st.id);
}

/** Reschedule and cancel buttons for a family's upcoming lesson, with the notice rule explained. */
export function FamilyLessonActions({ lesson, size = "md", full }: { lesson: Lesson; size?: "md" | "sm"; full?: boolean }) {
  const s = useApp();
  const t = s.teachers[lesson.teacherId];
  const [move, setMove] = useState(false);
  const [cancel, setCancel] = useState(false);
  if (lesson.status !== "booked" || hoursUntil(lesson.date, lesson.start) <= 0) return null;
  const canMove = canFamilyChange(lesson, t);

  return (
    <>
      <div className={full ? "grid grid-cols-2 gap-2" : "flex flex-wrap gap-2"}>
        <Button size={size} variant="secondary" disabled={!canMove} onClick={() => setMove(true)}>
          Reschedule
        </Button>
        <Button size={size} variant="outline" onClick={() => setCancel(true)}>
          Cancel
        </Button>
      </div>
      {!canMove && (
        <p className="mt-2.5 flex items-center gap-1.5 text-[13px] text-ink-2">
          <IClock className="h-4 w-4 text-ink-3" />
          Less than {t.noticeHours} hours away, so it can't be moved. Contact {teacherShort(t)} if something's urgent.
        </p>
      )}
      <RescheduleModal lesson={lesson} actor="family" open={move} onClose={() => setMove(false)} />
      <CancelModal lesson={lesson} actor="family" open={cancel} onClose={() => setCancel(false)} onReschedule={canMove ? () => setMove(true) : undefined} />
    </>
  );
}

export function BookMakeUpButton({ makeup, label = "Book make-up", variant = "primary" }: { makeup: MakeUp; label?: string; variant?: "primary" | "secondary" }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant={variant} onClick={() => setOpen(true)}>
        {label}
      </Button>
      <MakeUpModal makeup={makeup} actor="family" open={open} onClose={() => setOpen(false)} />
    </>
  );
}
