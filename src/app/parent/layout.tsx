import { ParentShell } from "@/components/shells";

export default function ParentLayout({ children }: LayoutProps<"/parent">) {
  return <ParentShell>{children}</ParentShell>;
}
