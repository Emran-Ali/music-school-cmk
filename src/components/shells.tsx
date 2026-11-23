"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { teacherName } from "@/lib/catalog";
import { PARENT_FAMILY, ME_TEACHER } from "@/lib/seed";
import { HOME, justLoggedOut, login, logout, useSession, type Role } from "@/lib/session";
import { dispatch, toast, useApp } from "@/lib/store";
import { TODAY, fmtDayLong, fmtStamp, termWeek } from "@/lib/time";
import { IBell, ICalendar, IClock, IHome, INote, IRefresh, ISwap, IUser, IUsers, IX } from "./icons";
import { Avatar, ButtonLink, Toaster, Wordmark, cx } from "./ui";

type NavItem = { href: string; label: string; short?: string; icon: (p: { className?: string }) => ReactNode; exact?: boolean };

const NAV: Record<Role, NavItem[]> = {
  parent: [
    { href: "/parent", label: "Home", icon: IHome, exact: true },
    { href: "/teachers", label: "Find a teacher", short: "Teachers", icon: IUsers },
    { href: "/parent/lessons", label: "Lessons", icon: ICalendar },
    { href: "/parent/practice", label: "Practice corner", short: "Practice", icon: INote },
    { href: "/parent/profile", label: "Profile", icon: IUser },
  ],
  teacher: [
    { href: "/teacher", label: "Dashboard", short: "Home", icon: IHome, exact: true },
    { href: "/teacher/bookings", label: "Bookings", icon: ICalendar },
    { href: "/teacher/schedule", label: "Schedule", icon: IClock },
    { href: "/teacher/practice", label: "Practice corner", short: "Practice", icon: INote },
    { href: "/teacher/profile", label: "Profile", icon: IUser },
  ],
};

function useActive() {
  const path = usePathname();
  return (n: NavItem) => (n.exact ? path === n.href : path === n.href || path.startsWith(`${n.href}/`));
}

function HomeLink({ size = "md" }: { size?: "sm" | "md" }) {
  return (
    <Link href="/" aria-label="Melody Land Music School home" className="shrink-0">
      <Wordmark size={size} />
    </Link>
  );
}

function usePopover() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);
  return { open, setOpen, ref };
}

const popCls = "sheet-up absolute right-0 top-12 z-40 overflow-hidden rounded-2xl bg-card shadow-[0_20px_50px_-12px_rgba(40,20,10,0.3)] ring-1 ring-line";

/* ---------- Notifications ---------- */

function NoticeBell({ to }: { to: string }) {
  const s = useApp();
  const { open, setOpen, ref } = usePopover();
  const list = s.notices.filter((n) => n.to === to);
  const unread = list.filter((n) => !n.read).length;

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
        <div className={cx(popCls, "w-[min(380px,calc(100vw-24px))]")}>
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

/* ---------- Account menu (switch demo account, reset data, log out) ---------- */

function AccountMenu({ role }: { role: Role }) {
  const s = useApp();
  const router = useRouter();
  const { open, setOpen, ref } = usePopover();
  const name = role === "parent" ? s.families[PARENT_FAMILY].parent : teacherName(s.teachers[ME_TEACHER]);
  const tone = role === "parent" ? 0 : s.teachers[ME_TEACHER].tone;
  const other: Role = role === "parent" ? "teacher" : "parent";
  const item = "flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[14.5px] font-bold hover:bg-black/[0.04]";

  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen(!open)} className="flex items-center gap-2 rounded-full py-1 pl-1 pr-1 hover:bg-black/[0.05] sm:pr-3" aria-label="Account menu">
        <Avatar name={name} tone={tone} size={34} />
        <span className="hidden text-[14px] font-bold sm:block">{role === "parent" ? name.split(" ")[0] : name.replace(` ${s.teachers[ME_TEACHER].last}`, "")}</span>
      </button>
      {open && (
        <div className={cx(popCls, "w-72 p-2")}>
          <div className="px-3 pb-2 pt-2">
            <p className="text-[14.5px] font-bold">{name}</p>
            <p className="text-[13px] text-ink-3">{role === "parent" ? "Parent account" : "Teacher account"} · demo</p>
          </div>
          <div className="my-1 h-px bg-line" />
          <button
            className={item}
            onClick={() => {
              setOpen(false);
              login(other);
              router.push(HOME[other]);
            }}
          >
            <ISwap className="h-4.5 w-4.5 text-ink-2" />
            Switch to {other === "teacher" ? "teacher (Ms Sophie)" : "parent (Sarah)"}
          </button>
          <button
            className={item}
            onClick={() => {
              dispatch({ type: "reset" });
              toast("Demo data reset");
              setOpen(false);
              router.push(HOME[role]);
            }}
          >
            <IRefresh className="h-4.5 w-4.5 text-ink-2" />
            Reset demo data
          </button>
          <button
            className={item}
            onClick={() => {
              setOpen(false);
              logout();
              router.push("/");
            }}
          >
            <IX className="h-4.5 w-4.5 text-ink-2" />
            Log out
          </button>
        </div>
      )}
    </div>
  );
}

