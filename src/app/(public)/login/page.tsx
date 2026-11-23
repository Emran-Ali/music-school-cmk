"use client";

import { useSyncExternalStore } from "react";
import { DemoAccounts } from "@/components/auth";
import { ILock } from "@/components/icons";

const noop = () => () => {};

export default function LoginPage() {
  // Read ?next= on the client only (no Suspense boundary needed for a static page).
  const next = useSyncExternalStore(
    noop,
    () => new URLSearchParams(window.location.search).get("next"),
    () => null,
  );
  const wantsTeacher = next?.startsWith("/teacher");
  const wantsParent = next?.startsWith("/parent");

  return (
    <div className="mx-auto max-w-3xl pt-4 sm:pt-10">
      <h1 className="font-display text-[30px] font-bold leading-tight sm:text-[36px]">Log in</h1>
      <p className="mt-2 text-[16px] text-ink-2">
        {wantsParent ? "Log in as a parent to carry on." : wantsTeacher ? "Log in as a teacher to carry on." : "Pick a demo account to look around."}
      </p>
      <div className="mt-8">
        <DemoAccounts next={next} only={wantsParent ? "parent" : wantsTeacher ? "teacher" : undefined} />
      </div>
      <p className="mt-6 flex items-center gap-2 text-[13.5px] text-ink-3">
        <ILock className="h-4 w-4" />
        Demo app: no password needed. In the real app, families and teachers would sign in with their own email.
      </p>
    </div>
  );
}
