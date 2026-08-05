import { Router } from "express";
import * as courseController from "../controllers/course.controller";

const router = Router();

router.get("/", courseController.getAllCourses);
router.get("/transitive-prereqs/:courseCode", courseController.getTransitivePrereqs);
router.get("/shortest-path", courseController.getShortestPath);
router.get("/:id", courseController.getCourseById);

export default router;
