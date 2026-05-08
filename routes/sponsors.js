import { Router } from "express";
import { listSponsors, getSponsor } from "../controllers/sponsorsController.js";

const router = Router();
router.get("/", listSponsors);
router.get("/:id", getSponsor);
export default router;