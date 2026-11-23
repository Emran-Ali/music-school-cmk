"use client";

import { useState } from "react";
import { BookMakeUpButton, familyStudents } from "@/components/family";
import { LessonRow } from "@/components/lesson-row";
import { ButtonLink, Chip, EmptyState, PageHeader, Segmented } from "@/components/ui";
import { DISCIPLINE, teacherShort } from "@/lib/catalog";
import { isUpcoming, sortLessons } from "@/lib/logic";
import { useApp } from "@/lib/store";
import { addDays, fmtDateShort, fmtDay, mondayOf, termWeek } from "@/lib/time";
import type { Lesson } from "@/lib/types";

type Tab = "upcoming" | "past" | "cancelled";

function groupByWeek(list: Lesson[]) {
  const m = new Map<string, Lesson[]>();
  list.forEach((l) => {
    const k = mondayOf(l.date);
    m.set(k, [...(m.get(k) ?? []), l]);
  });
  return Array.from(m.entries());
}

export default function ParentLessons() {
  const s = useApp();
  const kids = familyStudents(s);
  const [tab, setTab] = useState<Tab>("upcoming");
  const [kid, setKid] = useState<string>("all");
  const ids = kids.map((k) => k.id).filter((id) => kid === "all" || id === kid);

  const mine = s.lessons.filter((l) => ids.includes(l.studentId));
  const list = mine
    .filter((l) =>
      tab === "upcoming" ? isUpcoming(l) : tab === "cancelled" ? l.status === "cancelled" : l.status !== "cancelled" && !isUpcoming(l),
    )
    .sort(sortLessons);
  if (tab !== "upcoming") list.reverse();
  const owed = s.makeups.filter((m) => ids.includes(m.studentId) && m.status === "owed");

  return (
    <>
      <PageHeader title="Lessons" sub="Move, cancel or book make-ups. Changes need 24 hours' notice." actions={<ButtonLink href="/parent/teachers">Book a lesson</ButtonLink>} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented
          value={tab}
          onChange={setTab}
          options={[
            { value: "upcoming", label: "Upcoming" },
            { value: "past", label: "Past" },
            { value: "cancelled", label: "Cancelled" },
          ]}
        />
        <div className="flex gap-2">
          <Chip on={kid === "all"} onClick={() => setKid("all")}>
            Everyone
          </Chip>
          {kids.map((k) => (
            <Chip key={k.id} on={kid === k.id} onClick={() => setKid(k.id)}>
              {k.first}
            </Chip>
          ))}
        </div>
      </div>

      {tab === "upcoming" && owed.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-2 text-[14px] font-bold text-ink-2">Make-ups to book</h2>
          <div className="space-y-2">
            {owed.map((m) => {
              const from = s.lessons.find((l) => l.id === m.fromLessonId);
              return (
                <div key={m.id} className="flex flex-col gap-3 rounded-2xl bg-brand-soft p-4 sm:flex-row sm:items-center">
                  <div className="flex-1">
                    <p className="font-bold">
                      {s.students[m.studentId].first} · {DISCIPLINE[m.discipline]?.name} with {teacherShort(s.teachers[m.teacherId])}
                    </p>
                    <p className="text-[14px] text-ink-2">
                      For {from ? fmtDay(from.date) : "a missed lesson"} ({m.reason.toLowerCase()}) · {m.duration} min, no charge
                    </p>
                  </div>
                  <BookMakeUpButton makeup={m} />
                </div>
              );
            })}
          </div>
        </section>
      )}

      <div className="mt-6 space-y-7">
        {list.length === 0 && (
          <EmptyState
            title={tab === "upcoming" ? "No upcoming lessons" : tab === "past" ? "No past lessons yet" : "No cancelled lessons"}
            action={tab === "upcoming" ? <ButtonLink href="/parent/teachers">Book a lesson</ButtonLink> : undefined}
          />
        )}
        {groupByWeek(list).map(([monday, items]) => (
          <section key={monday}>
            <h2 className="mb-2 text-[14px] font-bold text-ink-2">
              Week {termWeek(monday)} · {fmtDateShort(monday)} to {fmtDateShort(addDays(monday, 6))}
            </h2>
            <div className="space-y-2">
              {items.map((l) => (
                <LessonRow key={l.id} lesson={l} view="family" href={`/parent/lessons/${l.id}`} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
