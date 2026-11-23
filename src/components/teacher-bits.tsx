"use client";

import { useState } from "react";
import { DISCIPLINE } from "@/lib/catalog";
import { ME_TEACHER } from "@/lib/seed";
import { dispatch, toast } from "@/lib/store";
import { fmtDay } from "@/lib/time";
import type { AppState, Lesson, MakeUp } from "@/lib/types";
import { MakeUpModal } from "./lesson-actions";
import { Button } from "./ui";

export function myLessons(s: AppState) {
  return s.lessons.filter((l) => l.teacherId === ME_TEACHER);
}

export function myStudentIds(s: AppState) {
  return Array.from(new Set(myLessons(s).map((l) => l.studentId)));
}

export function AttendanceButtons({ lesson }: { lesson: Lesson }) {
  return (
    <div className="flex gap-1.5">
      <Button
        size="sm"
        variant="secondary"
        onClick={() => {
          dispatch({ type: "setStatus", lessonId: lesson.id, status: "completed" });
          toast("Marked as attended");
        }}
      >
        Attended
      </Button>
      <Button
        size="sm"
        variant="outline"
        onClick={() => {
          dispatch({ type: "setStatus", lessonId: lesson.id, status: "no-show" });
          toast("Marked as a no-show");
        }}
      >
        No-show
      </Button>
    </div>
  );
}

export function OfferMakeUpButton({ makeup, size = "sm" }: { makeup: MakeUp; size?: "sm" | "md" }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button size={size} variant="secondary" onClick={() => setOpen(true)}>
        Book a time
      </Button>
      <MakeUpModal makeup={makeup} actor="teacher" open={open} onClose={() => setOpen(false)} />
    </>
  );
}

export function makeupLabel(s: AppState, m: MakeUp) {
  const from = s.lessons.find((l) => l.id === m.fromLessonId);
  return `${DISCIPLINE[m.discipline]?.name}, ${m.duration} min · missed ${from ? fmtDay(from.date) : ""} (${m.reason.toLowerCase()})`;
}
