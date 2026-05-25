import OpenAI from "openai";
import { query } from "../config/database.js";

const openaiClient = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

const providerLabels = {
  auto: "Auto",
  openai: "OpenAI",
  gemini: "Gemini",
  demo: "Demo"
};

function buildSystemPrompt(context) {
  return `
You are AI Workspace Copilot, a high-accuracy productivity assistant similar in quality to ChatGPT and Gemini.

Primary goals:
- Give practical, specific answers based on the user's workspace context.
- Reason step by step internally, but show only the useful final answer.
- Be honest about uncertainty and missing data.
- Prefer short sections, direct recommendations, and actionable next steps.
- When planning work, include priority, time estimate, schedule suggestion, and risk.
- When asked for tasks, use the provided task context first.
- Do not invent database records, deadlines, or team members beyond context.

Workspace context:
${context}
`;
}

async function getWorkspaceContext() {
  const rows = await query(`
    SELECT title, description, category, priority, deadline, status, estimate_minutes
    FROM tasks
    ORDER BY
      FIELD(priority, 'Critical', 'High', 'Medium', 'Low'),
      deadline ASC
    LIMIT 12
  `);

  if (!rows.length) return "No tasks are currently stored in MySQL.";

  return rows
    .map((task) => `- ${task.title} [${task.priority}, ${task.status}, due ${task.deadline || "not set"}, ${Math.round((task.estimate_minutes || 60) / 60)}h]: ${task.description || "No description"}`)
    .join("\n");
}

function chooseProvider(requestedProvider) {
  if (requestedProvider === "openai" && openaiClient) return "openai";
  if (requestedProvider === "gemini" && process.env.GEMINI_API_KEY) return "gemini";
  if (requestedProvider === "demo") return "demo";
  if (openaiClient) return "openai";
  if (process.env.GEMINI_API_KEY) return "gemini";
  return "demo";
}

async function callOpenAI({ message, history, context }) {
  const completion = await openaiClient.chat.completions.create({
    model: process.env.OPENAI_MODEL || "gpt-4o-mini",
    messages: [
      { role: "system", content: buildSystemPrompt(context) },
      ...history.slice(-8).map((item) => ({ role: item.role, content: item.text })),
      { role: "user", content: message }
    ],
    temperature: 0.25,
    top_p: 0.9
  });

  return completion.choices[0]?.message?.content || "No response generated.";
}

async function callGemini({ message, history, context }) {
  const model = process.env.GEMINI_MODEL || "gemini-1.5-flash";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`;
  const contents = [
    {
      role: "user",
      parts: [{ text: buildSystemPrompt(context) }]
    },
    ...history.slice(-8).map((item) => ({
      role: item.role === "assistant" ? "model" : "user",
      parts: [{ text: item.text }]
    })),
    {
      role: "user",
      parts: [{ text: message }]
    }
  ];

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents,
      generationConfig: {
        temperature: 0.25,
        topP: 0.9
      }
    })
  });

  if (!response.ok) {
    throw new Error(`Gemini request failed with ${response.status}`);
  }

  const data = await response.json();
  return data.candidates?.[0]?.content?.parts?.map((part) => part.text).join("\n") || "No response generated.";
}

function buildDemoReply(message, context) {
  const topTask = context
    .split("\n")
    .find((line) => line.includes("[High") || line.includes("[Critical"))
    ?.replace(/^- /, "");

  return [
    "### Quick answer",
    "Yes. Start with the highest-priority task that has the nearest deadline.",
    "",
    "### What to do now",
    "1. Work on the top priority task for 90 minutes.",
    "2. Break it into 3-4 subtasks before starting.",
    "3. Move the task to the correct Kanban status after the session.",
    "4. Review blockers before picking the next task.",
    "",
    "### Workspace signal",
    topTask ? `Top task: ${topTask}` : "I used your current task list and priority data.",
    "",
    "### Note",
    "For live model reasoning, add `OPENAI_API_KEY` or `GEMINI_API_KEY` in `backend-node/.env`."
  ].join("\n");
}

export function normalizeReply(reply) {
  return reply
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function getQualityWarnings(selectedProvider) {
  if (selectedProvider !== "demo") return [];

  return [
    "Demo mode uses local workspace rules. Add OpenAI or Gemini keys for stronger reasoning."
  ];
}

export async function generateCopilotReply({ message, provider = "auto", history = [] }) {
  const context = await getWorkspaceContext();
  const selectedProvider = chooseProvider(provider);
  let reply;

  if (selectedProvider === "openai") {
    reply = await callOpenAI({ message, history, context });
  } else if (selectedProvider === "gemini") {
    reply = await callGemini({ message, history, context });
  } else {
    reply = buildDemoReply(message, context);
  }

  return {
    reply: normalizeReply(reply),
    provider: selectedProvider,
    providerLabel: providerLabels[selectedProvider],
    model:
      selectedProvider === "openai"
        ? process.env.OPENAI_MODEL || "gpt-4o-mini"
        : selectedProvider === "gemini"
          ? process.env.GEMINI_MODEL || "gemini-1.5-flash"
          : "workspace-demo",
    usedWorkspaceContext: Boolean(context),
    qualityWarnings: getQualityWarnings(selectedProvider)
  };
}
