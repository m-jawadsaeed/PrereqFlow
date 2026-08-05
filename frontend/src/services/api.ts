import axios from "axios";
import type { CourseWithRelations, Course, ApiResponse } from "@/types";

const api = axios.create({ baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api" });

export async function fetchCourses(): Promise<CourseWithRelations[]> {
  const res = await api.get<ApiResponse<CourseWithRelations[]>>("/courses");
  return res.data.data ?? [];
}

export async function fetchCourseById(id: string): Promise<CourseWithRelations> {
  const res = await api.get<ApiResponse<CourseWithRelations>>(`/courses/${id}`);
  if (!res.data.data) throw new Error("Course not found");
  return res.data.data;
}

export async function fetchTransitivePrereqs(courseCode: string): Promise<Course[]> {
  const res = await api.get<ApiResponse<Course[]>>(`/courses/transitive-prereqs/${courseCode}`);
  return res.data.data ?? [];
}

export async function fetchShortestPath(from: string, to: string): Promise<Course[]> {
  const res = await api.get<ApiResponse<Course[]>>("/courses/shortest-path", {
    params: { from, to },
  });
  return res.data.data ?? [];
}
