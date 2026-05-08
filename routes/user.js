import { Router } from "express";
import { authenticate } from "../middlewares/authMiddleware.js";
import { getMe, getMyProjects } from "../controllers/userController.js";

const router = Router();

router.use(authenticate);

router.get("/me", getMe);
router.get("/projects", getMyProjects);

export default router;
