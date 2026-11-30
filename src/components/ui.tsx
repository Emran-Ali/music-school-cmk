"use client";

import Image from "next/image";
import Link from "next/link";
import { createPortal } from "react-dom";
import { useEffect, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { money, placeName } from "@/lib/catalog";
import { initials } from "@/lib/logic";
import { useToasts } from "@/lib/store";
import type { Lesson, Place } from "@/lib/types";
import { IBack, ICheck, IHome, IVideo, IX } from "./icons";

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

/* ---------- Brand ---------- */

/** CMK emblem + name. `on` is the surface it sits on: the emblem and type are ivory on dark, black ink on light. */
export function Wordmark({ size = "md", on = "dark", className }: { size?: "sm" | "md" | "lg"; on?: "dark" | "light"; className?: string }) {
  const s = { sm: [40, "text-[22px]"], md: [48, "text-[26px]"], lg: [72, "text-[36px]"] }[size] as [number, string];
  return (
    <span className={cx("inline-flex items-center gap-2.5 leading-none", className)}>
      <Image src="/brand/emblem.png" alt="" width={s[0]} height={Math.round((s[0] * 571) / 883)} className="shrink-0" loading="eager" />
      <span className={cx("font-display tracking-[0.01em]", s[1], on === "dark" ? "text-parchment" : "text-ink")}>CMK Music School</span>
    </span>
  );
}

/* ---------- Buttons ---------- */

type Variant = "primary" | "secondary" | "ghost" | "outline" | "danger";
type Size = "lg" | "md" | "sm";
const VARIANT: Record<Variant, string> = {
  primary: "bg-brand text-on-brand hover:bg-brand-hover disabled:bg-line-strong disabled:text-ink-2",
  secondary: "bg-brand-soft text-brand-ink hover:bg-[#f1dcae] disabled:opacity-50",
  ghost: "text-brand-ink hover:bg-brand-soft disabled:opacity-40",
  outline: "bg-card text-ink ring-1 ring-inset ring-line-strong hover:bg-black/[0.03] disabled:opacity-50",
  danger: "bg-card text-brand-red ring-1 ring-inset ring-brand-line hover:bg-brand-soft disabled:opacity-50",
};
const SIZE: Record<Size, string> = {
  lg: "h-12 rounded-xl px-5 text-[15.5px]",
  md: "h-10 rounded-xl px-4 text-[14.5px]",
  sm: "h-8 rounded-lg px-3 text-[13px]",
};

export function Button({
  variant = "primary",
  size = "md",
  full,
  className,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size; full?: boolean }) {
  return (
    <button
      type="button"
      {...rest}
      className={cx("inline-flex shrink-0 items-center justify-center gap-2 font-bold transition-colors", VARIANT[variant], SIZE[size], full && "w-full", className)}
    />
  );
}

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  full,
  className,
  children,
}: {
  href: string;
  variant?: Variant;
  size?: Size;
  full?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link href={href} className={cx("inline-flex shrink-0 items-center justify-center gap-2 font-bold transition-colors", VARIANT[variant], SIZE[size], full && "w-full", className)}>
      {children}
    </Link>
  );
}

/* ---------- Surfaces ---------- */

export function Card({ children, className, pad = true }: { children: ReactNode; className?: string; pad?: boolean }) {
  return <div className={cx("rounded-2xl bg-card ring-1 ring-line", pad && "p-5", className)}>{children}</div>;
}

