import dotenv from "dotenv";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mysql from "mysql2/promise";
import { hashPassword } from "../utils/password.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const schemaPath = path.resolve(__dirname, "../../database/mysql-schema.sql");

const connection = await mysql.createConnection({
  host: process.env.MYSQL_HOST || "127.0.0.1",
  port: Number(process.env.MYSQL_PORT || 3306),
  user: process.env.MYSQL_USER || "root",
  password: process.env.MYSQL_PASSWORD || "",
  multipleStatements: true
});

const schema = await fs.readFile(schemaPath, "utf8");
await connection.query(schema);
await connection.changeUser({ database: process.env.MYSQL_DATABASE || "genai_workspace" });

const passwordHash = hashPassword("demo123");

await connection.execute(
  `INSERT INTO users (id, name, email, password_hash, role)
   VALUES (1, 'Sushil Madne', 'sushil@example.com', ?, 'admin')
   ON DUPLICATE KEY UPDATE name = VALUES(name), password_hash = VALUES(password_hash), role = VALUES(role)`,
  [passwordHash]
);

await connection.execute(
  `INSERT INTO workspaces (id, name, owner_id)
   VALUES (1, 'AI Workspace Core Team', 1)
   ON DUPLICATE KEY UPDATE name = VALUES(name)`
);

await connection.execute(
  `INSERT IGNORE INTO workspace_members (workspace_id, user_id, role)
   VALUES (1, 1, 'admin')`
);

await connection.execute(
  `INSERT INTO tasks (id, workspace_id, user_id, title, description, category, priority, deadline, status, estimate_minutes)
   VALUES
   (1, 1, 1, 'Design AI productivity dashboard', 'Finalize dashboard modules and responsive shell.', 'Product', 'High', '2026-05-26', 'In Progress', 300),
   (2, 1, 1, 'Connect OpenAI and Gemini provider layer', 'Support OpenAI with Gemini-ready provider extension.', 'AI', 'High', '2026-05-27', 'Backlog', 240),
   (3, 1, 1, 'Prepare weekly productivity report', 'Generate summary with score and focus hours.', 'Reports', 'Medium', '2026-05-29', 'Review', 180),
   (4, 1, 1, 'Launch reminder notification system', 'Send smart alerts for deadlines and missed tasks.', 'Automation', 'Low', '2026-06-01', 'Done', 360)
   ON DUPLICATE KEY UPDATE title = VALUES(title), status = VALUES(status), priority = VALUES(priority)`
);

await connection.execute(
  `INSERT IGNORE INTO productivity (user_id, focus_hours, completed_tasks, productivity_score, measured_on)
   VALUES
   (1, 4.00, 2, 82, CURDATE() - INTERVAL 2 DAY),
   (1, 5.50, 3, 86, CURDATE() - INTERVAL 1 DAY),
   (1, 6.00, 4, 90, CURDATE())`
);

await connection.execute(
  `INSERT IGNORE INTO notifications (id, user_id, message, type, is_read)
   VALUES
   (1, 1, 'High-priority AI provider task is due soon.', 'deadline', false),
   (2, 1, 'Your focus score improved after protected work blocks.', 'productivity', false),
   (3, 1, 'Weekly report is ready for review.', 'report', true)`
);

await connection.execute(
  `INSERT IGNORE INTO reports (id, user_id, report_type, title, summary, payload)
   VALUES (1, 1, 'weekly', 'Weekly Productivity Report', 'Completion rate is strong, but high-priority AI integration tasks need protected focus time.', JSON_OBJECT('productivityScore', 86, 'focusHours', 31, 'completedTasks', 18))`
);

await connection.end();
console.log("MySQL schema and demo data are ready.");

