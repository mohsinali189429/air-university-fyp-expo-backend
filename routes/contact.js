import { Router } from "express";
import { submitContact, listMessages } from "../controllers/contactController.js";

const router = Router();
router.post("/", submitContact);
router.get("/", listMessages);
export default router;