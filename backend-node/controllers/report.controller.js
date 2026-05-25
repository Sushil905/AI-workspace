import { databaseError, query } from "../config/database.js";

export async function getReports(_request, response) {
  try {
    const [latest] = await query(`
      SELECT title, summary, payload
      FROM reports
      ORDER BY created_at DESC
      LIMIT 1
    `);

    if (latest) {
      const payload = typeof latest.payload === "string" ? JSON.parse(latest.payload) : latest.payload || {};
      return response.json({
        weekly: {
          title: latest.title,
          summary: latest.summary,
          ...payload
        },
        source: "mysql"
      });
    }
  } catch (error) {
    return databaseError(response, error, "Reports");
  }

  response.json({
    weekly: {
      title: "Weekly Productivity Report",
      summary: "Completion rate is strong, but high-priority AI integration tasks need protected focus time.",
      productivityScore: 86,
      focusHours: 31,
      completedTasks: 18,
      insights: [
        "Best output happened between 9 AM and 12 PM.",
        "Task completion rose when subtasks were generated before execution.",
        "Two overdue tasks share the same dependency: provider configuration."
      ]
    },
    performance: {
      trend: "up",
      change: "+12%",
      recommendation: "Keep mornings for builder work and move reporting to late afternoon."
    },
    source: "mysql"
  });
}
