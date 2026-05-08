import { Router } from "express";
import {
  listProjects, getFeaturedProjects, getProject,
  createProject, updateProject, deleteProject,
} from "../controllers/projectsController.js";
import { authenticate } from "../middlewares/authMiddleware.js";

const router = Router();
router.get("/featured", getFeaturedProjects);
router.get("/", listProjects);
router.get("/:id", getProject);
router.post("/", authenticate, createProject);
router.patch("/:id", authenticate, updateProject);
router.delete("/:id", authenticate, deleteProject);
export default router;