import { Router } from "express";
import { getDashboardSummary } from "../controllers/analytics.controller.js";

const router = Router();

router.get("/summary", getDashboardSummary);

export default router;
