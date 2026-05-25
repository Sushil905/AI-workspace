import { databaseError, query } from "../config/database.js";

export async function listNotifications(_request, response) {
  try {
    const rows = await query(`
      SELECT id, message, type, is_read AS isRead, timestamp
      FROM notifications
      ORDER BY timestamp DESC
      LIMIT 20
    `);
    return response.json({
      notifications: rows.map((row) => ({
        id: row.id,
        message: row.message,
        type: row.type,
        timestamp: row.timestamp,
        read: Boolean(row.isRead)
      })),
      source: "mysql"
    });
  } catch (error) {
    return databaseError(response, error, "Notifications");
  }
}
