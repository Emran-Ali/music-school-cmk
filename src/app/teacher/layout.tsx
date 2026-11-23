import { TeacherShell } from "@/components/shells";

export default function TeacherLayout({ children }: LayoutProps<"/teacher">) {
  return <TeacherShell>{children}</TeacherShell>;
}
