import { databaseError, mapTask, query } from "../config/database.js";

export async function listTasks(_request, response) {
  try {
    const rows = await query(`
      SELECT tasks.*, assignee.name AS assignee_name
      FROM tasks
      LEFT JOIN users assignee ON assignee.id = tasks.assignee_id
      ORDER BY tasks.created_at DESC
    `);
    const subtaskGroups = await Promise.all(
      rows.map((row) => query("SELECT id, task_id, title, is_done FROM subtasks WHERE task_id = :taskId", { taskId: row.id }))
    );
    const subtaskRows = subtaskGroups.flat();
    const subtasksByTask = subtaskRows.reduce((grouped, row) => {
      grouped[row.task_id] = grouped[row.task_id] || [];
      grouped[row.task_id].push({ id: row.id, title: row.title, done: Boolean(row.is_done) });
      return grouped;
    }, {});

    return response.json({ tasks: rows.map((row) => mapTask(row, subtasksByTask[row.id] || [])), source: "mysql" });
  } catch (error) {
    return databaseError(response, error, "Task list");
  }
}

export async function createTask(request, response) {
  const { title, description = "", category = "General", priority = "Medium", deadline, status = "Backlog" } = request.body || {};

  if (!title) {
    return response.status(400).json({ error: "Task title is required." });
  }

  try {
    const [user] = await query("SELECT id FROM users ORDER BY id LIMIT 1");
    const userId = user?.id || 1;
    const result = await query(
      `INSERT INTO tasks (user_id, title, description, category, priority, deadline, status, estimate_minutes)
       VALUES (:userId, :title, :description, :category, :priority, :deadline, :status, :estimateMinutes)`,
      {
        userId,
        title,
        description,
        category,
        priority,
        deadline: deadline || new Date().toISOString().slice(0, 10),
        status,
        estimateMinutes: Number(request.body?.estimateHours || 2) * 60
      }
    );

    const [row] = await query("SELECT * FROM tasks WHERE id = :id", { id: result.insertId });
    return response.status(201).json({ task: mapTask(row), source: "mysql" });
  } catch (error) {
    return databaseError(response, error, "Task create");
  }
}

export async function updateTask(request, response) {
  try {
    const allowedFields = ["title", "description", "category", "priority", "deadline", "status"];
    const updates = Object.entries(request.body || {}).filter(([key]) => allowedFields.includes(key));

    if (updates.length) {
      const setClause = updates.map(([key]) => `${key} = :${key}`).join(", ");
      await query(`UPDATE tasks SET ${setClause} WHERE id = :id`, { ...request.body, id: Number(request.params.id) });
    }

    const [row] = await query("SELECT * FROM tasks WHERE id = :id", { id: Number(request.params.id) });
    if (!row) return response.status(404).json({ error: "Task not found." });
    return response.json({ task: mapTask(row), source: "mysql" });
  } catch (error) {
    return databaseError(response, error, "Task update");
  }
}

export async function deleteTask(request, response) {
  try {
    const [row] = await query("SELECT * FROM tasks WHERE id = :id", { id: Number(request.params.id) });
    if (!row) return response.status(404).json({ error: "Task not found." });
    await query("DELETE FROM tasks WHERE id = :id", { id: Number(request.params.id) });
    return response.json({ task: mapTask(row), source: "mysql" });
  } catch (error) {
    return databaseError(response, error, "Task delete");
  }
}
