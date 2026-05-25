import { generateCopilotReply } from "../ai/copilotEngine.js";
import { databaseError, query } from "../config/database.js";

export async function chatWithAssistant(request, response) {
  const message = request.body?.message;
  const provider = request.body?.provider || "auto";
  const history = Array.isArray(request.body?.history) ? request.body.history : [];

  if (!message || typeof message !== "string") {
    return response.status(400).json({ error: "A message string is required." });
  }

  try {
    const result = await generateCopilotReply({ message, provider, history });
    await query(
      "INSERT INTO ai_logs (provider, prompt, response, metadata) VALUES (:provider, :prompt, :response, :metadata)",
      { provider: result.provider, prompt: message, response: result.reply, metadata: JSON.stringify({ route: "chat", model: result.model }) }
    );

    return response.json(result);
  } catch (error) {
    if (error.code || error.errno || error.sqlMessage) {
      return databaseError(response, error, "AI chat");
    }
    console.error(error);
    return response.status(500).json({
      error: "AI generation failed.",
      reply: "I could not generate a live AI response. Check your API key and server logs."
    });
  }
}

export async function getPromptHistory(_request, response) {
  try {
    const history = await query(`
      SELECT id, prompt, response, provider, created_at AS createdAt
      FROM ai_logs
      ORDER BY created_at DESC
      LIMIT 12
    `);
    return response.json({ history, source: "mysql" });
  } catch (error) {
    return databaseError(response, error, "AI history");
  }
}

export function getRecommendations(_request, response) {
  response.json({
    recommendations: [
      "Move high-priority tasks into morning focus blocks.",
      "Generate subtasks before assigning deadlines.",
      "Batch notifications into two review windows to protect deep work.",
      "Use the weekly report to rebalance team workload every Friday."
    ],
    dailyPlan: [
      "Review pending deadlines",
      "Complete one high-priority build task",
      "Run AI task breakdown for new work",
      "Close the day with productivity report notes"
    ]
  });
}
