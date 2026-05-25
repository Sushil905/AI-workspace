import { databaseError, query } from "../config/database.js";

const advancedTeamPayload = {
  stats: {
    onlineMembers: 12,
    tasksCompleted: 48,
    aiEfficiency: 91,
    pendingBlockers: 3,
    sprintProgress: 68,
    productivity: 87
  },
  board: {
    columns: ["Backlog", "In Progress", "Review", "Testing", "Completed"],
    tasks: [
      { id: 1, title: "Database integration", owner: "Aarav", column: "In Progress", priority: "Critical", progress: 64, skills: ["Node", "MySQL"] },
      { id: 2, title: "Analytics dashboard QA", owner: "Meera", column: "Review", priority: "High", progress: 82, skills: ["React", "Charts"] },
      { id: 3, title: "AI scheduler polish", owner: "Sushil", column: "Testing", priority: "High", progress: 76, skills: ["AI", "UX"] },
      { id: 4, title: "Meeting summary flow", owner: "Meera", column: "Backlog", priority: "Medium", progress: 18, skills: ["AI", "Docs"] },
      { id: 5, title: "Auth route hardening", owner: "Aarav", column: "Completed", priority: "High", progress: 100, skills: ["Security"] }
    ]
  },
  workload: [
    { name: "Sushil", role: "Workspace Admin", load: 72, aiScore: 94, online: true, skills: ["AI", "Frontend", "Planning"], badge: "Sprint Lead" },
    { name: "Aarav", role: "AI Engineer", load: 88, aiScore: 86, online: true, skills: ["Node", "Database", "OpenAI"], badge: "Backend Owner" },
    { name: "Meera", role: "Product Analyst", load: 58, aiScore: 91, online: false, skills: ["Analytics", "Reports", "QA"], badge: "Top Reviewer" }
  ],
  activity: [
    { actor: "Aarav", action: "completed API integration checkpoint", type: "commit", time: "10 min ago" },
    { actor: "Meera", action: "updated analytics dashboard QA notes", type: "task", time: "22 min ago" },
    { actor: "Sushil", action: "created AI scheduler command center", type: "ai", time: "35 min ago" },
    { actor: "AI", action: "suggested moving testing tasks from Aarav to Meera", type: "recommendation", time: "44 min ago" }
  ],
  assistantPrompts: ["Who has highest workload?", "Generate sprint tasks", "Optimize team schedule", "Detect blockers"],
  assistantReply: [
    "Aarav has the highest workload at 88%.",
    "Move one testing task to Meera to reduce backend overload.",
    "Schedule a 20 minute blocker review tomorrow morning.",
    "Complete database integration before analytics testing."
  ],
  recommendations: [
    "Move testing tasks from Aarav to Meera.",
    "Schedule backend meeting tomorrow.",
    "Focus on testing before deployment.",
    "Increase review sessions for dashboard QA."
  ],
  blockers: [
    "Database integration is blocking analytics persistence.",
    "Testing cannot finish until scheduler UX is approved.",
    "Auth hardening needs one final review before deployment."
  ],
  charts: {
    productivity: [72, 76, 81, 84, 87, 89, 91],
    sprintVelocity: [8, 11, 10, 14, 16, 18, 21],
    contribution: [34, 29, 37]
  },
  heatmap: [
    [3, 4, 5, 4, 3],
    [5, 5, 4, 3, 2],
    [2, 3, 4, 5, 4]
  ],
  meetingSummary: {
    title: "AI Sprint Sync Summary",
    bullets: ["Complete API integration", "Fix dashboard bugs", "Prepare deployment checklist"],
    actionItems: ["Aarav owns database integration", "Meera owns dashboard QA", "Sushil owns scheduler polish"]
  },
  risk: {
    deliveryRisk: "+18%",
    reason: "Database integration and testing overlap may delay deployment.",
    mitigation: "Split testing tasks and run blocker review before noon."
  },
  leaderboard: [
    { name: "Meera", score: 96, badge: "Top Collaborator" },
    { name: "Sushil", score: 94, badge: "Sprint Lead" },
    { name: "Aarav", score: 89, badge: "Backend Closer" }
  ],
  calendar: [
    { day: "Mon", event: "Sprint planning", risk: "Low" },
    { day: "Tue", event: "Backend review", risk: "Medium" },
    { day: "Wed", event: "QA checkpoint", risk: "Low" },
    { day: "Fri", event: "Release prep", risk: "High" }
  ]
};

export async function getTeamWorkspace(_request, response) {
  try {
    const members = await query(`
      SELECT users.id, users.name, workspace_members.role, 0 AS activeTasks
      FROM workspace_members
      JOIN users ON users.id = workspace_members.user_id
      ORDER BY workspace_members.joined_at DESC
    `);

    if (members.length) {
      return response.json({
        workspace: "AI Workspace Core Team",
        members: members.map((member) => ({ ...member, progress: 70 })),
        sharedBoards: ["Productivity Sprint", "AI Automation", "Reports"],
        activity: members.map((member) => `${member.name} is active as ${member.role}.`),
        ...advancedTeamPayload,
        source: "mysql"
      });
    }
  } catch (error) {
    return databaseError(response, error, "Team workspace");
  }

  response.json({
    workspace: "AI Workspace Core Team",
    members: advancedTeamPayload.workload.map((member, index) => ({
      id: index + 1,
      name: member.name,
      role: member.role,
      progress: member.load,
      activeTasks: Math.round(member.load / 20)
    })),
    sharedBoards: ["Productivity Sprint", "AI Automation", "Reports"],
    activity: [
      "Sushil moved dashboard polish to In Progress.",
      "Aarav completed provider reliability design.",
      "Meera reviewed weekly analytics report."
    ],
    ...advancedTeamPayload,
    source: "mysql"
  });
}
