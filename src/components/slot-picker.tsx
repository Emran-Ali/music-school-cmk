"use client";

import { useMemo, useState } from "react";
import type { SlotOption } from "@/lib/logic";
import { DOW, fmtDateShort, fmtTime, weekday } from "@/lib/time";
import type { Place } from "@/lib/types";
import { IClock } from "./icons";
import { PlaceTag, cx } from "./ui";

export interface SlotValue {
  date: string;
  start: number;
  place: Place;
}

export function SlotPicker({
  slots,
  value,
  onChange,
  emptyText = "No open times in the rest of this term.",
}: {
  slots: SlotOption[];
  value: SlotValue | null;
  onChange: (v: SlotValue) => void;
  emptyText?: string;
}) {
  const days = useMemo(() => {
    const m = new Map<string, SlotOption[]>();
    slots.forEach((s) => m.set(s.date, [...(m.get(s.date) ?? []), s]));
    return Array.from(m.entries());
  }, [slots]);

  const firstOpen = days.find(([, list]) => list.some((s) => !s.blocked))?.[0] ?? days[0]?.[0];
  const [picked, setPicked] = useState<string | undefined>(value?.date);
  const day = days.some(([d]) => d === picked) ? picked : firstOpen;
  const list = days.find(([d]) => d === day)?.[1] ?? [];
  const multiPlace = new Set(list.map((s) => s.place)).size > 1;
  const blockedReason = list.find((s) => s.blocked)?.blocked;

  if (days.length === 0) {
    return <p className="rounded-xl bg-black/[0.03] px-4 py-6 text-center text-[14.5px] text-ink-2">{emptyText}</p>;
  }

  return (
    <div>
      <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {days.map(([d, l]) => {
          const open = l.filter((s) => !s.blocked).length;
          const on = d === day;
          return (
            <button
              key={d}
              type="button"
              onClick={() => setPicked(d)}
              className={cx(
                "flex w-[74px] shrink-0 flex-col items-center rounded-xl py-2.5 transition-colors",
                on ? "bg-brand text-on-brand" : "bg-card ring-1 ring-line hover:ring-line-strong",
                !open && !on && "opacity-55",
              )}
            >
              <span className={cx("text-[12px] font-bold", on ? "text-on-brand/70" : "text-ink-3")}>{DOW[weekday(d) - 1]}</span>
              <span className="text-[15px] font-bold">{fmtDateShort(d)}</span>
              <span className={cx("mt-0.5 text-[11.5px]", on ? "text-on-brand/70" : "text-ink-3")}>{open ? `${open} open` : "Full"}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {list.map((s) => {
          const on = value?.date === s.date && value.start === s.start && value.place === s.place;
          return (
            <button
              key={`${s.date}-${s.start}-${s.place}`}
              type="button"
              disabled={!!s.blocked}
              onClick={() => onChange({ date: s.date, start: s.start, place: s.place })}
              className={cx(
                "flex flex-col items-start gap-1.5 rounded-xl px-3.5 py-2.5 text-left transition-colors",
                s.blocked ? "bg-black/[0.03] text-ink-3" : on ? "bg-brand-soft ring-[1.5px] ring-brand" : "bg-card ring-1 ring-line hover:ring-line-strong",
              )}
            >
              <span className={cx("text-[15px] font-bold tabular-nums", s.blocked && "line-through decoration-ink-3/40")}>{fmtTime(s.start)}</span>
              {multiPlace && <PlaceTag place={s.place} size="sm" />}
            </button>
          );
        })}
      </div>
      {blockedReason && (
        <p className="mt-3 flex items-center gap-1.5 text-[13px] text-ink-2">
          <IClock className="h-4 w-4 text-ink-3" />
          Greyed-out times are too soon. Lessons need {blockedReason.replace("Needs ", "")}.
        </p>
      )}
    </div>
  );
}
