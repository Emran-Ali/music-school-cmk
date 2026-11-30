"use client";

import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { HOME, login, safeNext, useSession, type Role } from "@/lib/session";
import { IArrow, ILock } from "./icons";
import { Avatar, Button, Modal } from "./ui";

export const DEMO_ACCOUNTS: { role: Role; name: string; label: string; detail: string; does: string; tone: number }[] = [
  {
    role: "parent",
    name: "Thandi Mahlangu",
    label: "Parent or student",
    detail: "Mum of Kabelo (piano) and Amahle (guitar)",
    does: "Book and pay for lessons, move or cancel them, book make-ups, see practice tasks.",
    tone: 0,
  },
  {
    role: "teacher",
    name: "Ms Anneke van der Merwe",
    label: "Teacher",
    detail: "Piano, Pretoria studio and in-home",
    does: "See bookings, set weekly hours, handle make-ups and cancellations, set practice.",
    tone: 1,
  },
];

/** Big cards that log in to a demo account. */
export function DemoAccounts({ next, only }: { next?: string | null; only?: Role }) {
  const router = useRouter();
  const list = DEMO_ACCOUNTS.filter((a) => !only || a.role === only);
  return (
    <div className={`grid gap-4 ${list.length > 1 ? "md:grid-cols-2" : ""}`}>
      {list.map((a) => (
        <button
          key={a.role}
          onClick={() => {
            login(a.role);
            router.push(safeNext(next, a.role));
          }}
          className="group flex flex-col rounded-3xl bg-card p-6 text-left ring-1 ring-line transition-colors hover:ring-brand sm:p-7"
        >
          <span className="text-[14px] font-bold text-brand-ink">{a.label}</span>
          <span className="mt-4 flex items-center gap-3">
            <Avatar name={a.name} tone={a.tone} size={52} />
            <span>
              <span className="block font-display text-[25px] font-bold leading-tight">{a.name}</span>
              <span className="block text-[14.5px] text-ink-2">{a.detail}</span>
            </span>
          </span>
          <span className="mt-5 flex-1 text-[15px] leading-snug text-ink-2">{a.does}</span>
          <span className="mt-6 inline-flex items-center gap-2 text-[15px] font-bold text-brand-ink">
            Log in as {a.name.startsWith("Ms") ? a.name.split(" ").slice(0, 2).join(" ") : a.name.split(" ")[0]}
            <IArrow className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </span>
        </button>
      ))}
    </div>
  );
}

/**
 * Booking needs a parent login. Returns `go(path)` to call from a Book button, plus the modal to render.
 * Logged-in parents go straight through; everyone else is asked to log in first.
 */
export function useBookingGate() {
  const session = useSession();
  const router = useRouter();
  const [target, setTarget] = useState<string | null>(null);

  const go = (path: string) => {
    if (session === "parent") router.push(path);
    else setTarget(path);
  };

  const modal = (
    <Modal
      open={target !== null}
      onClose={() => setTarget(null)}
      title="Log in to book"
      sub="This is a demo, so there's no password. Log in with the demo parent account to carry on."
      footer={
        <>
          <Button variant="outline" onClick={() => setTarget(null)}>
            Not now
          </Button>
          <Button
            onClick={() => {
              login("parent");
              const path = target ?? HOME.parent;
              setTarget(null);
              router.push(safeNext(path, "parent"));
            }}
          >
            Log in as Thandi and book
          </Button>
        </>
      }
    >
      <div className="flex items-center gap-3 rounded-2xl bg-card p-4 ring-1 ring-line">
        <Avatar name="Thandi Mahlangu" tone={0} size={44} />
        <div>
          <p className="font-bold">Thandi Mahlangu</p>
          <p className="text-[14px] text-ink-2">Parent of Kabelo and Amahle · demo account</p>
        </div>
      </div>
      {session === "teacher" && (
        <p className="mt-3 text-[14px] text-ink-2">You're logged in as Ms Anneke (teacher). Lessons are booked from a parent account, so this switches you over.</p>
      )}
      <p className="mt-4 flex items-center gap-2 text-[13px] text-ink-3">
        <ILock className="h-4 w-4" />
        In the real app, families would sign in with their own email.
      </p>
    </Modal>
  );

  return { go, modal };
}

/* ---------- Demo notice on the landing page ---------- */

let dismissedThisLoad = false;
const noop = () => () => {};

/** Pops up once each time the site is loaded. */
export function DemoNotice() {
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const [dismissed, setDismissed] = useState(dismissedThisLoad);
  const close = () => {
    dismissedThisLoad = true;
    setDismissed(true);
  };
  return (
    <Modal
      open={mounted && !dismissed}
      onClose={close}
      plain
      title="Welcome"
      footer={
        <Button onClick={close}>
          Got it <IArrow className="h-4 w-4" />
        </Button>
      }
    >
      <p className="text-[16px] leading-relaxed text-ink">
        <span className="font-bold">Built by MVP Craft</span> · A demonstration prepared for CMK Music School. All names, bookings and payments shown are sample data.
      </p>
      <a
        href="https://mvpcraft.dev"
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 inline-block text-[15px] font-bold text-brand-ink underline decoration-brand-ink/30 underline-offset-4 hover:decoration-brand-ink"
      >
        mvpcraft.dev
      </a>
    </Modal>
  );
}
