import { Router } from "express";
import { chatWithAssistant, getPromptHistory, getRecommendations } from "../controllers/ai.controller.js";

const router = Router();

router.post("/chat", chatWithAssistant);
router.get("/history", getPromptHistory);
router.get("/recommendations", getRecommendations);

export default router;
