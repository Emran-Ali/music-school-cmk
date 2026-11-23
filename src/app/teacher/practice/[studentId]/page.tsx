"use client";

import { useParams } from "next/navigation";
import { PracticeWorkspace } from "@/components/teacher-practice";

export default function TeacherStudentPractice() {
  const { studentId } = useParams<{ studentId: string }>();
  return (
    <div className="pt-2">
      <PracticeWorkspace studentId={studentId} />
    </div>
  );
}
