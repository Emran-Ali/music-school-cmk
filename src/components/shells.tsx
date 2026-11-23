"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { teacherName } from "@/lib/catalog";
import { PARENT_FAMILY, ME_TEACHER } from "@/lib/seed";
import { dispatch, toast, useApp } from "@/lib/store";
import { TODAY, fmtDayLong, fmtStamp, termWeek } from "@/lib/time";
import {
  IBell,
  IBook,
  ICalendar,
  IClock,
  IHome,
  INote,
  IRefresh,
  ISwap,
  IUser,
  IUsers,
} from "./icons";
import { Avatar, Toaster, Wordmark, cx } from "./ui";

type NavItem = { href: string; label: string; icon: (p: { className?: string }) => ReactNode; exact?: boolean };

const PARENT_NAV: NavItem[] = [
  { href: "/parent", label: "Home", icon: IHome, exact: true },
  { href: "/parent/teachers", label: "Teachers", icon: IUsers },
  { href: "/parent/lessons", label: "Lessons", icon: ICalendar },
  { href: "/parent/practice", label: "Practice", icon: INote },
  { href: "/parent/profile", label: "Profile", icon: IUser },
];

const TEACHER_NAV: NavItem[] = [
  { href: "/teacher", label: "Dashboard", icon: IHome, exact: true },
  { href: "/teacher/bookings", label: "Bookings", icon: ICalendar },
  { href: "/teacher/schedule", label: "Schedule", icon: IClock },
  { href: "/teacher/practice", label: "Practice corner", icon: INote },
  { href: "/teacher/profile", label: "Profile", icon: IUser },
];

function useActive() {
  const path = usePathname();
  return (n: NavItem) => (n.exact ? path === n.href : path === n.href || path.startsWith(`${n.href}/`));
}

/* ---------- Notifications ---------- */

