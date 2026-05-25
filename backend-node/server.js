import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import aiRoutes from "./routes/ai.routes.js";
import analyticsRoutes from "./routes/analytics.routes.js";
import automationRoutes from "./routes/automation.routes.js";
import authRoutes from "./routes/auth.routes.js";
import notificationRoutes from "./routes/notification.routes.js";
import reportRoutes from "./routes/report.routes.js";
import schedulerRoutes from "./routes/scheduler.routes.js";
import taskRoutes from "./routes/task.routes.js";
import teamRoutes from "./routes/team.routes.js";
import { pingDatabase } from "./config/database.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendDistPath = path.resolve(__dirname, "../frontend/dist");

const app = express();
const port = process.env.PORT || 4000;
const host = process.env.HOST || "127.0.0.1";

app.use(cors());
app.use(express.json());

app.get("/health", (_request, response) => {
  response.json({ status: "ok", service: "genai-workspace-api" });
});

app.get("/api/system/database", async (_request, response) => {
  try {
    await pingDatabase();
    response.json({ connected: true, database: process.env.MYSQL_DATABASE || "genai_workspace" });
  } catch (error) {
    response.status(503).json({ connected: false, error: error.message });
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/automation", automationRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/scheduler", schedulerRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/team", teamRoutes);

app.use(express.static(frontendDistPath));

app.get("*", (_request, response) => {
  response.sendFile(path.join(frontendDistPath, "index.html"));
});

if (process.env.REQUIRE_DATABASE !== "false") {
  try {
    await pingDatabase();
    console.log(`MySQL connected: ${process.env.MYSQL_DATABASE || "genai_workspace"}`);
  } catch (error) {
    console.error("MySQL connection unavailable:", error.message);
    console.error("The app will open, but database APIs will return 503 until MYSQL_* values are fixed.");
  }
}

app.listen(port, host, () => {
  console.log(`GenAI Workspace running on http://${host}:${port}`);
});
