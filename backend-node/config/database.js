import mysql from "mysql2/promise";

let pool;

export function getPool() {
  if (!pool) {
    pool = mysql.createPool({
      host: process.env.MYSQL_HOST || "127.0.0.1",
      port: Number(process.env.MYSQL_PORT || 3306),
      user: process.env.MYSQL_USER || "root",
      password: process.env.MYSQL_PASSWORD || "",
      database: process.env.MYSQL_DATABASE || "genai_workspace",
      waitForConnections: true,
      connectionLimit: 10,
      namedPlaceholders: true
    });
  }

  return pool;
}

export async function query(sql, params = {}) {
  const [rows] = await getPool().execute(sql, params);
  return rows;
}

export async function pingDatabase() {
  await query("SELECT 1 AS ok");
  return true;
}

export function databaseError(response, error, label = "Database operation") {
  console.error(`${label} failed:`, error.message);
  return response.status(503).json({
    error: "Database unavailable",
    detail: error.message,
    fix: "Check backend-node/.env MYSQL_* values, run npm run db:setup, then restart the server."
  });
}

export function mapTask(row, subtasks = []) {
  return {
    id: row.id,
    title: row.title,
    description: row.description || "",
    category: row.category,
    priority: row.priority,
    deadline: row.deadline ? new Date(row.deadline).toISOString().slice(0, 10) : "",
    status: row.status,
    estimateHours: Math.round((row.estimate_minutes || 60) / 60),
    userId: row.user_id,
    assignee: row.assignee_name || row.assignee || "Unassigned",
    subtasks
  };
}
