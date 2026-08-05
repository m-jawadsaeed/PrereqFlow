import { useParams, Link } from "react-router-dom";
import { useApi } from "@/hooks/useApi";
import { fetchCourseById } from "@/services/api";
import { Badge, Loading, Error } from "@/components";

export function CourseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: course, loading, error, refetch } = useApi(() => id ? fetchCourseById(id) : Promise.resolve(null));

  if (loading) return <Loading />;
  if (error) return <Error message={error} onRetry={refetch} />;
  if (!course) return <p className="text-gray-500 py-20 text-center">Course not found.</p>;

  return (
    <div>
      <Link to="/flow" className="mb-6 text-sm text-gray-500 hover:text-gray-800">← Back to Flow</Link>

      <h1 className="text-3xl font-bold mb-2">{course.name}</h1>
      <div className="flex gap-2 mb-6">
        <Badge variant="secondary">{course.code}</Badge>
        <Badge>{course.creditHours} Credits</Badge>
        <Badge variant="blue">Semester {course.semester}</Badge>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="rounded-lg border bg-white p-5 shadow-sm">
          <h2 className="font-bold mb-1">Prerequisites</h2>
          <p className="text-sm text-gray-500 mb-3">Must complete before taking this course</p>
          {course.prerequisites.length > 0 ? (
            <div className="grid gap-2">
              {course.prerequisites.map((pre) => (
                <Link
                  key={pre.id}
                  to={`/courses/${pre.id}`}
                  className="flex items-center justify-between rounded-lg border bg-gray-50 px-3 py-2 hover:bg-gray-100 transition-colors"
                >
                  <div>
                    <p className="text-sm font-medium">{pre.name}</p>
                    <p className="text-xs text-gray-500">{pre.code} — Sem {pre.semester}</p>
                  </div>
                  <span className="text-xs text-gray-400">→</span>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500">No prerequisites — available from day one.</p>
          )}
        </div>

        <div className="rounded-lg border bg-white p-5 shadow-sm">
          <h2 className="font-bold mb-1">Required For</h2>
          <p className="text-sm text-gray-500 mb-3">Courses that need this as a prerequisite</p>
          {course.dependents.length > 0 ? (
            <div className="grid gap-2">
              {course.dependents.map((dep) => (
                <Link
                  key={dep.id}
                  to={`/courses/${dep.id}`}
                  className="flex items-center justify-between rounded-lg border bg-gray-50 px-3 py-2 hover:bg-gray-100 transition-colors"
                >
                  <div>
                    <p className="text-sm font-medium">{dep.name}</p>
                    <p className="text-xs text-gray-500">{dep.code} — Sem {dep.semester}</p>
                  </div>
                  <span className="text-xs text-gray-400">→</span>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500">This is a terminal course.</p>
          )}
        </div>
      </div>
    </div>
  );
}