function NoticeBell({ to }: { to: string }) {
  const s = useApp();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const list = s.notices.filter((n) => n.to === to);
  const unread = list.filter((n) => !n.read).length;

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        aria-label={`Notifications${unread ? `, ${unread} new` : ""}`}
        onClick={() => {
          setOpen(!open);
          if (!open && unread) setTimeout(() => dispatch({ type: "readNotices", to }), 1500);
        }}
        className="relative flex h-10 w-10 items-center justify-center rounded-full text-ink-2 hover:bg-black/[0.05] hover:text-ink"
      >
        <IBell />
        {unread > 0 && (
          <span className="absolute right-1 top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-brand px-1 text-[11px] font-bold text-white">
            {unread}
          </span>
        )}
      </button>
      {open && (
        <div className="sheet-up absolute right-0 top-12 z-40 w-[min(380px,calc(100vw-24px))] overflow-hidden rounded-2xl bg-card shadow-[0_20px_50px_-12px_rgba(40,20,10,0.3)] ring-1 ring-line">
          <p className="px-4 pb-2 pt-4 font-display text-[17px] font-bold">Notifications</p>
          <div className="max-h-[420px] overflow-y-auto pb-2">
            {list.length === 0 && <p className="px-4 py-6 text-[14px] text-ink-3">Nothing yet.</p>}
            {list.slice(0, 20).map((n) => {
              const body = (
                <>
                  <span className={cx("mt-1.5 h-2 w-2 shrink-0 rounded-full", n.read ? "bg-transparent" : "bg-brand")} />
                  <span className="min-w-0">
                    <span className="block text-[14px] leading-snug">{n.text}</span>
                    <span className="mt-0.5 block text-[12.5px] text-ink-3">{fmtStamp(n)}</span>
                  </span>
                </>
              );
              return n.href ? (
                <Link key={n.id} href={n.href} onClick={() => setOpen(false)} className="flex gap-3 px-4 py-2.5 hover:bg-black/[0.03]">
                  {body}
                </Link>
              ) : (
                <div key={n.id} className="flex gap-3 px-4 py-2.5">
                  {body}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- Demo menu (switch role, reset data) ---------- */

function DemoMenu({ role }: { role: "parent" | "teacher" }) {
  const s = useApp();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const name = role === "parent" ? s.families[PARENT_FAMILY].parent : teacherName(s.teachers[ME_TEACHER]);
  const tone = role === "parent" ? 0 : s.teachers[ME_TEACHER].tone;

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen(!open)} className="flex items-center gap-2 rounded-full py-1 pl-1 pr-1 hover:bg-black/[0.05] sm:pr-3" aria-label="Account and demo options">
        <Avatar name={name} tone={tone} size={34} />
        <span className="hidden text-[14px] font-bold sm:block">{role === "parent" ? name.split(" ")[0] : name.replace(" Tran", "")}</span>
      </button>
      {open && (
        <div className="sheet-up absolute right-0 top-12 z-40 w-72 overflow-hidden rounded-2xl bg-card p-2 shadow-[0_20px_50px_-12px_rgba(40,20,10,0.3)] ring-1 ring-line">
          <div className="px-3 pb-2 pt-2">
            <p className="text-[14.5px] font-bold">{name}</p>
            <p className="text-[13px] text-ink-3">{role === "parent" ? "Parent account" : "Teacher account"}</p>
          </div>
          <div className="my-1 h-px bg-line" />
          <p className="px-3 pb-1 pt-2 text-[12px] font-bold text-ink-3">Demo</p>
          <Link
            href={role === "parent" ? "/teacher" : "/parent"}
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[14.5px] font-bold hover:bg-black/[0.04]"
          >
            <ISwap className="h-4.5 w-4.5 text-ink-2" />
            Switch to {role === "parent" ? "teacher (Ms Sophie)" : "parent (Sarah)"}
          </Link>
          <button
            onClick={() => {
              dispatch({ type: "reset" });
              toast("Demo data reset");
              setOpen(false);
              router.push(role === "parent" ? "/parent" : "/teacher");
            }}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[14.5px] font-bold hover:bg-black/[0.04]"
          >
            <IRefresh className="h-4.5 w-4.5 text-ink-2" />
            Reset demo data
          </button>
          <Link href="/" onClick={() => setOpen(false)} className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[14.5px] font-bold hover:bg-black/[0.04]">
            <IBook className="h-4.5 w-4.5 text-ink-2" />
            Back to start
          </Link>
        </div>
      )}
    </div>
  );
}

/* ---------- Parent shell ---------- */

export function ParentShell({ children }: { children: ReactNode }) {
  const isActive = useActive();
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 bg-card/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-8 px-4 sm:px-6">
          <Link href="/parent" aria-label="Home">
            <Wordmark />
          </Link>
          <nav className="hidden items-center gap-1 md:flex">
            {PARENT_NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className={cx(
                  "inline-flex h-10 items-center rounded-xl px-3.5 text-[14.5px] font-bold transition-colors",
                  isActive(n) ? "bg-brand-soft text-brand" : "text-ink-2 hover:bg-black/[0.04] hover:text-ink",
                )}
              >
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1">
            <NoticeBell to={`f:${PARENT_FAMILY}`} />
            <DemoMenu role="parent" />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-28 pt-6 sm:px-6 md:pb-16 md:pt-8">{children}</main>

      <nav className="fixed inset-x-0 bottom-0 z-30 bg-card/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_-16px_rgba(40,20,10,0.25)] backdrop-blur md:hidden">
        <div className="mx-auto grid max-w-md grid-cols-5">
          {PARENT_NAV.map((n) => {
            const on = isActive(n);
            const Icon = n.icon;
            return (
              <Link key={n.href} href={n.href} className={cx("flex h-16 flex-col items-center justify-center gap-1 text-[11.5px] font-bold", on ? "text-brand" : "text-ink-3")}>
                <span className={cx("flex h-7 w-12 items-center justify-center rounded-full", on && "bg-brand-soft")}>
                  <Icon className="h-5 w-5" />
                </span>
                {n.label}
              </Link>
            );
          })}
        </div>
      </nav>
      <Toaster />
    </div>
  );
}

/* ---------- Teacher shell ---------- */

export function TeacherShell({ children }: { children: ReactNode }) {
  const s = useApp();
  const isActive = useActive();
  const t = s.teachers[ME_TEACHER];

  return (
    <div className="min-h-screen">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-card px-4 py-6 lg:flex">
        <Link href="/teacher" className="px-2">
          <Wordmark />
        </Link>
        <div className="mt-8 flex items-center gap-3 rounded-2xl bg-paper p-3">
          <Avatar name={teacherName(t)} tone={t.tone} size={40} />
          <div className="min-w-0">
            <p className="truncate text-[14.5px] font-bold">{teacherName(t)}</p>
            <p className="truncate text-[12.5px] text-ink-3">Teacher</p>
          </div>
        </div>
        <nav className="mt-6 space-y-1">
          {TEACHER_NAV.map((n) => {
            const Icon = n.icon;
            const on = isActive(n);
            return (
              <Link
                key={n.href}
                href={n.href}
                className={cx(
                  "flex h-11 items-center gap-3 rounded-xl px-3 text-[14.5px] font-bold transition-colors",
                  on ? "bg-brand-soft text-brand" : "text-ink-2 hover:bg-black/[0.04] hover:text-ink",
                )}
              >
                <Icon className="h-5 w-5" />
                {n.label}
              </Link>
            );
          })}
        </nav>
        <p className="mt-auto px-2 text-[12.5px] leading-snug text-ink-3">Demo app. Families, students and bookings are made up.</p>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 bg-paper/95 backdrop-blur">
          <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6 lg:px-10">
            <Link href="/teacher" className="lg:hidden">
              <Wordmark size="sm" />
            </Link>
            <p className="hidden text-[14px] text-ink-2 lg:block">
              {fmtDayLong(TODAY)} · Term 4, Week {termWeek(TODAY)}
            </p>
            <div className="ml-auto flex items-center gap-1">
              <NoticeBell to={`t:${ME_TEACHER}`} />
              <DemoMenu role="teacher" />
            </div>
          </div>
          <nav className="no-scrollbar flex gap-1 overflow-x-auto px-4 pb-3 sm:px-6 lg:hidden">
            {TEACHER_NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className={cx(
                  "inline-flex h-9 shrink-0 items-center rounded-full px-3.5 text-[14px] font-bold",
                  isActive(n) ? "bg-brand text-white" : "bg-card text-ink-2 ring-1 ring-line",
                )}
              >
                {n.label}
              </Link>
            ))}
          </nav>
        </header>
        <main className="mx-auto max-w-6xl px-4 pb-16 pt-4 sm:px-6 lg:px-10 lg:pt-6">{children}</main>
      </div>
      <Toaster />
    </div>
  );
}
