"use client";

import { fmtStamp } from "@/lib/time";
import type { Lesson } from "@/lib/types";

/** Who changed what and when, oldest first. */
export function LessonHistory({ lesson }: { lesson: Lesson }) {
  const items = [
    {
      key: "origin",
      text:
        lesson.kind === "regular" && !lesson.history.some((h) => h.text.startsWith("Booked"))
          ? "Weekly Term 4 lesson"
          : lesson.kind === "make-up" && !lesson.history.length
            ? "Make-up lesson"
            : null,
      by: "CMK Music School",
      when: "",
    },
    ...lesson.history.map((h, i) => ({ key: String(i), text: h.text, by: h.by, when: fmtStamp(h) })),
  ].filter((x) => x.text);

  return (
    <ol className="space-y-4">
      {items.map((h, i) => (
        <li key={h.key} className="flex gap-3">
          <span className="flex flex-col items-center">
            <span className={`mt-1.5 h-2.5 w-2.5 rounded-full ${i === items.length - 1 ? "bg-brand" : "bg-line-strong"}`} />
            {i < items.length - 1 && <span className="mt-1 w-px flex-1 bg-line" />}
          </span>
          <span className="pb-1">
            <span className="block text-[14.5px]">{h.text}</span>
            <span className="text-[12.5px] text-ink-3">
              {h.by}
              {h.when && ` · ${h.when}`}
            </span>
          </span>
        </li>
      ))}
    </ol>
  );
}
