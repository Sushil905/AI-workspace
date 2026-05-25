import { Router } from "express";
import { generateTaskAutomation } from "../controllers/automation.controller.js";

const router = Router();

router.post("/task-breakdown", generateTaskAutomation);

export default router;

