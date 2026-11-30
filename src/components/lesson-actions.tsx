"use client";

import { useMemo, useState } from "react";
import { DISCIPLINE, placeName, teacherShort } from "@/lib/catalog";
import { lessonWhen, openSlots, teacherPlaces } from "@/lib/logic";
import { dispatch, toast, useApp } from "@/lib/store";
import { fmtDay, fmtTime, hoursUntil } from "@/lib/time";
import type { Actor, Lesson, MakeUp, Place } from "@/lib/types";
import { IAlert } from "./icons";
import { SlotPicker, type SlotValue } from "./slot-picker";
import { Button, ChoiceCard, Chip, Modal, PlaceTag } from "./ui";

function PlaceFilter({ teacherId, discipline, value, onChange }: { teacherId: string; discipline: string; value: Place | "all"; onChange: (p: Place | "all") => void }) {
  const s = useApp();
  const places = teacherPlaces(s, teacherId).filter((p) => p !== "online" || DISCIPLINE[discipline]?.online);
  if (places.length < 2) return null;
  return (
    <div className="no-scrollbar mb-4 flex gap-2 overflow-x-auto">
      <Chip on={value === "all"} onClick={() => onChange("all")}>
        Anywhere
      </Chip>
      {places.map((p) => (
        <Chip key={p} on={value === p} onClick={() => onChange(p)}>
          {placeName(p)}
        </Chip>
      ))}
    </div>
  );
}

/* ---------- Reschedule ---------- */

export function RescheduleModal({ lesson, actor, open, onClose }: { lesson: Lesson; actor: Actor; open: boolean; onClose: () => void }) {
  const s = useApp();
  const t = s.teachers[lesson.teacherId];
  const student = s.students[lesson.studentId];
  const [place, setPlace] = useState<Place | "all">(lesson.place);
  const [value, setValue] = useState<SlotValue | null>(null);
  const slots = useMemo(
    () =>
      !open ? [] : openSlots(s, {
        teacherId: lesson.teacherId,
        duration: lesson.duration,
        place: place === "all" ? undefined : place,
        ignoreLessonId: lesson.id,
        studentId: lesson.studentId,
        ignoreNotice: actor === "teacher",
      }).filter((o) => !(o.date === lesson.date && o.start === lesson.start && o.place === lesson.place)),
    [s, lesson, place, actor, open],
  );

  const confirm = () => {
    if (!value) return;
    dispatch({ type: "reschedule", lessonId: lesson.id, date: value.date, start: value.start, place: value.place, by: actor });
    toast(actor === "family" ? `Lesson moved. ${teacherShort(t)} has been told.` : `Lesson moved. The ${student.last} family has been told.`);
    setValue(null);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      wide
      title="Pick a new time"
      sub={`${student.first}'s ${DISCIPLINE[lesson.discipline]?.name.toLowerCase()} lesson, now ${lessonWhen(lesson)}. Times shown are ones ${teacherShort(t)} has open.`}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Keep current time
          </Button>
          <Button disabled={!value} onClick={confirm}>
            {value ? `Move to ${fmtDay(value.date)}, ${fmtTime(value.start)}` : "Move lesson"}
          </Button>
        </>
      }
    >
      <PlaceFilter
        teacherId={lesson.teacherId}
        discipline={lesson.discipline}
        value={place}
        onChange={(p) => {
          setPlace(p);
          setValue(null);
        }}
      />
      <SlotPicker slots={slots} value={value} onChange={setValue} />
      {value && value.place !== lesson.place && (
        <p className="mt-4 flex flex-wrap items-center gap-2 rounded-xl bg-warn-soft px-3.5 py-2.5 text-[14px] text-warn">
          <IAlert className="h-4 w-4" />
          Different place: this time is <PlaceTag place={value.place} size="sm" />
        </p>
      )}
    </Modal>
  );
}

/* ---------- Cancel ---------- */

const FAMILY_REASONS = ["Sick", "School event", "Holiday", "Other"];
const TEACHER_REASONS = ["Teacher unwell", "Teacher away", "Studio unavailable", "Other"];

