import { Router } from "express";
import * as courseController from "../controllers/course.controller";

const router = Router();

router.get("/", courseController.getAllCourses);
router.get("/transitive-prereqs/:courseCode", courseController.getTransitivePrereqs);
router.get("/shortest-path", courseController.getShortestPath);

export default router;
