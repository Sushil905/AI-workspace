import { Router } from "express";
import { getSchedule } from "../controllers/scheduler.controller.js";

const router = Router();

router.get("/", getSchedule);

export default router;

