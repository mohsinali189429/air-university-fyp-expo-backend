import { Router } from "express";
import { listJudges, getJudge } from "../controllers/judgesController.js";

const router = Router();
router.get("/", listJudges);
router.get("/:id", getJudge);
export default router;