"use client";

import { PracticeWorkspace } from "@/components/teacher-practice";
import { PageHeader } from "@/components/ui";

export default function TeacherPractice() {
  return (
    <>
      <PageHeader title="Practice corner" sub="Set practice for your students and see what they've done between lessons." />
      <PracticeWorkspace />
    </>
  );
}
