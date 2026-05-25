import { Router } from "express";
import { getSession, login, register } from "../controllers/auth.controller.js";
import { requireAuth } from "../middleware/requireAuth.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.get("/session", requireAuth, getSession);

export default router;
