import { Badge } from "./index";
import type { CourseWithRelations } from "@/types";

type CourseStatus = "completed" | "available" | "locked";

interface CourseCardProps {
  course: CourseWithRelations;
  status: CourseStatus;
  missing?: string[];
  onClick?: () => void;
}

const statusStyles: Record<CourseStatus, string> = {
  completed: "border-emerald-300 bg-emerald-50",
  available: "border-blue-300 bg-blue-50 hover:bg-blue-100 cursor-pointer",
  locked: "border-gray-200 bg-gray-50 opacity-50 cursor-not-allowed",
};

export function CourseCard({ course, status, missing = [], onClick }: CourseCardProps) {
  return (
    <button
      type="button"
      disabled={status === "locked"}
      onClick={() => onClick?.()}
      className={`h-28 text-left rounded-lg border p-4 transition-all flex flex-col justify-between ${statusStyles[status]}`}
    >
      <div>
        <p className="font-medium text-sm leading-tight">{course.name}</p>
        {missing.length > 0 ? (
          <p className="text-xs text-red-500 mt-1">Needs: {missing.join(", ")}</p>
        ) : (
          <p className="text-xs text-gray-400 mt-1">Sem {course.semester}</p>
        )}
      </div>
      <div className="flex items-center gap-1.5">
        <Badge variant="secondary">{course.code}</Badge>
        <Badge>{course.creditHours} CH</Badge>
        {status === "completed" && <Badge variant="green">Done</Badge>}
        {status === "available" && <Badge variant="blue">Ready</Badge>}
        {status === "locked" && <Badge variant="red">Locked</Badge>}
      </div>
    </button>
  );
}
