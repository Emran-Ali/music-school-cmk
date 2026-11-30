"use client";

import { useState } from "react";
import { familyStudents } from "@/components/family";
import { ICheck, IPlus, IReceipt } from "@/components/icons";
import { Avatar, Button, Card, Field, Input, Modal, Money, PageHeader, SectionTitle, Select } from "@/components/ui";
import { DISCIPLINE, LEVELS, SCHOOL, teacherShort } from "@/lib/catalog";
import { PARENT_FAMILY } from "@/lib/seed";
import { dispatch, toast, useApp } from "@/lib/store";
import { fmtStamp } from "@/lib/time";
import type { Family } from "@/lib/types";

export default function ParentProfile() {
  const s = useApp();
  const fam = s.families[PARENT_FAMILY];
  const kids = familyStudents(s);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<Family>(fam);
  const [adding, setAdding] = useState(false);
  const payments = s.payments.filter((p) => p.familyId === PARENT_FAMILY);

  const save = () => {
    dispatch({ type: "updateFamily", familyId: fam.id, patch: { parent: form.parent, email: form.email, phone: form.phone, suburb: form.suburb } });
    toast("Details saved");
    setEditing(false);
  };

  return (
    <>
      <PageHeader title="Profile" sub="Your family, students, payments and the make-up policy." />

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-8">
          <section>
            <SectionTitle
              action={
                !editing && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setForm(fam);
                      setEditing(true);
                    }}
                  >
                    Edit
                  </Button>
                )
              }
            >
              Family details
            </SectionTitle>
            <Card>
              {editing ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Parent or guardian">
                    <Input value={form.parent} onChange={(e) => setForm({ ...form, parent: e.target.value })} />
                  </Field>
                  <Field label="Suburb">
                    <Input value={form.suburb} onChange={(e) => setForm({ ...form, suburb: e.target.value })} />
                  </Field>
                  <Field label="Email">
                    <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                  </Field>
                  <Field label="Mobile">
                    <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                  </Field>
                  <div className="flex gap-2 sm:col-span-2">
                    <Button onClick={save}>Save</Button>
                    <Button variant="ghost" onClick={() => setEditing(false)}>
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <dl className="grid gap-x-6 gap-y-3 text-[15px] sm:grid-cols-2">
                  {[
                    ["Parent or guardian", fam.parent],
                    ["Suburb", fam.suburb],
                    ["Email", fam.email],
                    ["Mobile", fam.phone],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <dt className="text-[13px] text-ink-3">{k}</dt>
                      <dd className="font-bold">{v}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </Card>
          </section>

          <section>
            <SectionTitle
              action={
                <Button size="sm" variant="secondary" onClick={() => setAdding(true)}>
                  <IPlus className="h-4 w-4" /> Add student
                </Button>
              }
            >
              Students
            </SectionTitle>
            <div className="grid gap-3 sm:grid-cols-2">
              {kids.map((k) => {
                const ls = s.lessons.filter((l) => l.studentId === k.id && l.status !== "cancelled");
                const pairs = Array.from(new Set(ls.map((l) => `${DISCIPLINE[l.discipline]?.name} with ${teacherShort(s.teachers[l.teacherId])}`)));
                return (
                  <Card key={k.id}>
                    <div className="flex items-center gap-3">
                      <Avatar name={`${k.first} ${k.last}`} tone={k.id === "mia" ? 2 : 1} />
                      <div>
                        <p className="font-bold">
                          {k.first} {k.last}
                        </p>
                        <p className="text-[13.5px] text-ink-2">
                          Age {k.age} · {k.level}
                        </p>
                      </div>
                    </div>
                    <p className="mt-3 text-[14px] text-ink-2">{pairs.length ? pairs.join(", ") : "No lessons booked yet"}</p>
                  </Card>
                );
              })}
            </div>
          </section>

          <section id="payments">
            <SectionTitle>Payments</SectionTitle>
            <div className="space-y-2">
              {payments.map((p) => (
                <details key={p.id} className="group rounded-2xl bg-card ring-1 ring-line">
                  <summary className="flex cursor-pointer list-none items-center gap-3 p-4">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-paper text-ink-2">
                      <IReceipt className="h-5 w-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-bold">{p.description}</span>
                      <span className="text-[13px] text-ink-3">
                        {fmtStamp(p)} · {p.method}
                      </span>
                    </span>
                    <span className="font-display text-[22px] font-bold">
                      <Money value={p.total} />
                    </span>
                  </summary>
                  <ul className="space-y-1.5 px-4 pb-4 pl-[68px] text-[14px] text-ink-2">
                    {p.lines.map((l) => (
                      <li key={l.label} className="flex justify-between gap-4">
                        <span>{l.label}</span>
                        <span className="tabular-nums">
                          <Money value={l.amount} />
                        </span>
                      </li>
                    ))}
                    <li className="pt-1 text-[12.5px] text-ink-3">Receipt {p.id.toUpperCase()}</li>
                  </ul>
                </details>
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-4">
          <Card>
            <p className="font-display text-[22px] font-bold">Make-up policy</p>
            <ul className="mt-3 space-y-2.5 text-[14.5px] leading-snug">
              {[
                "Cancel at least 24 hours before a lesson and you keep a make-up to book later.",
                "Make-ups are booked from times your teacher has opened, in person or online.",
                "Cancellations with less than 24 hours' notice can't be made up.",
                "If a teacher cancels, you always get a make-up.",
                "Missed lessons become make-ups, not refunds or credits.",
              ].map((x) => (
                <li key={x} className="flex gap-2">
                  <ICheck className="mt-0.5 h-4 w-4 text-ok" />
                  {x}
                </li>
              ))}
            </ul>
          </Card>
          <Card>
            <p className="font-bold">Need help?</p>
            <p className="mt-1 text-[14px] text-ink-2">
              Call or WhatsApp CMK on {SCHOOL.phone}, or email {SCHOOL.email}.
            </p>
          </Card>
        </aside>
      </div>

      <AddStudentModal open={adding} onClose={() => setAdding(false)} />
    </>
  );
}

function AddStudentModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [f, setF] = useState({ first: "", last: "Mahlangu", age: "6", level: "Beginner" });
  const ok = f.first.trim() && f.last.trim() && Number(f.age) > 0;
  const add = () => {
    dispatch({ type: "addStudent", student: { familyId: PARENT_FAMILY, first: f.first.trim(), last: f.last.trim(), age: Number(f.age), level: f.level } });
    toast(`${f.first.trim()} added`);
    setF({ first: "", last: "Mahlangu", age: "6", level: "Beginner" });
    onClose();
  };
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add a student"
      sub="Children or adults in your family who'll have lessons."
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button disabled={!ok} onClick={add}>
            Add student
          </Button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="First name">
          <Input value={f.first} onChange={(e) => setF({ ...f, first: e.target.value })} autoFocus />
        </Field>
        <Field label="Last name">
          <Input value={f.last} onChange={(e) => setF({ ...f, last: e.target.value })} />
        </Field>
        <Field label="Age">
          <Input type="number" min={3} max={99} value={f.age} onChange={(e) => setF({ ...f, age: e.target.value })} />
        </Field>
        <Field label="Level">
          <Select value={f.level} onChange={(e) => setF({ ...f, level: e.target.value })}>
            {LEVELS.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </Select>
        </Field>
      </div>
    </Modal>
  );
}
