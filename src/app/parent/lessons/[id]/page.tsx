"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { BookMakeUpButton, FamilyLessonActions, familyStudentIds } from "@/components/family";
import { LessonHistory } from "@/components/history";
import { IPin, IVideo } from "@/components/icons";
import { Avatar, BackLink, Button, ButtonLink, Card, EmptyState, LessonStatusTag, PlaceTag, Tag } from "@/components/ui";
import { DISCIPLINE, LOCATIONS, teacherName, teacherShort } from "@/lib/catalog";
import { isUpcoming, studioFor } from "@/lib/logic";
import { useApp } from "@/lib/store";
import { fmtDay, fmtDayLong, fmtDuration, fmtStamp, fmtTimeRange, hoursUntil } from "@/lib/time";

export default function ParentLessonDetail() {
  const { id } = useParams<{ id: string }>();
  const s = useApp();
  const l = s.lessons.find((x) => x.id === id);
  if (!l || !familyStudentIds(s).includes(l.studentId)) {
    return <EmptyState title="Lesson not found" action={<ButtonLink href="/parent/lessons">All lessons</ButtonLink>} />;
  }
  const t = s.teachers[l.teacherId];
  const st = s.students[l.studentId];
  const disc = DISCIPLINE[l.discipline]?.name ?? l.discipline;
  const upcoming = isUpcoming(l);
  const owed = s.makeups.find((m) => m.fromLessonId === l.id);
  const makeupLesson = owed?.lessonId ? s.lessons.find((x) => x.id === owed.lessonId) : null;
  const payment = l.paymentId ? s.payments.find((p) => p.id === l.paymentId) : null;
  const joinable = l.place === "online" && upcoming && hoursUntil(l.date, l.start) < 10 / 60;

  return (
    <>
      <BackLink href="/parent/lessons" label="Lessons" />
      <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          <Card className="p-6">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-[14.5px] font-bold text-ink-2">
                {st.first} · {disc}
              </p>
              <LessonStatusTag lesson={l} />
              {l.kind === "casual" && <Tag>One-off</Tag>}
            </div>
            <h1 className={`mt-2 font-display text-[32px] font-bold leading-tight ${l.status === "cancelled" ? "text-ink-3 line-through decoration-ink-3/40" : ""}`}>
              {fmtDayLong(l.date)}
            </h1>
            <p className="mt-1 text-[17px] text-ink">
              {fmtTimeRange(l.start, l.duration)} · {fmtDuration(l.duration)}
            </p>

            <div className="mt-5 flex items-start gap-3 rounded-xl bg-paper p-4">
              {l.place === "online" ? <IVideo className="mt-0.5 h-5 w-5 text-online" /> : <IPin className="mt-0.5 h-5 w-5 text-ink-3" />}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <PlaceTag place={l.place} />
                  <span className="text-[14px] font-bold">{studioFor(t, l.place)}</span>
                </div>
                <p className="mt-1.5 text-[14px] text-ink-2">
                  {l.place === "online" ? "The video link opens 10 minutes before the lesson." : `${LOCATIONS[l.place].address}. ${LOCATIONS[l.place].note}.`}
                </p>
                {l.place === "online" && upcoming && (
                  <Button size="sm" variant={joinable ? "primary" : "outline"} disabled={!joinable} className="mt-3">
                    <IVideo className="h-4 w-4" />
                    {joinable ? "Join video lesson" : "Join link not open yet"}
                  </Button>
                )}
              </div>
            </div>

            {upcoming && (
              <div className="mt-5">
                <FamilyLessonActions lesson={l} />
              </div>
            )}

            {l.status === "cancelled" && (
              <div className="mt-5 rounded-xl bg-black/[0.035] p-4 text-[14.5px]">
                <p className="font-bold">
                  Cancelled by {l.cancel?.by === "teacher" ? teacherShort(t) : "you"} ({l.cancel?.reason.toLowerCase()})
                </p>
                {owed?.status === "owed" && (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-ink-2">A make-up is saved for {st.first}.</p>
                    <BookMakeUpButton makeup={owed} />
                  </div>
                )}
                {makeupLesson && (
                  <p className="mt-1 text-ink-2">
                    Made up on{" "}
                    <Link href={`/parent/lessons/${makeupLesson.id}`} className="font-bold text-brand-ink underline decoration-brand-ink/30 underline-offset-4">
                      {fmtDay(makeupLesson.date)}
                    </Link>
                    .
                  </p>
                )}
                {l.cancel?.makeup === "late" && <p className="mt-1 text-ink-2">Cancelled with less than 24 hours' notice, so there's no make-up.</p>}
                {l.cancel?.makeup === "none" && <p className="mt-1 text-ink-2">No make-up needed.</p>}
              </div>
            )}
          </Card>

          {l.note && (
            <Card>
              <div className="flex items-center gap-2.5">
                <Avatar name={teacherName(t)} tone={t.tone} size={32} />
                <p className="font-bold">Note from {teacherShort(t)}</p>
              </div>
              <p className="mt-3 text-[15px] leading-relaxed">{l.note}</p>
            </Card>
          )}

          <Card>
            <p className="mb-4 font-bold">History</p>
            <LessonHistory lesson={l} />
          </Card>
        </div>

        <aside className="space-y-4">
          <Card>
            <Link href={`/teachers/${t.id}`} className="flex items-center gap-3">
              <Avatar name={teacherName(t)} tone={t.tone} size={48} />
              <div>
                <p className="font-bold hover:text-brand-ink">{teacherName(t)}</p>
                <p className="text-[13.5px] text-ink-2">{t.headline}</p>
              </div>
            </Link>
            <ButtonLink href="/parent/practice" variant="secondary" full className="mt-4">
              Practice tasks
            </ButtonLink>
          </Card>
          {payment && (
            <Card>
              <p className="font-bold">Payment</p>
              <p className="mt-1 text-[14px] text-ink-2">
                {payment.description}, paid {fmtStamp(payment)} with {payment.method}.
              </p>
              <Link href="/parent/profile#payments" className="mt-2 inline-block text-[14px] font-bold text-brand-ink hover:underline">
                View receipt
              </Link>
            </Card>
          )}
          {l.kind === "make-up" && !payment && (
            <Card>
              <p className="font-bold">Make-up lesson</p>
              <p className="mt-1 text-[14px] text-ink-2">No charge. It replaces a missed lesson.</p>
            </Card>
          )}
        </aside>
      </div>
    </>
  );
}