/* ---------- Logged-in app shell: top bar + sidebar (desktop) or bottom tabs (phone) ---------- */

export function AppShell({ role, children }: { role: Role; children: ReactNode }) {
  const session = useSession();
  const router = useRouter();
  const path = usePathname();
  const isActive = useActive();
  const s = useApp();

  // Only the matching demo account can see this panel.
  useEffect(() => {
    if (session === "loading" || session === role) return;
    if (session === null) router.replace(justLoggedOut() ? "/" : `/login?next=${encodeURIComponent(path)}`);
    else router.replace(HOME[session]);
  }, [session, role, path, router]);

  if (session !== role) return <div className="min-h-screen" />;

  const me =
    role === "parent"
      ? { name: s.families[PARENT_FAMILY].parent, sub: "Parent account", tone: 0 }
      : { name: teacherName(s.teachers[ME_TEACHER]), sub: "Teacher", tone: s.teachers[ME_TEACHER].tone };
  const nav = NAV[role];

  return (
    <div className="min-h-screen">
      <header className="fixed inset-x-0 top-0 z-30 h-16 bg-card">
        <div className="flex h-full items-center gap-6 px-4 sm:px-6">
          <div className="lg:w-[216px]">
            <HomeLink />
          </div>
          <p className="hidden text-[14px] text-ink-2 md:block">
            {fmtDayLong(TODAY)} · Term 4, Week {termWeek(TODAY)}
          </p>
          <div className="ml-auto flex items-center gap-1.5">
            {role === "parent" && (
              <ButtonLink href="/teachers" size="sm" className="mr-1 hidden sm:inline-flex">
                Book a lesson
              </ButtonLink>
            )}
            <NoticeBell to={role === "parent" ? `f:${PARENT_FAMILY}` : `t:${ME_TEACHER}`} />
            <AccountMenu role={role} />
          </div>
        </div>
      </header>

      <aside className="fixed bottom-0 left-0 top-16 z-20 hidden w-64 flex-col bg-card px-4 pb-6 pt-4 lg:flex">
        <div className="flex items-center gap-3 rounded-2xl bg-paper p-3">
          <Avatar name={me.name} tone={me.tone} size={40} />
          <div className="min-w-0">
            <p className="truncate text-[14.5px] font-bold">{me.name}</p>
            <p className="truncate text-[12.5px] text-ink-3">{me.sub}</p>
          </div>
        </div>
        <nav className="mt-5 space-y-1">
          {nav.map((n) => {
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
        <p className="mt-auto px-2 text-[12.5px] leading-snug text-ink-3">Demo app. Teachers, families, bookings and payments are made up.</p>
      </aside>

      <main className="pt-16 lg:pl-64">
        <div className="mx-auto max-w-6xl px-4 pb-28 pt-6 sm:px-6 lg:px-10 lg:pb-16 lg:pt-8">{children}</div>
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-30 bg-card/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_-16px_rgba(40,20,10,0.25)] backdrop-blur lg:hidden">
        <div className="mx-auto grid max-w-md grid-cols-5">
          {nav.map((n) => {
            const on = isActive(n);
            const Icon = n.icon;
            return (
              <Link key={n.href} href={n.href} className={cx("flex h-16 flex-col items-center justify-center gap-1 text-[11.5px] font-bold", on ? "text-brand" : "text-ink-3")}>
                <span className={cx("flex h-7 w-12 items-center justify-center rounded-full", on && "bg-brand-soft")}>
                  <Icon className="h-5 w-5" />
                </span>
                {n.short ?? n.label}
              </Link>
            );
          })}
        </div>
      </nav>
      <Toaster />
    </div>
  );
}

/* ---------- Public shell (home, teachers, login) ---------- */

export function PublicShell({ children }: { children: ReactNode }) {
  const session = useSession();
  const path = usePathname();
  const links = [{ href: "/teachers", label: "Teachers" }];

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 bg-card/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-8 px-4 sm:px-6">
          <HomeLink />
          <nav className="flex items-center gap-1">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={cx(
                  "inline-flex h-10 items-center rounded-xl px-3.5 text-[14.5px] font-bold transition-colors",
                  path === l.href || path.startsWith(`${l.href}/`) ? "bg-brand-soft text-brand" : "text-ink-2 hover:bg-black/[0.04] hover:text-ink",
                )}
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            {session === null && path !== "/login" && (
              <ButtonLink href="/login" variant="outline" size="sm">
                Log in
              </ButtonLink>
            )}
            {session === "parent" && (
              <ButtonLink href="/parent" size="sm">
                My dashboard
              </ButtonLink>
            )}
            {session === "teacher" && (
              <ButtonLink href="/teacher" size="sm">
                Teacher dashboard
              </ButtonLink>
            )}
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-16 pt-6 sm:px-6 md:pt-8">{children}</main>
      <Toaster />
    </div>
  );
}