export function CancelModal({
  lesson,
  actor,
  open,
  onClose,
  onReschedule,
}: {
  lesson: Lesson;
  actor: Actor;
  open: boolean;
  onClose: () => void;
  onReschedule?: () => void;
}) {
  const s = useApp();
  const t = s.teachers[lesson.teacherId];
  const student = s.students[lesson.studentId];
  const [reason, setReason] = useState<string | null>(null);
  const [makeup, setMakeup] = useState<"saved" | "none">("saved");
  const late = actor === "family" && hoursUntil(lesson.date, lesson.start) < t.noticeHours;
  const reasons = actor === "family" ? FAMILY_REASONS : TEACHER_REASONS;

  const confirm = () => {
    const r = reason ?? "Other";
    dispatch({ type: "cancel", lessonId: lesson.id, by: actor, reason: r, makeup: late ? "late" : makeup });
    toast(
      actor === "family"
        ? `Lesson cancelled. ${teacherShort(t)} has been told.`
        : `Lesson cancelled. ${student.first} has a make-up to book.`,
    );
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={actor === "family" ? `Cancel ${student.first}'s lesson?` : `Cancel lesson with ${student.first}?`}
      sub={`${lessonWhen(lesson)} · ${placeName(lesson.place)} · ${DISCIPLINE[lesson.discipline]?.name}`}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Keep lesson
          </Button>
          <Button onClick={confirm}>Cancel lesson</Button>
        </>
      }
    >
      <p className="mb-2 text-[14px] font-bold text-ink-2">Reason</p>
      <div className="mb-5 flex flex-wrap gap-2">
        {reasons.map((r) => (
          <Chip key={r} on={reason === r} onClick={() => setReason(reason === r ? null : r)}>
            {r}
          </Chip>
        ))}
      </div>

      {actor === "teacher" ? (
        <p className="rounded-xl bg-black/[0.035] p-4 text-[14.5px] leading-snug text-ink-2">
          {student.first} gets a make-up to book, and the {student.last} family is told straight away. No refund or credit is needed.
        </p>
      ) : late ? (
        <div className="rounded-xl bg-warn-soft p-4 text-[14.5px] leading-snug text-warn">
          <p className="font-bold">Less than {t.noticeHours} hours' notice</p>
          <p className="mt-1">
            Under CMK's policy, lessons cancelled this late can't be made up. You can still cancel so {teacherShort(t)} knows {student.first} won't be there.
          </p>
        </div>
      ) : (
        <>
          <p className="mb-2 text-[14px] font-bold text-ink-2">Make-up</p>
          <div className="space-y-2" role="radiogroup">
            <ChoiceCard
              on={makeup === "saved"}
              onClick={() => setMakeup("saved")}
              title="Save a make-up for later"
              sub={`Book it any time this term from ${teacherShort(t)}'s open times.`}
            />
            <ChoiceCard on={makeup === "none"} onClick={() => setMakeup("none")} title="No make-up needed" sub="For example, you're away on holiday." />
          </div>
          {onReschedule && (
            <p className="mt-4 text-[14px] text-ink-2">
              Rather move it?{" "}
              <button
                className="font-bold text-brand-ink underline decoration-brand-ink/30 underline-offset-4"
                onClick={() => {
                  onClose();
                  onReschedule();
                }}
              >
                Pick a new time instead
              </button>
            </p>
          )}
        </>
      )}
    </Modal>
  );
}

/* ---------- Book a make-up ---------- */

export function MakeUpModal({ makeup, actor, open, onClose }: { makeup: MakeUp; actor: Actor; open: boolean; onClose: () => void }) {
  const s = useApp();
  const t = s.teachers[makeup.teacherId];
  const student = s.students[makeup.studentId];
  const from = s.lessons.find((l) => l.id === makeup.fromLessonId);
  const [place, setPlace] = useState<Place | "all">("all");
  const [value, setValue] = useState<SlotValue | null>(null);
  const slots = useMemo(
    () =>
      !open ? [] : openSlots(s, {
        teacherId: makeup.teacherId,
        duration: makeup.duration,
        place: place === "all" ? undefined : place,
        studentId: makeup.studentId,
        ignoreNotice: actor === "teacher",
      }),
    [s, makeup, place, actor, open],
  );

  const confirm = () => {
    if (!value) return;
    dispatch({ type: "bookMakeup", makeupId: makeup.id, date: value.date, start: value.start, place: value.place, by: actor });
    toast(actor === "family" ? `Make-up booked. ${teacherShort(t)} has been told.` : `Make-up booked. The ${student.last} family has been told.`);
    setValue(null);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      wide
      title={`Book ${student.first}'s make-up`}
      sub={`For the ${from ? fmtDay(from.date) : ""} lesson (${makeup.reason.toLowerCase()}). ${makeup.duration} min with ${teacherShort(t)}, no charge.`}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Not now
          </Button>
          <Button disabled={!value} onClick={confirm}>
            {value ? `Book ${fmtDay(value.date)}, ${fmtTime(value.start)}` : "Book make-up"}
          </Button>
        </>
      }
    >
      <PlaceFilter teacherId={makeup.teacherId} discipline={makeup.discipline} value={place} onChange={(p) => { setPlace(p); setValue(null); }} />
      <SlotPicker slots={slots} value={value} onChange={setValue} />
    </Modal>
  );
}
