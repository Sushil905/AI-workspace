export function generateTaskAutomation(request, response) {
  const title = request.body?.title || "Untitled task";
  const priority = /urgent|asap|critical|deadline/i.test(title) ? "High" : "Medium";

  response.json({
    task: title,
    priority,
    estimateHours: priority === "High" ? 4 : 2,
    predictedDeadline: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
    subtasks: [
      `Clarify success criteria for ${title}`,
      "Break work into implementation and review blocks",
      "Schedule a focused delivery slot",
      "Create final verification checklist"
    ],
    recommendation: "Place this task in the next available high-energy morning focus block."
  });
}

