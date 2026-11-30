"use client";

import Link from "next/link";
import { useState } from "react";
import { useBookingGate } from "@/components/auth";
import { ISearch } from "@/components/icons";
import { Avatar, Button, ButtonLink, Chip, EmptyState, Input, PageHeader, PlaceTag, Tag } from "@/components/ui";
import { DISCIPLINE, DISCIPLINE_GROUPS, placeName, teacherName } from "@/lib/catalog";
import { teacherPlaces } from "@/lib/logic";
import { useApp } from "@/lib/store";
import type { Place } from "@/lib/types";

const GROUP_LABEL: Record<string, string> = { Keys: "Piano", Voice: "Singing" };
const PLACE_FILTERS: Place[] = ["castle-hill", "dural", "woodcroft", "online"];

export default function TeachersPage() {
  const s = useApp();
  const [group, setGroup] = useState<string>("all");
  const [place, setPlace] = useState<Place | "all">("all");
  const [q, setQ] = useState("");
  const gate = useBookingGate();

  const list = Object.values(s.teachers).filter((t) => {
    if (group !== "all" && !t.disciplines.some((d) => DISCIPLINE[d]?.group === group)) return false;
    if (place !== "all" && !teacherPlaces(s, t.id).includes(place)) return false;
    if (q.trim()) {
      const hay = [teacherName(t), t.headline, ...t.disciplines.map((d) => DISCIPLINE[d]?.name), ...t.languages, ...t.styles].join(" ").toLowerCase();
      if (!hay.includes(q.trim().toLowerCase())) return false;
    }
    return true;
  });

  return (
    <>
      <PageHeader title="Our teachers" sub="Tertiary-trained, experienced teachers across Castle Hill, Dural, Woodcroft and online." />

      <div className="space-y-3">
        <div className="relative max-w-md">
          <ISearch className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-3" />
          <Input placeholder="Search by name, instrument or language" value={q} onChange={(e) => setQ(e.target.value)} className="pl-11" />
        </div>
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
          <Chip on={group === "all"} onClick={() => setGroup("all")}>
            All instruments
          </Chip>
          {DISCIPLINE_GROUPS.map((g) => (
            <Chip key={g} on={group === g} onClick={() => setGroup(group === g ? "all" : g)}>
              {GROUP_LABEL[g] ?? g}
            </Chip>
          ))}
        </div>
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
          <Chip on={place === "all"} onClick={() => setPlace("all")}>
            Any location
          </Chip>
          {PLACE_FILTERS.map((p) => (
            <Chip key={p} on={place === p} onClick={() => setPlace(place === p ? "all" : p)}>
              {placeName(p)}
            </Chip>
          ))}
        </div>
      </div>

      <p className="mb-3 mt-6 text-[14px] text-ink-2">
        {list.length} {list.length === 1 ? "teacher" : "teachers"}
      </p>

      {list.length === 0 ? (
        <EmptyState title="No teachers match" text="Try another instrument or location." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((t) => (
            <article key={t.id} className="flex flex-col rounded-2xl bg-card p-5 ring-1 ring-line">
              <Link href={`/teachers/${t.id}`} className="flex items-center gap-3">
                <Avatar name={teacherName(t)} tone={t.tone} size={52} />
                <div className="min-w-0">
                  <p className="font-display text-[22px] font-bold leading-tight hover:text-brand-ink">{teacherName(t)}</p>
                  <p className="mt-0.5 line-clamp-2 text-[13.5px] leading-snug text-ink-2">{t.headline}</p>
                </div>
              </Link>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {t.disciplines.slice(0, 4).map((d) => (
                  <Tag key={d} tone="brand">
                    {DISCIPLINE[d]?.name}
                  </Tag>
                ))}
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {teacherPlaces(s, t.id).map((p) => (
                  <PlaceTag key={p} place={p} size="sm" />
                ))}
              </div>
              <p className="mt-3 flex-1 text-[13.5px] text-ink-3">
                {t.languages.length > 1 ? `Lessons in ${t.languages.join(" or ")}` : `${t.yearsTeaching} years teaching`} · Ages {t.ages}
              </p>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <ButtonLink href={`/teachers/${t.id}`} variant="outline">
                  Profile
                </ButtonLink>
                <Button onClick={() => gate.go(`/parent/book/${t.id}`)}>Book</Button>
              </div>
            </article>
          ))}
        </div>
      )}
      {gate.modal}
    </>
  );
}
