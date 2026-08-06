import { useState, useCallback, useMemo, useEffect } from "react";
import { Link } from "react-router-dom";
import { useApi } from "@/hooks/useApi";
import { fetchCourses, fetchTransitivePrereqs, fetchShortestPath } from "@/services/api";
import { Button, LoadingSpinner, ErrorState, CourseCard } from "@/components";
import type { CourseWithRelations, Course } from "@/types";

const SEMESTER_NAMES = [
  "Semester 1", "Semester 2", "Semester 3", "Semester 4",
  "Semester 5", "Semester 6", "Semester 7", "Semester 8",
];

export function FlowPage() {
  const fetcher = useMemo(() => fetchCourses, []);
  const { data: courses, loading, error, refetch } = useApi(fetcher);
  const [completed, setCompleted] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("prereqflow-completed");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [currentSem, setCurrentSem] = useState(() => {
    try {
      const saved = localStorage.getItem("prereqflow-semester");
      return saved ? Number(saved) : 1;
    } catch {
      return 1;
    }
  });

  useEffect(() => {
    localStorage.setItem("prereqflow-completed", JSON.stringify(completed));
  }, [completed]);

  useEffect(() => {
    localStorage.setItem("prereqflow-semester", String(currentSem));
  }, [currentSem]);

  const [transientCode, setTransientCode] = useState("");
  const [transientResult, setTransientResult] = useState<Course[]>([]);
  const [transientLoading, setTransientLoading] = useState(false);

  const [pathFrom, setPathFrom] = useState("");
  const [pathTo, setPathTo] = useState("");
  const [pathResult, setPathResult] = useState<Course[]>([]);
  const [pathLoading, setPathLoading] = useState(false);
  const [pathError, setPathError] = useState("");

  const toggleCourse = useCallback((code: string) => {
    setCompleted((prev) => {
      if (!prev.includes(code)) return [...prev, code];
      const toRemove = new Set<string>([code]);
      if (courses) {
        const byCode = new Map(courses.map((c) => [c.code, c]));
        const queue = [code];
        while (queue.length) {
          const cur = queue.shift()!;
          for (const dep of byCode.get(cur)?.dependents ?? []) {
            if (!toRemove.has(dep.code)) {
              toRemove.add(dep.code);
              queue.push(dep.code);
            }
          }
        }
      }
      return prev.filter((c) => !toRemove.has(c));
    });
  }, [courses]);

  const resetAll = useCallback(() => {
    setCompleted([]);
    setCurrentSem(1);
  }, []);

  const loadTransitive = async () => {
    if (!transientCode) return;
    setTransientLoading(true);
    try {
      const result = await fetchTransitivePrereqs(transientCode);
      setTransientResult(result);
    } catch {
      setTransientResult([]);
    } finally {
      setTransientLoading(false);
    }
  };

  const loadShortestPath = async () => {
    if (!pathFrom || !pathTo) return;
    setPathLoading(true);
    setPathError("");
    try {
      const result = await fetchShortestPath(pathFrom, pathTo);
      setPathResult(result);
      if (result.length === 0) setPathError("No prerequisite path found between these courses");
    } catch {
      setPathResult([]);
      setPathError("Failed to fetch path. Make sure backend is running.");
    } finally {
      setPathLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;
  if (!courses) return null;

  function getCourseStatus(course: CourseWithRelations) {
    if (completed.includes(course.code)) return "completed";
    const prereqsMet = course.prerequisites.every((p) => completed.includes(p.code));
    if (prereqsMet) return "available";
    return "locked";
  }

  const semCourses = courses.filter((c) => c.semester === currentSem);
  const prevUndone = courses.filter((c) => c.semester < currentSem && !completed.includes(c.code));

  const totalCredits = courses.filter((c) => completed.includes(c.code)).reduce((s, c) => s + c.creditHours, 0);
  const allCredits = courses.reduce((s, c) => s + c.creditHours, 0);
  const progress = courses.length > 0 ? (completed.length / courses.length) * 100 : 0;
  const semDone = semCourses.filter((c) => completed.includes(c.code)).length;

  return (
    <div className="pb-16">
      <div className="mb-6 flex items-center justify-between">
        <Link to="/" className="text-sm text-gray-500 hover:text-gray-800">← Home</Link>
        <Button variant="outline" onClick={resetAll}>Reset</Button>
      </div>

      <h1 className="text-3xl font-bold mb-1">BSCS Course Flow</h1>
      <p className="text-gray-500 mb-6">Click courses to mark complete. Prerequisites unlock automatically.</p>

      <div className="mb-6 grid grid-cols-3 gap-3">
        <div className="rounded-lg border bg-white p-4 text-center shadow-sm">
          <p className="text-xs text-gray-500">Completed</p>
          <p className="text-2xl font-bold text-emerald-600">{completed.length}<span className="text-sm text-gray-400 font-normal"> / {courses.length}</span></p>
        </div>
        <div className="rounded-lg border bg-white p-4 text-center shadow-sm">
          <p className="text-xs text-gray-500">Credits</p>
          <p className="text-2xl font-bold text-blue-600">{totalCredits}<span className="text-sm text-gray-400 font-normal"> / {allCredits}</span></p>
        </div>
        <div className="rounded-lg border bg-white p-4 text-center shadow-sm">
          <p className="text-xs text-gray-500">Semester</p>
          <p className="text-2xl font-bold">{currentSem}<span className="text-sm text-gray-400 font-normal"> / 8</span></p>
        </div>
      </div>

      <div className="mb-6 rounded-lg border bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm font-medium">Progress</p>
          <p className="text-sm font-semibold">{Math.round(progress)}%</p>
        </div>
        <div className="h-2.5 rounded-full bg-gray-100 overflow-hidden">
          <div className="h-full rounded-full bg-emerald-500 transition-all duration-500" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div className="mb-4 flex items-center gap-2">
        {Array.from({ length: 8 }, (_, i) => (
          <button
            key={i}
            onClick={() => setCurrentSem(i + 1)}
            className={`h-9 w-9 rounded-lg text-sm font-semibold transition-all ${
              currentSem === i + 1
                ? "bg-gray-800 text-white shadow-md"
                : "bg-gray-100 text-gray-500 hover:bg-gray-200"
            }`}
          >
            {i + 1}
          </button>
        ))}
      </div>

      <div className="mb-8 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">{SEMESTER_NAMES[currentSem - 1]}</h2>
          <p className="text-sm text-gray-500">{semDone} / {semCourses.length} completed</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" disabled={currentSem === 1} onClick={() => setCurrentSem((s) => s - 1)}>← Prev</Button>
          <Button variant="outline" disabled={currentSem === 8} onClick={() => setCurrentSem((s) => s + 1)}>Next →</Button>
        </div>
      </div>

      {prevUndone.length > 0 && (
        <div className="mb-6">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Pending from Previous Semesters</p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {prevUndone.map((course) => (
              <CourseCard
                key={course.code}
                course={course}
                status={getCourseStatus(course)}
                onClick={() => toggleCourse(course.code)}
              />
            ))}
          </div>
        </div>
      )}

      <div className="mb-10">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Semester {currentSem} Courses</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {semCourses.map((course) => (
            <CourseCard
              key={course.code}
              course={course}
              status={getCourseStatus(course)}
              missing={course.prerequisites.filter((p) => !completed.includes(p.code)).map((p) => p.code)}
              onClick={() => toggleCourse(course.code)}
            />
          ))}
        </div>
      </div>

      <div className="rounded-lg border bg-white p-5 shadow-sm mb-6">
        <h2 className="font-bold mb-1">All Prerequisites of a Course</h2>
        <p className="text-sm text-gray-500 mb-3">Shows every course you need to complete before this one, including indirect dependencies</p>
        <div className="flex gap-2 mb-3">
          <select
            value={transientCode}
            onChange={(e) => setTransientCode(e.target.value)}
            className="flex-1 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"
          >
            <option value="">Select a course</option>
            {courses.map((c) => (
              <option key={c.id} value={c.code}>{c.code} — {c.name}</option>
            ))}
          </select>
          <Button onClick={loadTransitive} disabled={!transientCode || transientLoading}>
            {transientLoading ? "Loading..." : "Find"}
          </Button>
        </div>
        {transientResult.length > 0 && (
          <div>
            <p className="text-xs text-gray-400 mb-2">Graph query: traverses prerequisite chain to find all dependencies</p>
            <div className="flex flex-wrap gap-2">
              {transientResult.map((c) => (
                <div key={c.code} className="rounded-lg border bg-gray-50 px-3 py-2">
                  <p className="text-sm font-medium">{c.code}</p>
                  <p className="text-xs text-gray-400">Sem {c.semester}</p>
                </div>
              ))}
            </div>
          </div>
        )}
        {transientCode && transientResult.length === 0 && !transientLoading && (
          <p className="text-sm text-gray-400">No transitive prerequisites found (course has no deep dependency chain)</p>
        )}
      </div>

      <div className="rounded-lg border bg-white p-5 shadow-sm">
        <h2 className="font-bold mb-1">Shortest Path Between Two Courses</h2>
        <p className="text-sm text-gray-500 mb-3">Find the shortest route of prerequisites between any two courses</p>
        <div className="flex gap-2 mb-3">
          <select
            value={pathFrom}
            onChange={(e) => setPathFrom(e.target.value)}
            className="flex-1 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"
          >
            <option value="">From</option>
            {courses.map((c) => (
              <option key={c.id} value={c.code}>{c.code} — {c.name}</option>
            ))}
          </select>
          <select
            value={pathTo}
            onChange={(e) => setPathTo(e.target.value)}
            className="flex-1 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"
          >
            <option value="">To</option>
            {courses.map((c) => (
              <option key={c.id} value={c.code}>{c.code} — {c.name}</option>
            ))}
          </select>
          <Button onClick={loadShortestPath} disabled={!pathFrom || !pathTo || pathLoading}>
            {pathLoading ? "Loading..." : "Find"}
          </Button>
        </div>
        {pathResult.length > 0 && (
          <div>
            <p className="text-xs text-gray-400 mb-2">Graph query: finds shortest path using shortestPath()</p>
            <div className="flex items-center gap-2 flex-wrap">
              {pathResult.map((c, i) => (
                <div key={c.code} className="flex items-center gap-2">
                  {i > 0 && <span className="text-gray-300">→</span>}
                  <div className="rounded-lg border bg-gray-50 px-3 py-2">
                    <p className="text-sm font-medium">{c.code}</p>
                    <p className="text-xs text-gray-400">Sem {c.semester}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        {pathFrom && pathTo && pathResult.length === 0 && !pathLoading && pathError && (
          <p className="text-sm text-red-500">{pathError}</p>
        )}
      </div>
    </div>
  );
}
