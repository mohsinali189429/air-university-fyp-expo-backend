import { Router } from "express";
import {
  approveUser,
  getAdminStats,
  getAdminUsers,
  getPendingUsers,
  rejectUser,
} from "../controllers/adminController.js";
import {
  createProject,
  deleteProject,
  getProject,
  listProjects,
  updateProject,
} from "../controllers/projectsController.js";
import {
  approveProject,
  getPendingProjects,
  rejectProject,
  toggleFeatured,
} from "../controllers/adminProjectsController.js";
import { authenticate, authorizeRoles } from "../middlewares/authMiddleware.js";

const router = Router();

router.use(authenticate, authorizeRoles("admin"));

router.get("/users", getAdminUsers);
router.get("/users/pending", getPendingUsers);
router.patch("/users/:id/approve", approveUser);
router.patch("/users/:id/reject", rejectUser);
router.get("/stats", getAdminStats);

router.get("/projects", listProjects);
router.get("/projects/pending", getPendingProjects);
router.patch("/projects/:id/approve", approveProject);
router.patch("/projects/:id/reject", rejectProject);
router.patch("/projects/:id/featured", toggleFeatured);
router.get("/projects/:id", getProject);
router.post("/projects", createProject);
router.patch("/projects/:id", updateProject);
router.delete("/projects/:id", deleteProject);

export default router;