import { Router } from "express";
import { authenticate } from "../middlewares/authMiddleware.js";
import { getMe, getMyProjects } from "../controllers/userController.js";
import { updateProject, deleteProject } from "../controllers/projectsController.js";

const router = Router();

router.use(authenticate);

router.get("/me", getMe);
router.get("/projects", getMyProjects);
router.patch("/projects/:id", updateProject);
router.delete("/projects/:id", deleteProject);

export default router;