export function PageHeader({
  title,
  sub,
  actions,
  back,
}: {
  title: ReactNode;
  sub?: ReactNode;
  actions?: ReactNode;
  back?: { href: string; label: string };
}) {
  return (
    <div className="mb-6">
      {back && (
        <Link href={back.href} className="-ml-1 mb-3 inline-flex items-center gap-1 text-[14px] font-bold text-ink-2 hover:text-brand-ink">
          <IBack className="h-4 w-4" />
          {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-display text-[30px] font-bold leading-tight sm:text-[34px]">{title}</h1>
          {sub && <p className="mt-1 text-[15px] text-ink-2">{sub}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
}

export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="-ml-1 mb-4 inline-flex items-center gap-1 text-[14px] font-bold text-ink-2 hover:text-brand-ink">
      <IBack className="h-4 w-4" />
      {label}
    </Link>
  );
}

export function SectionTitle({ children, action, className }: { children: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cx("mb-3 flex items-center justify-between gap-3", className)}>
      <h2 className="font-display text-[22px] font-bold">{children}</h2>
      {action}
    </div>
  );
}

export function EmptyState({ title, text, action, icon }: { title: string; text?: string; action?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-2xl bg-black/[0.025] px-6 py-10 text-center">
      {icon && <div className="mb-3 text-ink-3">{icon}</div>}
      <p className="font-bold">{title}</p>
      {text && <p className="mt-1 max-w-sm text-[14.5px] text-ink-2">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Stat({ label, value, sub, href }: { label: string; value: ReactNode; sub?: ReactNode; href?: string }) {
  const body = (
    <>
      <p className="text-[13.5px] font-bold text-ink-2">{label}</p>
      <p className="mt-1.5 font-display text-[34px] font-bold leading-none">{value}</p>
      {sub && <p className="mt-2 text-[13px] text-ink-3">{sub}</p>}
    </>
  );
  return href ? (
    <Link href={href} className="block rounded-2xl bg-card p-5 ring-1 ring-line transition-colors hover:ring-line-strong">
      {body}
    </Link>
  ) : (
    <div className="rounded-2xl bg-card p-5 ring-1 ring-line">{body}</div>
  );
}

/* ---------- Tags ---------- */

type Tone = "brand" | "solid" | "neutral" | "muted" | "ok" | "warn";
const TONE: Record<Tone, string> = {
  brand: "bg-brand-soft text-brand-ink",
  solid: "bg-brand text-on-brand",
  neutral: "bg-card text-ink ring-1 ring-inset ring-line-strong",
  muted: "bg-black/[0.05] text-ink-2",
  ok: "bg-ok-soft text-ok",
  warn: "bg-warn-soft text-warn",
};

export function Tag({ tone = "muted", children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return <span className={cx("inline-flex h-[22px] shrink-0 items-center gap-1 rounded-full px-2 text-[12px] font-bold", TONE[tone], className)}>{children}</span>;
}

export const PLACE_STYLE: Record<Place, { fg: string; soft: string; dot: string }> = {
  pretoria: { fg: "text-pta", soft: "bg-pta-soft", dot: "bg-pta" },
  johannesburg: { fg: "text-jhb", soft: "bg-jhb-soft", dot: "bg-jhb" },
  "in-home": { fg: "text-home", soft: "bg-home-soft", dot: "bg-home" },
  online: { fg: "text-online", soft: "bg-online-soft", dot: "bg-online" },
};

export function PlaceTag({ place, size = "md", className }: { place: Place; size?: "sm" | "md"; className?: string }) {
  const st = PLACE_STYLE[place];
  return (
    <span
      className={cx(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full font-bold",
        st.soft,
        st.fg,
        size === "md" ? "h-[26px] px-2.5 text-[12.5px]" : "h-[21px] px-2 text-[11.5px]",
        className,
      )}
    >
      {place === "online" ? <IVideo className={size === "md" ? "h-3.5 w-3.5" : "h-3 w-3"} /> : place === "in-home" ? <IHome className={size === "md" ? "h-3.5 w-3.5" : "h-3 w-3"} /> : <span className={cx("h-1.5 w-1.5 rounded-full", st.dot)} />}
      {placeName(place)}
    </span>
  );
}

export function LessonStatusTag({ lesson }: { lesson: Lesson }) {
  if (lesson.status === "cancelled") return <Tag tone="muted">Cancelled</Tag>;
  if (lesson.status === "no-show") return <Tag tone="warn">No-show</Tag>;
  if (lesson.status === "completed") return <Tag tone="ok">Attended</Tag>;
  if (lesson.kind === "make-up") return <Tag tone="brand">Make-up</Tag>;
  return null;
}

/* ---------- Avatar ---------- */

const TONES = [
  "bg-brand-soft text-brand-ink",
  "bg-pta-soft text-pta",
  "bg-jhb-soft text-jhb",
  "bg-home-soft text-home",
  "bg-online-soft text-online",
  "bg-[#efe6f2] text-[#6b3f7a]",
  "bg-[#f6e7e0] text-[#8a3f22]",
  "bg-[#e6eef6] text-[#2d5277]",
];

export function Avatar({ name, tone = 0, size = 44, className }: { name: string; tone?: number; size?: number; className?: string }) {
  return (
    <span
      className={cx("flex shrink-0 items-center justify-center rounded-full font-bold", TONES[tone % TONES.length], className)}
      style={{ width: size, height: size, fontSize: size * 0.38 }}
    >
      {initials(name)}
    </span>
  );
}

/* ---------- Forms ---------- */

export function Field({ label, hint, children, className }: { label: string; hint?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <label className={cx("block", className)}>
      <span className="mb-1.5 block text-[13.5px] font-bold text-ink-2">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-[12.5px] text-ink-3">{hint}</span>}
    </label>
  );
}

/** Default to full width and 44px tall unless the caller sets its own width or height. */
const sized = (c?: string, h = "h-11") => cx(!/(^|\s)w-/.test(c ?? "") && "w-full", !/(^|\s)h-/.test(c ?? "") && h, c);

const inputCls =
  "rounded-xl bg-card px-3.5 text-[15px] text-ink ring-1 ring-inset ring-line-strong placeholder:text-ink-3 focus:outline-none focus:ring-2 focus:ring-brand";

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cx(inputCls, sized(props.className))} />;
}

export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={cx(inputCls, "min-h-[96px] py-2.5 leading-snug", sized(props.className, ""))} />;
}

export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={cx(inputCls, "appearance-none bg-[length:18px] pr-9", sized(props.className))} style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%235d5650' stroke-width='2' stroke-linecap='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`, backgroundRepeat: "no-repeat", backgroundPosition: "right 12px center" }} />;
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
  size = "md",
}: {
  value: T;
  options: { value: T; label: ReactNode; disabled?: boolean }[];
  onChange: (v: T) => void;
  size?: "sm" | "md";
}) {
  return (
    <div className="inline-flex max-w-full overflow-x-auto rounded-xl bg-black/[0.05] p-1 no-scrollbar" role="radiogroup">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            disabled={o.disabled}
            onClick={() => onChange(o.value)}
            className={cx(
              "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg font-bold transition-colors disabled:opacity-40",
              size === "md" ? "h-9 px-3.5 text-[14px]" : "h-7 px-2.5 text-[12.5px]",
              on ? "bg-card text-ink shadow-[0_1px_2px_rgba(0,0,0,0.08)]" : "text-ink-2 hover:text-ink",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label?: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={cx("flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors", on ? "bg-brand" : "bg-line-strong")}
    >
      <span className={cx("h-5 w-5 rounded-full bg-white shadow transition-transform", on && "translate-x-5")} />
    </button>
  );
}

export function Chip({ on, onClick, children, disabled }: { on: boolean; onClick: () => void; children: ReactNode; disabled?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      disabled={disabled}
      onClick={onClick}
      className={cx(
        "inline-flex min-h-9 max-w-full shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-left text-[14px] font-bold leading-tight transition-colors disabled:opacity-40",
        on ? "bg-brand text-on-brand" : "bg-card text-ink-2 ring-1 ring-inset ring-line-strong hover:text-ink",
      )}
    >
      {on && <ICheck className="h-4 w-4" />}
      {children}
    </button>
  );
}

/** Large selectable card used for choices (student, lesson type, plan). */
export function ChoiceCard({
  on,
  onClick,
  title,
  sub,
  right,
  disabled,
}: {
  on: boolean;
  onClick: () => void;
  title: ReactNode;
  sub?: ReactNode;
  right?: ReactNode;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={on}
      disabled={disabled}
      onClick={onClick}
      className={cx(
        "flex w-full items-center gap-3 rounded-xl p-3.5 text-left transition-colors disabled:opacity-45",
        on ? "bg-brand-soft ring-[1.5px] ring-brand" : "bg-card ring-1 ring-line hover:ring-line-strong",
      )}
    >
      <span className={cx("flex h-5 w-5 shrink-0 items-center justify-center rounded-full", on ? "bg-brand text-on-brand" : "ring-[1.5px] ring-line-strong")}>
        {on && <ICheck className="h-3.5 w-3.5" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-bold">{title}</span>
        {sub && <span className="mt-0.5 block text-[13.5px] text-ink-2">{sub}</span>}
      </span>
      {right}
    </button>
  );
}

/* ---------- Modal ---------- */

export function Modal({
  open,
  onClose,
  title,
  sub,
  children,
  footer,
  wide,
  plain,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  sub?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  wide?: boolean;
  /** One background colour for the whole card, with no separate footer band. */
  plain?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", k);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);
  if (!open) return null;
  // Portal to <body> so animated or transformed parents can't trap the fixed overlay.
  return createPortal(
    <div className="fade fixed inset-0 z-50 flex items-end justify-center bg-[#1d1513]/40 sm:items-center sm:p-6" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal
        onMouseDown={(e) => e.stopPropagation()}
        className={cx(
          "sheet-up flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl shadow-[0_30px_80px_-20px_rgba(30,15,10,0.45)] sm:rounded-3xl",
          plain ? "bg-card" : "bg-paper",
          wide ? "sm:max-w-2xl" : "sm:max-w-lg",
        )}
      >
        <div className="flex items-start gap-3 px-5 pb-3 pt-5 sm:px-6">
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-[25px] font-bold leading-tight">{title}</h2>
            {sub && <p className="mt-1 text-[14.5px] text-ink-2">{sub}</p>}
          </div>
          <button onClick={onClose} aria-label="Close" className="-mr-1 flex h-9 w-9 items-center justify-center rounded-full text-ink-2 hover:bg-black/[0.05]">
            <IX className="h-5 w-5" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5 sm:px-6">{children}</div>
        {footer && <div className={cx("flex flex-wrap justify-end gap-2 px-5 sm:px-6", plain ? "pb-6 pt-1" : "bg-card py-4")}>{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}

/* ---------- Toasts ---------- */

export function Toaster() {
  const list = useToasts();
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-20 z-[60] flex flex-col items-center gap-2 px-4 lg:bottom-6">
      {list.map((t) => (
        <div key={t.id} className="sheet-up pointer-events-auto flex max-w-md items-center gap-2.5 rounded-2xl bg-ink px-4 py-3 text-[14.5px] text-white shadow-lg">
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/15">
            <ICheck className="h-3.5 w-3.5" />
          </span>
          {t.text}
        </div>
      ))}
    </div>
  );
}

export function Money({ value }: { value: number }) {
  return <>{money(value)}</>;
}
