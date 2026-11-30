"use client";

import type { ReactNode } from "react";
import { DISCIPLINE, PROGRAM, PRICES, money, placeName, teacherName } from "@/lib/catalog";
import { teacherPlaces } from "@/lib/logic";
import { useApp } from "@/lib/store";
import { DOW_LONG, fmtTime } from "@/lib/time";
import type { Teacher } from "@/lib/types";
import { ICheck } from "./icons";
import { Avatar, Card, PlaceTag, Tag } from "./ui";

/** The profile families see. Also used as the live preview on the teacher's profile page. */
export function TeacherProfileView({ teacher: t, aside }: { teacher: Teacher; aside?: ReactNode }) {
  const s = useApp();
  const places = teacherPlaces(s, t.id);
  const blocks = s.availability.filter((b) => b.teacherId === t.id).sort((a, b) => a.weekday - b.weekday || a.start - b.start);
  const days = Array.from(new Set(blocks.map((b) => b.weekday)));

  return (
    <div className="space-y-4">
      <Card className="p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <Avatar name={teacherName(t)} tone={t.tone} size={84} />
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-[32px] font-bold leading-tight">{teacherName(t)}</h1>
            <p className="mt-1 text-[16px] text-ink-2">{t.headline}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {places.map((p) => (
                <PlaceTag key={p} place={p} />
              ))}
            </div>
          </div>
          {aside}
        </div>
        {t.bio && <p className="mt-6 max-w-3xl whitespace-pre-line text-[15.5px] leading-relaxed text-ink">{t.bio}</p>}
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <h2 className="font-display text-[21px] font-bold">Teaches</h2>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {t.disciplines.map((d) => (
              <Tag key={d} tone="brand" className="h-7 px-3 text-[13px]">
                {DISCIPLINE[d]?.name}
              </Tag>
            ))}
          </div>
          {t.programs.length > 0 && (
            <ul className="mt-4 space-y-1.5">
              {t.programs.map((p) => (
                <li key={p} className="flex items-center gap-2 text-[14.5px]">
                  <ICheck className="h-4 w-4 text-ok" />
                  {PROGRAM[p]?.name}
                </li>
              ))}
            </ul>
          )}
          {t.styles.length > 0 && <p className="mt-4 text-[14px] text-ink-2">Styles: {t.styles.join(", ")}</p>}
        </Card>

        <Card>
          <h2 className="font-display text-[21px] font-bold">About the lessons</h2>
          <dl className="mt-3 grid grid-cols-[120px_1fr] gap-y-2 text-[14.5px]">
            <dt className="text-ink-3">Ages</dt>
            <dd className="font-bold">{t.ages}</dd>
            <dt className="text-ink-3">Languages</dt>
            <dd className="font-bold">{t.languages.join(", ")}</dd>
            <dt className="text-ink-3">Experience</dt>
            <dd className="font-bold">{t.yearsTeaching} years teaching</dd>
            <dt className="text-ink-3">Lesson types</dt>
            <dd className="font-bold">{[t.offersInPerson && "In person", t.offersOnline && "Online"].filter(Boolean).join(" and ") || "Not taking bookings"}</dd>
            <dt className="text-ink-3">Lengths</dt>
            <dd className="font-bold">{t.lengths.map((l) => `${l} min (${money(PRICES[l])})`).join(", ")}</dd>
          </dl>
        </Card>

        <Card>
          <h2 className="font-display text-[21px] font-bold">Teaching hours</h2>
          <ul className="mt-3 divide-y divide-line">
            {days.map((d) => (
              <li key={d} className="flex flex-wrap items-center gap-x-3 gap-y-1.5 py-2.5 first:pt-0 last:pb-0">
                <span className="w-24 text-[14.5px] font-bold">{DOW_LONG[d - 1]}</span>
                <span className="flex flex-1 flex-col gap-1.5">
                  {blocks
                    .filter((b) => b.weekday === d)
                    .map((b) => (
                      <span key={b.id} className="flex items-center justify-between gap-2 text-[14px] text-ink-2">
                        <span className="tabular-nums">
                          {fmtTime(b.start)} to {fmtTime(b.end)}
                        </span>
                        <PlaceTag place={b.place} size="sm" />
                      </span>
                    ))}
                </span>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <h2 className="font-display text-[21px] font-bold">Qualifications</h2>
          <ul className="mt-3 space-y-2">
            {t.qualifications.map((q) => (
              <li key={q} className="flex items-start gap-2 text-[14.5px]">
                <ICheck className="mt-0.5 h-4 w-4 text-ok" />
                {q}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[13px] text-ink-3">
            Teaches at {places.filter((p) => p !== "online").map(placeName).join(", ") || "no studio yet"}
            {places.includes("online") ? ", and online" : ""}.
          </p>
        </Card>
      </div>
    </div>
  );
}
