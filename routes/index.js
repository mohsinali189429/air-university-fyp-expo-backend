import { Router } from "express";
import projectRoutes from "./projects.js";
import categoryRoutes from "./categories.js";
import judgeRoutes from "./judges.js";
import sponsorRoutes from "./sponsors.js";
import contactRoutes from "./contact.js";
import statsRoutes from "./stats.js";
import authRoutes from "./auth.js";
import adminRoutes from "./admin.js";
import userRoutes from "./user.js";

const router = Router();

router.use("/projects", projectRoutes);
router.use("/categories", categoryRoutes);
router.use("/judges", judgeRoutes);
router.use("/sponsors", sponsorRoutes);
router.use("/contact", contactRoutes);
router.use("/stats", statsRoutes);
router.use("/auth", authRoutes);
router.use("/admin", adminRoutes);
router.use("/user", userRoutes);

export default router;