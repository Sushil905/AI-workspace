import { databaseError, query } from "../config/database.js";

export async function getDashboardSummary(_request, response) {
  let completedTasks = 0;
  let totalTasks = 0;
  let focusHours = 31;
  let productivityScore = 86;
  let source = "mysql";

  try {
    const [taskStats] = await query(`
      SELECT
        COUNT(*) AS totalTasks,
        SUM(CASE WHEN status = 'Done' THEN 1 ELSE 0 END) AS completedTasks
      FROM tasks
    `);
    const [productivity] = await query(`
      SELECT
        COALESCE(SUM(focus_hours), 0) AS focusHours,
        COALESCE(ROUND(AVG(productivity_score)), 86) AS productivityScore
      FROM productivity
      WHERE measured_on >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
    `);
    totalTasks = Number(taskStats.totalTasks || totalTasks);
    completedTasks = Number(taskStats.completedTasks || 0);
    focusHours = Number(productivity.focusHours || focusHours);
    productivityScore = Number(productivity.productivityScore || productivityScore);
    source = "mysql";
  } catch (error) {
    return databaseError(response, error, "Analytics summary");
  }

  const pendingTasks = totalTasks - completedTasks;
  const completionRate = Math.round((completedTasks / Math.max(totalTasks, 1)) * 100);

  response.json({
    source,
    generatedAt: new Date().toISOString(),
    metrics: {
      productivityScore,
      focusHours,
      completedTasks,
      pendingTasks,
      completionRate,
      focusScore: 76,
      consistencyScore: 92,
      aiEfficiency: 84,
      aiConfidence: 0.94,
      generatedReports: 12
    },
    weeklyProgress: [62, 68, 73, 79, 84, 86, 88],
    focusHours: [3.5, 4, 5.5, 4.5, 6, 3, 4.5],
    forecast: [88, 86, 83, 89, 91, 93, 90],
    completionGrowth: [4, 7, 9, 12, 14, 18, 21],
    heatmap: [
      [2, 4, 5, 3, 4, 2, 1],
      [3, 5, 4, 5, 3, 2, 2],
      [4, 3, 5, 4, 5, 3, 2],
      [1, 2, 3, 4, 4, 5, 3]
    ],
    heatmapLabels: {
      rows: ["Morning", "Afternoon", "Evening", "Night"],
      columns: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    },
    predictions: [
      { label: "Tomorrow productivity", value: "83%", tone: "warning", detail: "May dip due to two high-priority tasks and low free time." },
      { label: "Missed deadline risk", value: "Medium", tone: "danger", detail: "Backend provider task needs a focused block before 6 PM." },
      { label: "Burnout risk", value: "Low", tone: "success", detail: "Focus hours are healthy, but meeting-heavy days reduce efficiency." },
      { label: "Low-focus period", value: "2 PM - 4 PM", tone: "warning", detail: "Historical focus drops after long planning sessions." }
    ],
    smartScores: [
      { label: "Productivity", value: productivityScore },
      { label: "Focus", value: 76 },
      { label: "Consistency", value: 92 },
      { label: "AI efficiency", value: 84 }
    ],
    goals: [
      { title: "Finish AI Workspace", progress: 72, remainingEffort: "11h", predictedCompletion: "2026-05-28" },
      { title: "Complete DSA sprint", progress: 46, remainingEffort: "22h", predictedCompletion: "2026-06-08" },
      { title: "Prepare for GATE", progress: 38, remainingEffort: "64h", predictedCompletion: "2026-08-15" }
    ],
    behavior: {
      bestSession: "Wednesday 10 AM",
      bestWorkWindow: "9 PM - 11 PM",
      completionSpeed: "+12%",
      consistency: "Strong on weekdays, weaker after long meetings",
      sentiment: "Motivated with mild deadline stress"
    },
    recommendations: [
      "Complete backend provider task before 6 PM.",
      "Reduce multitasking during 2 PM - 4 PM low-focus period.",
      "Use 50 minute Pomodoro blocks for coding and 10 minute breaks.",
      "Move low-priority tasks after report generation."
    ],
    risks: [
      "You delayed 3 high-priority tasks this week.",
      "Focus dropped after long meetings on Tuesday.",
      "Project risk rises if provider integration slips by one day."
    ],
    anomalies: [
      "Sudden productivity drop detected on Saturday evening.",
      "Unfinished task count is above your weekly average.",
      "Night work intensity increased by 18%."
    ],
    workloadBalancer: {
      stressLevel: "Moderate",
      freeTime: "3.5h today",
      action: "Move report polishing to tomorrow and reserve 2h for provider integration.",
      rescheduled: ["Weekly report polish", "Notification QA"]
    },
    pomodoro: {
      focusDuration: 50,
      breakDuration: 10,
      intensity: "Medium-high",
      reason: "Best balance for coding consistency without fatigue."
    },
    insights: [
      "Completion rate rises when tasks are broken into subtasks before work begins.",
      "Morning focus blocks produced the highest task throughput this week.",
      "High-priority work needs earlier scheduling to reduce deadline pressure.",
      "Your completion rate improved by 18% this week.",
      "Best focus session: Wednesday 10 AM."
    ]
  });
}
