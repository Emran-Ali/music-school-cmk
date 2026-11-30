"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { LessonHistory } from "@/components/history";
import { CancelModal, RescheduleModal } from "@/components/lesson-actions";
import { AttendanceButtons, OfferMakeUpButton } from "@/components/teacher-bits";
import { Avatar, BackLink, Button, ButtonLink, Card, EmptyState, LessonStatusTag, PlaceTag, Tag, Textarea } from "@/components/ui";
import { DISCIPLINE, LOCATIONS } from "@/lib/catalog";
import { isUpcoming, sortLessons, studioFor } from "@/lib/logic";
import { ME_TEACHER } from "@/lib/seed";
import { dispatch, toast, useApp } from "@/lib/store";
import { fmtDay, fmtDayLong, fmtDuration, fmtTime, fmtTimeRange, isPast, weekday } from "@/lib/time";
import type { Place } from "@/lib/types";

export default function TeacherBookingDetail() {
  const { id } = useParams<{ id: string }>();
  const s = useApp();
  const l = s.lessons.find((x) => x.id === id);
  const [move, setMove] = useState(false);
  const [cancel, setCancel] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  if (!l || l.teacherId !== ME_TEACHER) return <EmptyState title="Booking not found" action={<ButtonLink href="/teacher/bookings">All bookings</ButtonLink>} />;

  const t = s.teachers[l.teacherId];
  const st = s.students[l.studentId];
  const fam = s.families[st.familyId];
  const disc = DISCIPLINE[l.discipline];
  const upcoming = isUpcoming(l);
  const past = isPast(l.date, l.start + l.duration);
  const owed = s.makeups.find((m) => m.fromLessonId === l.id);
  const others = s.lessons.filter((x) => x.studentId === l.studentId && x.teacherId === ME_TEACHER && x.id !== l.id && isUpcoming(x)).sort(sortLessons).slice(0, 4);
  const draftNote = note ?? l.note ?? "";

  // Switch between online and the in-person studio for that weekday
  const inPersonThatDay = s.availability.find((b) => b.teacherId === t.id && b.weekday === weekday(l.date) && b.place !== "online")?.place as Place | undefined;
  const fallbackInPerson = (Object.keys(t.studios)[0] as Place | undefined) ?? undefined;
  const switchTo: Place | null =
    l.place === "online" ? (inPersonThatDay ?? fallbackInPerson ?? null) : t.offersOnline && disc?.online ? "online" : null;

  return (
    <>
      <BackLink href="/teacher/bookings" label="Bookings" />
      <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          <Card className="p-6">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-[14.5px] font-bold text-ink-2">{disc?.name}</p>
              <LessonStatusTag lesson={l} />
              {l.kind === "casual" && <Tag>One-off</Tag>}
              {l.kind === "regular" && l.status === "booked" && <Tag>Weekly</Tag>}
            </div>
            <h1 className={`mt-2 font-display text-[32px] font-bold leading-tight ${l.status === "cancelled" ? "text-ink-3 line-through decoration-ink-3/40" : ""}`}>
              {st.first} {st.last}
            </h1>
            <p className="mt-1 text-[17px]">
              {fmtDayLong(l.date)} · {fmtTimeRange(l.start, l.duration)}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <PlaceTag place={l.place} />
              <span className="text-[14px] font-bold">{studioFor(t, l.place)}</span>
              <span className="text-[14px] text-ink-3">· {fmtDuration(l.duration)}</span>
            </div>
            {l.place !== "online" && <p className="mt-2 text-[13.5px] text-ink-3">{LOCATIONS[l.place].address}</p>}

            {l.status === "cancelled" && (
              <div className="mt-5 rounded-xl bg-black/[0.035] p-4 text-[14.5px]">
                <p className="font-bold">
                  Cancelled by {l.cancel?.by === "teacher" ? "you" : fam.parent} ({l.cancel?.reason.toLowerCase()})
                </p>
                {owed?.status === "owed" && (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-ink-2">{st.first} is owed a make-up. You can book it for them.</p>
                    <OfferMakeUpButton makeup={owed} size="md" />
                  </div>
                )}
                {owed?.status === "booked" && owed.lessonId && (
                  <p className="mt-1 text-ink-2">
                    Make-up booked:{" "}
                    <Link href={`/teacher/bookings/${owed.lessonId}`} className="font-bold text-brand-ink underline decoration-brand-ink/30 underline-offset-4">
                      {(() => {
                        const m = s.lessons.find((x) => x.id === owed.lessonId);
                        return m ? `${fmtDay(m.date)}, ${fmtTime(m.start)}` : "view";
                      })()}
                    </Link>
                  </p>
                )}
                {l.cancel?.makeup === "late" && <p className="mt-1 text-ink-2">Less than 24 hours' notice, so no make-up.</p>}
                {l.cancel?.makeup === "none" && <p className="mt-1 text-ink-2">The family didn't need a make-up.</p>}
              </div>
            )}
          </Card>

          <Card>
            <p className="font-bold">Lesson note for the family</p>
            <p className="mt-0.5 text-[13.5px] text-ink-3">The {st.last} family sees this on the lesson and gets a notification.</p>
            <Textarea className="mt-3" value={draftNote} onChange={(e) => setNote(e.target.value)} placeholder="What you covered, and what to practise before next time." />
            <div className="mt-3 flex justify-end">
              <Button
                disabled={draftNote.trim() === (l.note ?? "")}
                onClick={() => {
                  dispatch({ type: "setNote", lessonId: l.id, note: draftNote });
                  setNote(null);
                  toast("Note saved. The family has been told.");
                }}
              >
                Save note
              </Button>
            </div>
          </Card>

          <Card>
            <p className="mb-4 font-bold">History</p>
            <LessonHistory lesson={l} />
          </Card>
        </div>

        <aside className="space-y-4">
          <Card>
            <p className="font-bold">Actions</p>
            <div className="mt-3 space-y-2">
              {upcoming && (
                <>
                  <Button full variant="secondary" onClick={() => setMove(true)}>
                    Reschedule
                  </Button>
                  {switchTo && (
                    <Button
                      full
                      variant="outline"
                      onClick={() => {
                        dispatch({ type: "switchPlace", lessonId: l.id, place: switchTo });
                        toast(switchTo === "online" ? "Changed to an online lesson" : "Changed back to in person");
                      }}
                    >
                      {switchTo === "online" ? "Change to online" : `Change to in person (${LOCATIONS[switchTo as Exclude<Place, "online">].name})`}
                    </Button>
                  )}
                  <Button full variant="danger" onClick={() => setCancel(true)}>
                    Cancel lesson
                  </Button>
                </>
              )}
              {l.status === "booked" && past && <AttendanceButtons lesson={l} />}
              {(l.status === "completed" || l.status === "no-show") && (
                <Button
                  full
                  variant="outline"
                  onClick={() => {
                    dispatch({ type: "setStatus", lessonId: l.id, status: "booked" });
                    toast("Attendance cleared");
                  }}
                >
                  Undo attendance
                </Button>
              )}
              <ButtonLink href={`/teacher/practice/${st.id}`} full variant="ghost">
                Practice tasks for {st.first}
              </ButtonLink>
            </div>
          </Card>

          <Card>
            <div className="flex items-center gap-3">
              <Avatar name={`${st.first} ${st.last}`} tone={st.first.length} size={44} />
              <div>
                <p className="font-bold">
                  {st.first} {st.last}
                </p>
                <p className="text-[13.5px] text-ink-2">
                  Age {st.age} · {st.level}
                </p>
              </div>
            </div>
            <dl className="mt-4 space-y-2 text-[14px]">
              <div>
                <dt className="text-[12.5px] text-ink-3">{st.age >= 18 ? "Contact" : "Parent or guardian"}</dt>
                <dd className="font-bold">{fam.parent}</dd>
              </div>
              <div>
                <dt className="text-[12.5px] text-ink-3">Mobile</dt>
                <dd className="font-bold">{fam.phone}</dd>
              </div>
              <div>
                <dt className="text-[12.5px] text-ink-3">Email</dt>
                <dd className="break-all font-bold">{fam.email}</dd>
              </div>
            </dl>
          </Card>

          {others.length > 0 && (
            <Card>
              <p className="font-bold">Next lessons with {st.first}</p>
              <ul className="mt-3 space-y-1.5">
                {others.map((o) => (
                  <li key={o.id}>
                    <Link href={`/teacher/bookings/${o.id}`} className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-[14px] hover:bg-black/[0.03]">
                      <span className="font-bold">
                        {fmtDay(o.date)}, {fmtTime(o.start)}
                      </span>
                      <PlaceTag place={o.place} size="sm" />
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </aside>
      </div>

      <RescheduleModal lesson={l} actor="teacher" open={move} onClose={() => setMove(false)} />
      <CancelModal lesson={l} actor="teacher" open={cancel} onClose={() => setCancel(false)} />
    </>
  );
}
