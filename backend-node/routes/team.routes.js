import { Router } from "express";
import { getTeamWorkspace } from "../controllers/team.controller.js";

const router = Router();

router.get("/", getTeamWorkspace);

export default router;

