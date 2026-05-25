import { databaseError, query } from "../config/database.js";

export async function getSchedule(_request, response) {
  const advancedPayload = {
    stats: {
      focusHours: 6.5,
      highPriorityTasks: 3,
      aiScore: 92,
      meetingCount: 4,
      deadlineRisk: 18,
      tasksCompleted: 14
    },
    timeline: [
      { id: 1, time: "08:30", title: "AI schedule review", type: "meeting", priority: "Meeting", progress: 100, status: "Synced", duration: "30m" },
      { id: 2, time: "09:15", title: "Backend API integration", type: "focus", priority: "Critical", progress: 62, status: "Focus block", duration: "120m" },
      { id: 3, time: "11:30", title: "Team planning sync", type: "meeting", priority: "Meeting", progress: 20, status: "Upcoming", duration: "45m" },
      { id: 4, time: "13:00", title: "DSA practice sprint", type: "study", priority: "Medium", progress: 44, status: "AI planned", duration: "90m" },
      { id: 5, time: "15:00", title: "Weekly report polish", type: "report", priority: "Low", progress: 70, status: "Rescheduled", duration: "60m" },
      { id: 6, time: "18:00", title: "GATE syllabus revision", type: "study", priority: "Medium", progress: 38, status: "Reminder set", duration: "75m" }
    ],
    calendar: {
      month: "May 2026",
      streak: 9,
      days: [
        { day: 20, intensity: 4, badges: ["3 done"], deadline: false },
        { day: 21, intensity: 5, badges: ["focus"], deadline: false },
        { day: 22, intensity: 3, badges: ["meeting"], deadline: true },
        { day: 23, intensity: 4, badges: ["2 done"], deadline: false },
        { day: 24, intensity: 5, badges: ["today"], deadline: true },
        { day: 25, intensity: 2, badges: ["risk"], deadline: true },
        { day: 26, intensity: 4, badges: ["API"], deadline: true }
      ]
    },
    focusMode: {
      pomodoro: { focusMinutes: 50, breakMinutes: 10, cycles: 4 },
      activeSession: "Backend API integration",
      consistency: 88,
      distractions: 3,
      deepWorkReadiness: "High"
    },
    assistantPrompts: ["Optimize my schedule", "Generate study plan", "Reduce workload today", "Predict deadline delays"],
    assistantReply: [
      "Move report polish to tomorrow.",
      "Protect 09:15-11:15 for backend API work.",
      "Take a 10 minute break after each 50 minute focus cycle.",
      "Start DSA practice after lunch when cognitive load is lower."
    ],
    insights: [
      "Productivity increased by 18% this week.",
      "You work best after 9 PM for study sessions.",
      "Backend tasks consume the most focused time.",
      "Focus drops after long meetings, so keep meetings before lunch."
    ],
    predictions: [
      { label: "Project delay", value: "2 days risk", detail: "Provider integration is the current bottleneck." },
      { label: "Overload window", value: "2 PM - 4 PM", detail: "Too many context switches after meetings." },
      { label: "Best start time", value: "Now", detail: "Focus readiness is high and deadline risk is low." }
    ],
    workload: {
      stressLevel: "Moderate",
      freeTime: "3.5h",
      action: "Reschedule low-priority report work and keep the evening for GATE revision.",
      rescheduled: ["Weekly report polish", "Notification QA"]
    },
    heatmap: [
      [3, 4, 5, 4, 3, 2, 1],
      [2, 3, 4, 5, 4, 2, 2],
      [4, 5, 5, 4, 5, 3, 2]
    ],
    notifications: [
      "Complete backend API before 5 PM.",
      "Focus efficiency may drop after the 11:30 meeting.",
      "Start DSA practice after lunch."
    ],
    teamSchedule: [
      { name: "Sushil", availability: "High", load: 72 },
      { name: "Aarav", availability: "Medium", load: 64 },
      { name: "Meera", availability: "High", load: 58 }
    ]
  };

  try {
    const rows = await query(`
      SELECT id, title, starts_at AS startsAt, ends_at AS endsAt, recurrence_rule AS recurrenceRule, reminder_minutes AS reminderMinutes
      FROM schedules
      ORDER BY starts_at ASC
      LIMIT 20
    `);

    if (rows.length) {
      return response.json({
        dailyPlan: rows.slice(0, 4).map((item) => `${new Date(item.startsAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} - ${item.title}`),
        weeklyPlan: rows,
        recurringTasks: rows.filter((item) => item.recurrenceRule).map((item) => item.title),
        reminders: rows.map((item) => `${item.title} reminder ${item.reminderMinutes} minutes before`),
        ...advancedPayload,
        source: "mysql"
      });
    }
  } catch (error) {
    return databaseError(response, error, "Scheduler");
  }

  response.json({
    dailyPlan: [
      "09:00 - Deep work on high-priority AI tasks",
      "11:30 - Team planning and blockers",
      "14:00 - Review tasks and update Kanban",
      "16:30 - Generate end-of-day productivity summary"
    ],
    weeklyPlan: advancedPayload.timeline,
    recurringTasks: ["Monday planning", "Friday report generation", "Daily task cleanup"],
    reminders: ["AI provider route review", "Weekly productivity report", "Upcoming deadline sync"],
    ...advancedPayload,
    source: "mysql"
  });
}
