"use client";

import { useParams } from "next/navigation";
import { useMemo } from "react";
import { useBookingGate } from "@/components/auth";
import { familyStudents } from "@/components/family";
import { TeacherProfileView } from "@/components/teacher-profile";
import { BackLink, Button, ButtonLink, Card, EmptyState, PlaceTag } from "@/components/ui";
import { DISCIPLINE, teacherShort } from "@/lib/catalog";
import { openSlots } from "@/lib/logic";
import { dispatch, useApp } from "@/lib/store";
import { fmtDay, fmtTime } from "@/lib/time";

export default function TeacherProfilePage() {
  const { id } = useParams<{ id: string }>();
  const s = useApp();
  const gate = useBookingGate();
  const t = s.teachers[id];
  const next = useMemo(() => (t ? openSlots(s, { teacherId: t.id, duration: 30 }).filter((o) => !o.blocked).slice(0, 8) : []), [s, t]);

  if (!t) return <EmptyState title="Teacher not found" action={<ButtonLink href="/teachers">All teachers</ButtonLink>} />;

  const bookPath = `/parent/book/${t.id}`;
  const startWith = (o: (typeof next)[number]) => {
    const kid = familyStudents(s)[0];
    dispatch({
      type: "setDraft",
      draft: { teacherId: t.id, studentId: kid.id, discipline: t.disciplines[0], place: o.place, duration: 30, plan: "single", date: o.date, start: o.start },
    });
    gate.go(bookPath);
  };

  return (
    <>
      <BackLink href="/teachers" label="All teachers" />
      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <TeacherProfileView teacher={t} />
        <div className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <Card>
            <p className="font-display text-[22px] font-bold">Book with {teacherShort(t)}</p>
            <p className="mt-1 text-[14px] text-ink-2">
              {t.disciplines.map((d) => DISCIPLINE[d]?.name).join(", ")}. In person{t.offersOnline ? " or online" : ""}.
            </p>
            <Button full size="lg" className="mt-4" onClick={() => gate.go(bookPath)}>
              Book a lesson
            </Button>
          </Card>
          <Card>
            <p className="font-bold">Next open times</p>
            <p className="mt-0.5 text-[13px] text-ink-3">30-minute lessons. Tap one to start booking.</p>
            {next.length === 0 ? (
              <p className="mt-3 text-[14px] text-ink-2">Fully booked for the rest of this term.</p>
            ) : (
              <div className="mt-3 space-y-1.5">
                {next.map((o) => (
                  <button
                    key={`${o.date}-${o.start}-${o.place}`}
                    onClick={() => startWith(o)}
                    className="flex w-full items-center justify-between gap-2 rounded-xl bg-paper px-3 py-2.5 text-left hover:bg-brand-soft"
                  >
                    <span className="text-[14.5px] font-bold">
                      {fmtDay(o.date)}, {fmtTime(o.start)}
                    </span>
                    <PlaceTag place={o.place} size="sm" />
                  </button>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
      {gate.modal}
    </>
  );
}
