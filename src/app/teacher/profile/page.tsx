"use client";

import { useState } from "react";
import { IPlus, IX } from "@/components/icons";
import { TeacherProfileView } from "@/components/teacher-profile";
import { Button, Card, Chip, Field, Input, PageHeader, Segmented, Select, Textarea } from "@/components/ui";
import { DISCIPLINES, DISCIPLINE_GROUPS, LANGUAGES, PROGRAMS } from "@/lib/catalog";
import { ME_TEACHER } from "@/lib/seed";
import { dispatch, toast, useApp } from "@/lib/store";
import type { Teacher } from "@/lib/types";

const toggle = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

export default function TeacherProfilePage() {
  const s = useApp();
  const saved = s.teachers[ME_TEACHER];
  const [draft, setDraft] = useState<Teacher | null>(null);
  const [view, setView] = useState<"edit" | "preview">("edit");
  const [qual, setQual] = useState("");
  const [style, setStyle] = useState("");
  const t = draft ?? saved;
  const set = (patch: Partial<Teacher>) => setDraft({ ...t, ...patch });
  const dirty = draft !== null && JSON.stringify(draft) !== JSON.stringify(saved);
  const valid = t.first.trim() && t.last.trim() && t.headline.trim() && t.disciplines.length > 0;

  const save = () => {
    if (!draft) return;
    const { first, last, title, headline, bio, disciplines, programs, styles, languages, ages, yearsTeaching, qualifications } = draft;
    dispatch({
      type: "updateTeacher",
      teacherId: saved.id,
      patch: { first: first.trim(), last: last.trim(), title, headline: headline.trim(), bio, disciplines, programs, styles, languages, ages, yearsTeaching, qualifications },
    });
    setDraft(null);
    toast("Profile saved. Families see the update straight away.");
  };

  return (
    <>
      <PageHeader
        title="Profile"
        sub="This is what families see when they choose a teacher."
        actions={
          <>
            <div className="xl:hidden">
              <Segmented
                value={view}
                onChange={setView}
                options={[
                  { value: "edit", label: "Edit" },
                  { value: "preview", label: "Preview" },
                ]}
              />
            </div>
            <Button variant="outline" disabled={!dirty} onClick={() => setDraft(null)}>
              Discard
            </Button>
            <Button disabled={!dirty || !valid} onClick={save}>
              Save profile
            </Button>
          </>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className={view === "preview" ? "hidden xl:block" : ""}>
          <div className="space-y-4">
            <Card className="space-y-4">
              <p className="font-display text-[17px] font-bold">About you</p>
              <div className="grid gap-4 sm:grid-cols-[100px_1fr_1fr]">
                <Field label="Title">
                  <Select value={t.title} onChange={(e) => set({ title: e.target.value })}>
                    {["Ms", "Mr", "Mrs", "Miss", "Dr", "Mx"].map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </Select>
                </Field>
                <Field label="First name">
                  <Input value={t.first} onChange={(e) => set({ first: e.target.value })} />
                </Field>
                <Field label="Last name">
                  <Input value={t.last} onChange={(e) => set({ last: e.target.value })} />
                </Field>
              </div>
              <Field label="Headline" hint="One line under your name.">
                <Input value={t.headline} maxLength={80} onChange={(e) => set({ headline: e.target.value })} />
              </Field>
              <Field label="Bio" hint={`${t.bio.length} / 600`}>
                <Textarea value={t.bio} maxLength={600} rows={6} onChange={(e) => set({ bio: e.target.value })} />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Ages you teach">
                  <Input value={t.ages} onChange={(e) => set({ ages: e.target.value })} />
                </Field>
                <Field label="Years teaching">
                  <Input type="number" min={0} max={60} value={t.yearsTeaching} onChange={(e) => set({ yearsTeaching: Number(e.target.value) })} />
                </Field>
              </div>
            </Card>

            <Card className="space-y-4">
              <p className="font-display text-[17px] font-bold">What you teach</p>
              {DISCIPLINE_GROUPS.map((g) => (
                <div key={g}>
                  <p className="mb-2 text-[13px] font-bold text-ink-3">{g === "Keys" ? "Piano" : g === "Voice" ? "Singing" : g}</p>
                  <div className="flex flex-wrap gap-2">
                    {DISCIPLINES.filter((d) => d.group === g).map((d) => (
                      <Chip key={d.id} on={t.disciplines.includes(d.id)} onClick={() => set({ disciplines: toggle(t.disciplines, d.id) })}>
                        {d.name}
                      </Chip>
                    ))}
                  </div>
                </div>
              ))}
              {t.disciplines.length === 0 && <p className="text-[13px] text-brand-red">Pick at least one instrument.</p>}
            </Card>

            <Card className="space-y-4">
              <p className="font-display text-[17px] font-bold">Programs and styles</p>
              <div className="flex flex-wrap gap-2">
                {PROGRAMS.map((p) => (
                  <Chip key={p.id} on={t.programs.includes(p.id)} onClick={() => set({ programs: toggle(t.programs, p.id) })}>
                    {p.name}
                  </Chip>
                ))}
              </div>
              <div>
                <p className="mb-2 text-[13.5px] font-bold text-ink-2">Styles</p>
                <TagEditor items={t.styles} value={style} setValue={setStyle} onChange={(styles) => set({ styles })} placeholder="Add a style, e.g. Jazz" />
              </div>
            </Card>

            <Card className="space-y-4">
              <p className="font-display text-[17px] font-bold">Languages</p>
              <div className="flex flex-wrap gap-2">
                {LANGUAGES.map((l) => (
                  <Chip key={l} on={t.languages.includes(l)} onClick={() => set({ languages: toggle(t.languages, l) })}>
                    {l}
                  </Chip>
                ))}
              </div>
            </Card>

            <Card className="space-y-3">
              <p className="font-display text-[17px] font-bold">Qualifications</p>
              <TagEditor items={t.qualifications} value={qual} setValue={setQual} onChange={(qualifications) => set({ qualifications })} placeholder="Add a qualification" list />
            </Card>
          </div>
        </div>

        <div className={view === "edit" ? "hidden xl:block" : ""}>
          <div className="xl:sticky xl:top-24">
            <p className="mb-2 text-[13.5px] font-bold text-ink-3">Preview, as families see it</p>
            <div className="pointer-events-none">
              <TeacherProfileView teacher={t} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function TagEditor({
  items,
  onChange,
  value,
  setValue,
  placeholder,
  list,
}: {
  items: string[];
  onChange: (v: string[]) => void;
  value: string;
  setValue: (v: string) => void;
  placeholder: string;
  list?: boolean;
}) {
  const add = () => {
    const v = value.trim();
    if (!v || items.includes(v)) return;
    onChange([...items, v]);
    setValue("");
  };
  return (
    <div>
      <div className={list ? "space-y-1.5" : "flex flex-wrap gap-2"}>
        {items.map((x) => (
          <span key={x} className={list ? "flex items-center justify-between gap-2 rounded-xl bg-paper px-3 py-2 text-[14.5px]" : "inline-flex h-9 items-center gap-1 rounded-full bg-paper pl-3.5 pr-1.5 text-[14px] font-bold"}>
            {x}
            <button onClick={() => onChange(items.filter((i) => i !== x))} aria-label={`Remove ${x}`} className="flex h-7 w-7 items-center justify-center rounded-full text-ink-3 hover:bg-black/[0.06] hover:text-ink">
              <IX className="h-4 w-4" />
            </button>
          </span>
        ))}
      </div>
      <div className="mt-2 flex gap-2">
        <Input
          value={value}
          placeholder={placeholder}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
        />
        <Button variant="outline" onClick={add} aria-label="Add">
          <IPlus className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
