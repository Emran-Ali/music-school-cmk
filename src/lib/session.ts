"use client";

import { useSyncExternalStore } from "react";

/** Demo login. No passwords: you pick a demo account and it's remembered in this browser. */
export type Role = "parent" | "teacher";
export type SessionState = Role | null | "loading";

const KEY = "melodyland-session";
let role: Role | null | undefined;
let loggedOut = false;
const listeners = new Set<() => void>();

function read(): Role | null {
  try {
    const v = window.localStorage.getItem(KEY);
    return v === "parent" || v === "teacher" ? v : null;
  } catch {
    return null;
  }
}

function emit() {
  listeners.forEach((l) => l());
}

export function login(r: Role) {
  role = r;
  loggedOut = false;
  try {
    window.localStorage.setItem(KEY, r);
  } catch {
    // Storage blocked: the session lasts until the page reloads.
  }
  emit();
}

export function logout() {
  role = null;
  loggedOut = true;
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    // ignore
  }
  emit();
}

/** True right after the user chose "Log out", so panels send them home instead of to the login page. */
export function justLoggedOut() {
  return loggedOut;
}

export function useSession(): SessionState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => {
      if (role === undefined) role = read();
      return role;
    },
    () => "loading" as const,
  );
}

export const HOME: Record<Role, string> = { parent: "/parent", teacher: "/teacher" };

/** Only follow a "next" link that belongs to the role that just logged in. */
export function safeNext(next: string | null | undefined, r: Role) {
  if (next && next.startsWith(HOME[r])) return next;
  return HOME[r];
}
