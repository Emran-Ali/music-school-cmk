"use client";

import Link from "next/link";
import { DISCIPLINE, teacherShort } from "@/lib/catalog";
import { useApp } from "@/lib/store";
import { DOW, fmtDateShort, fmtDuration, fmtTime, fmtTimeRange, parseDate, weekday } from "@/lib/time";
import type { Lesson } from "@/lib/types";
import { INext } from "./icons";
import { LessonStatusTag, PlaceTag, cx } from "./ui";

/** A lesson in a list, from the family's or the teacher's point of view. */
export function LessonRow({ lesson, href, view, showDate = true }: { lesson: Lesson; href: string; view: "family" | "teacher"; showDate?: boolean }) {
  const s = useApp();
  const st = s.students[lesson.studentId];
  const t = s.teachers[lesson.teacherId];
  const disc = DISCIPLINE[lesson.discipline]?.name ?? lesson.discipline;
  const dt = parseDate(lesson.date);
  const cancelled = lesson.status === "cancelled";

  return (
    <Link href={href} className="group flex items-center gap-4 rounded-2xl bg-card p-4 ring-1 ring-line transition-colors hover:ring-line-strong">
      {showDate ? (
        <div className={cx("flex w-12 shrink-0 flex-col items-center leading-none", cancelled && "opacity-50")}>
          <span className="text-[12px] font-bold text-ink-3">{DOW[weekday(lesson.date) - 1]}</span>
          <span className="mt-1 font-display text-[24px] font-bold">{dt.getDate()}</span>
          <span className="mt-0.5 text-[12px] text-ink-3">{fmtDateShort(lesson.date).split(" ")[1]}</span>
        </div>
      ) : (
        <div className={cx("w-[68px] shrink-0 text-[14.5px] font-bold tabular-nums", cancelled && "text-ink-3")}>{fmtTime(lesson.start)}</div>
      )}
      <div className="min-w-0 flex-1">
        <p className={cx("truncate text-[15.5px] font-bold", cancelled && "text-ink-3 line-through decoration-ink-3/40")}>
          {view === "family" ? `${st.first} · ${disc}` : `${st.first} ${st.last}`}
        </p>
        <p className="mt-0.5 truncate text-[13.5px] text-ink-2">
          {showDate ? `${fmtTimeRange(lesson.start, lesson.duration)} · ` : `${fmtDuration(lesson.duration)} · `}
          {view === "family" ? `with ${teacherShort(t)}` : `${disc}, ${st.level}`}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <PlaceTag place={lesson.place} size="sm" />
          <LessonStatusTag lesson={lesson} />
        </div>
      </div>
      <INext className="h-5 w-5 text-ink-3 transition-colors group-hover:text-ink" />
    </Link>
  );
}
