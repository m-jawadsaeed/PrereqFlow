import { Request, Response } from "express";
import * as courseService from "../services/course.service";

export async function getAllCourses(_req: Request, res: Response) {
  try {
    const courses = await courseService.getAllCourses();
    res.json({ success: true, data: courses });
  } catch (error) {
    res.status(500).json({ success: false, error: "Failed to fetch courses" });
  }
}

export async function getCourseById(req: Request<{ id: string }>, res: Response) {
  try {
    const course = await courseService.getCourseById(req.params.id);
    if (!course) return res.status(404).json({ success: false, error: "Course not found" });
    res.json({ success: true, data: course });
  } catch (error) {
    res.status(500).json({ success: false, error: "Failed to fetch course" });
  }
}

export async function getTransitivePrereqs(req: Request<{ courseCode: string }>, res: Response) {
  try {
    const prereqs = await courseService.getTransitivePrereqs(req.params.courseCode);
    res.json({ success: true, data: prereqs });
  } catch (error) {
    res.status(500).json({ success: false, error: "Failed to get transitive prerequisites" });
  }
}

export async function getShortestPath(req: Request<{}, {}, {}, { from: string; to: string }>, res: Response) {
  try {
    const { from, to } = req.query;
    if (!from || !to) return res.status(400).json({ success: false, error: "from and to query params required" });
    const path = await courseService.getShortestPath(from, to);
    res.json({ success: true, data: path });
  } catch (error) {
    res.status(500).json({ success: false, error: "Failed to find shortest path" });
  }
}
