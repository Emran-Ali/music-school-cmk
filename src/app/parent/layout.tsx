import { AppShell } from "@/components/shells";

export default function ParentLayout({ children }: LayoutProps<"/parent">) {
  return <AppShell role="parent">{children}</AppShell>;
}
