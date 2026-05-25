import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Chart } from "chart.js/auto";
import { motion } from "framer-motion";
import {
  Bell,
  Bot,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Gauge,
  LayoutDashboard,
  Lock,
  Moon,
  Network,
  Plus,
  Send,
  ShieldCheck,
  Sparkles,
  Sun,
  Table2,
  Timer,
  Users
} from "lucide-react";
import "../src/styles.css";

const API_URL = import.meta.env.VITE_API_URL || window.location.origin;

const navItems = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "tasks", label: "Tasks", icon: ClipboardList },
  { id: "copilot", label: "AI Copilot", icon: Bot },
  { id: "scheduler", label: "Scheduler", icon: CalendarDays },
  { id: "analytics", label: "Analytics", icon: Gauge },
  { id: "team", label: "Team", icon: Users }
];

const columns = ["Backlog", "In Progress", "Review", "Done"];

function useChart(canvasRef, config, deps) {
  useEffect(() => {
    if (!canvasRef.current) return undefined;
    const chart = new Chart(canvasRef.current, config);
    return () => chart.destroy();
  }, deps);
}

function LineChart({ data }) {
  const ref = useRef(null);
  useChart(
    ref,
    {
      type: "line",
      data: {
        labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        datasets: [
          {
            label: "Productivity score",
            data,
            borderColor: "#2563eb",
            backgroundColor: "rgba(37, 99, 235, 0.12)",
            fill: true,
            tension: 0.4
          }
        ]
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
    },
    [data.join(",")]
  );
  return <canvas ref={ref} />;
}

function BarChart({ data }) {
  const ref = useRef(null);
  useChart(
    ref,
    {
      type: "bar",
      data: {
        labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        datasets: [{ label: "Focus hours", data, backgroundColor: "#0f766e", borderRadius: 6 }]
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
    },
    [data.join(",")]
  );
  return <canvas ref={ref} />;
}

function ForecastChart({ data }) {
  const ref = useRef(null);
  useChart(
    ref,
    {
      type: "line",
      data: {
        labels: ["Next Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        datasets: [
          {
            label: "AI forecast",
            data,
            borderColor: "#7c3aed",
            backgroundColor: "rgba(124, 58, 237, 0.12)",
            fill: true,
            tension: 0.42
          }
        ]
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
    },
    [data.join(",")]
  );
  return <canvas ref={ref} />;
}

function CompletionChart({ data }) {
  const ref = useRef(null);
  useChart(
    ref,
    {
      type: "bar",
      data: {
        labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        datasets: [{ label: "Task completion growth", data, backgroundColor: "#16a34a", borderRadius: 6 }]
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
    },
    [data.join(",")]
  );
  return <canvas ref={ref} />;
}

function App() {
  const [activeView, setActiveView] = useState("dashboard");
  const [theme, setTheme] = useState("light");
  const [taskView, setTaskView] = useState("kanban");
  const [tasks, setTasks] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [team, setTeam] = useState(null);
  const [reports, setReports] = useState(null);
  const [schedule, setSchedule] = useState(null);
  const [databaseStatus, setDatabaseStatus] = useState(null);
  const [session, setSession] = useState(null);
  const [authForm, setAuthForm] = useState({ name: "Sushil Madne", email: "sushil@example.com", password: "demo123" });
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "I can work like a workspace-aware ChatGPT/Gemini assistant: planning your day, prioritizing tasks, breaking down work, and explaining recommendations from your actual task context.",
      providerLabel: "Copilot",
      model: "workspace"
    }
  ]);
  const [prompt, setPrompt] = useState("");
  const [aiProvider, setAiProvider] = useState("auto");
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [schedulerPrompt, setSchedulerPrompt] = useState("Optimize my schedule");
  const [schedulerMessages, setSchedulerMessages] = useState([
    { role: "assistant", text: "I can optimize your schedule, predict delays, reduce workload, and create focus blocks from your current tasks." }
  ]);
  const [teamPrompt, setTeamPrompt] = useState("Detect blockers");
  const [teamMessages, setTeamMessages] = useState([
    { role: "assistant", text: "I can balance workload, detect sprint blockers, assign tasks by skill, and summarize team progress." }
  ]);
  const [teamBoard, setTeamBoard] = useState([]);
  const [newTask, setNewTask] = useState("Build smart scheduler reminders");
  const [automation, setAutomation] = useState(null);
  const [actionNotice, setActionNotice] = useState("");
  const actionTimer = useRef(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    async function loadWorkspace() {
      const [taskData, analyticsData, notificationData, teamData, reportData, scheduleData, databaseData] = await Promise.all([
        fetch(`${API_URL}/api/tasks`).then((res) => res.json()).catch((error) => ({ tasks: [], error: error.message })),
        fetch(`${API_URL}/api/analytics/summary`).then((res) => res.json()).catch((error) => ({ error: error.message })),
        fetch(`${API_URL}/api/notifications`).then((res) => res.json()).catch((error) => ({ notifications: [], error: error.message })),
        fetch(`${API_URL}/api/team`).then((res) => res.json()).catch(() => null),
        fetch(`${API_URL}/api/reports`).then((res) => res.json()).catch(() => null),
        fetch(`${API_URL}/api/scheduler`).then((res) => res.json()).catch(() => null),
        fetch(`${API_URL}/api/system/database`).then((res) => res.json()).catch(() => ({ connected: false }))
      ]);
      setTasks(taskData.tasks || []);
      setAnalytics(analyticsData);
      setNotifications(notificationData.notifications || []);
      setTeam(teamData);
      setTeamBoard(teamData?.board?.tasks || []);
      setReports(reportData);
      setSchedule(scheduleData);
      setDatabaseStatus(databaseData);
    }

    loadWorkspace();
  }, []);

  const metrics = useMemo(() => {
    const completed = tasks.filter((task) => task.status === "Done").length;
    const pending = tasks.length - completed;
    const highPriority = tasks.filter((task) => task.priority === "High").length;
    return {
      completed,
      pending,
      highPriority,
      score: analytics?.metrics?.productivityScore || 86,
      focusHours: analytics?.metrics?.focusHours || 31,
      completionRate: analytics?.metrics?.completionRate || Math.round((completed / Math.max(tasks.length, 1)) * 100)
    };
  }, [tasks, analytics]);

  async function sendPrompt(event) {
    event.preventDefault();
    if (!prompt.trim()) return;
    const userPrompt = prompt.trim();
    setPrompt("");
    setMessages((current) => [...current, { role: "user", text: userPrompt }]);
    setIsAiThinking(true);

    try {
      const response = await fetch(`${API_URL}/api/ai/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userPrompt,
          provider: aiProvider,
          history: messages.slice(-8).map((item) => ({ role: item.role, text: item.text }))
        })
      }).then((res) => res.json());

      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          text: response.reply,
          providerLabel: response.providerLabel,
          model: response.model,
          usedWorkspaceContext: response.usedWorkspaceContext,
          qualityWarnings: response.qualityWarnings || []
        }
      ]);
    } catch {
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          text: "I could not reach the AI service. Check the backend server and API keys, then try again.",
          providerLabel: "System",
          model: "error"
        }
      ]);
    } finally {
      setIsAiThinking(false);
    }
  }

  function useSuggestedPrompt(text) {
    setPrompt(text);
    setActiveView("copilot");
    showAction(`Prompt ready: ${text}`);
  }

  function showAction(message, nextView) {
    if (nextView) setActiveView(nextView);
    setActionNotice(message);
    window.clearTimeout(actionTimer.current);
    actionTimer.current = window.setTimeout(() => setActionNotice(""), 2200);
  }

  async function askSchedulerAI(text = schedulerPrompt) {
    const question = text.trim();
    if (!question) return;
    setSchedulerPrompt("");
    setSchedulerMessages((current) => [...current, { role: "user", text: question }]);

    try {
      const response = await fetch(`${API_URL}/api/ai/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: `Scheduler request: ${question}. Use my timeline, deadlines, focus windows, workload, and productivity data.`,
          provider: aiProvider,
          history: schedulerMessages.slice(-6)
        })
      }).then((res) => res.json());

      setSchedulerMessages((current) => [...current, { role: "assistant", text: response.reply }]);
    } catch {
      setSchedulerMessages((current) => [...current, { role: "assistant", text: "I could not reach the scheduling AI. Try again after the backend is ready." }]);
    }
  }

  async function askTeamAI(text = teamPrompt) {
    const question = text.trim();
    if (!question) return;
    setTeamPrompt("");
    setTeamMessages((current) => [...current, { role: "user", text: question }]);

    try {
      const response = await fetch(`${API_URL}/api/ai/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: `Team collaboration request: ${question}. Use workload, sprint board, blockers, activity, skills, and risk context.`,
          provider: aiProvider,
          history: teamMessages.slice(-6)
        })
      }).then((res) => res.json());

      setTeamMessages((current) => [...current, { role: "assistant", text: response.reply }]);
    } catch {
      setTeamMessages((current) => [...current, { role: "assistant", text: "I could not reach the team AI service. Try again after the backend is ready." }]);
    }
  }

  function moveScheduleBlock(blockId, targetTime) {
    setSchedule((current) => {
      const timeline = current?.timeline || [];
      return {
        ...current,
        timeline: timeline.map((block) => (block.id === blockId ? { ...block, time: targetTime, status: "AI rescheduled" } : block))
      };
    });
    showAction(`Schedule moved to ${targetTime}`);
  }

  function moveTeamTask(taskId, column) {
    setTeamBoard((current) => current.map((task) => (task.id === taskId ? { ...task, column } : task)));
    showAction(`Team task moved to ${column}`);
  }

  async function addTask(event) {
    event.preventDefault();
    if (!newTask.trim()) return;

    const response = await fetch(`${API_URL}/api/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: newTask, priority: "Medium", category: "Planning", status: "Backlog" })
    }).then((res) => res.json());

    setTasks((current) => [...current, response.task]);
    setNewTask("");
  }

  async function deleteTask(taskId) {
    await fetch(`${API_URL}/api/tasks/${taskId}`, { method: "DELETE" }).catch(() => null);
    setTasks((current) => current.filter((task) => task.id !== taskId));
    showAction("Task deleted");
  }

  async function completeTask(taskId) {
    const response = await fetch(`${API_URL}/api/tasks/${taskId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "Done" })
    }).then((res) => res.json()).catch(() => null);
    setTasks((current) => current.map((task) => (task.id === taskId ? response?.task || { ...task, status: "Done" } : task)));
    showAction("Task completed");
  }

  async function runAutomation() {
    const response = await fetch(`${API_URL}/api/automation/task-breakdown`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: newTask || "Improve productivity workflow" })
    }).then((res) => res.json());
    setAutomation(response);
    showAction("AI breakdown generated");
  }

  async function submitAuth(mode) {
    const endpoint = mode === "register" ? "register" : "login";
    const response = await fetch(`${API_URL}/api/auth/${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(authForm)
    }).then((res) => res.json());
    if (response.user) {
      setSession(response.user);
      showAction(`${mode === "register" ? "Registered" : "Logged in"} successfully`);
    } else {
      showAction(response.error || "Authentication failed");
    }
  }

  async function moveTask(taskId, status) {
    await fetch(`${API_URL}/api/tasks/${taskId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status })
    }).catch(() => null);
    setTasks((current) => current.map((task) => (task.id === taskId ? { ...task, status } : task)));
    showAction(`Task moved to ${status}`);
  }

  const isVisible = (view) => activeView === "dashboard" || activeView === view;

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><Sparkles size={22} /></div>
          <div>
            <strong>AI Workspace</strong>
            <span>Productivity intelligence</span>
          </div>
        </div>

        <nav className="nav-list">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button key={item.id} className={activeView === item.id ? "active" : ""} onClick={() => showAction(`${item.label} opened`, item.id)} aria-pressed={activeView === item.id}>
                <Icon size={18} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <section className="security-card">
          <ShieldCheck size={20} />
          <div>
            <strong>Protected workspace</strong>
            <span>JWT auth, encrypted passwords, roles, sessions</span>
          </div>
        </section>
      </aside>

      <section className="main-area">
        <header className="topbar">
          <div>
            <p className="eyebrow">Full-stack GenAI productivity platform</p>
            <h1>Professional AI Workspace</h1>
          </div>
          <div className="top-actions">
            <button className="icon-button" onClick={() => setTheme(theme === "light" ? "dark" : "light")} aria-label="Toggle theme">
              {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
            </button>
            <button className="primary-button" onClick={() => submitAuth("login")}><Lock size={17} /> Demo session active</button>
          </div>
        </header>
        {actionNotice && <div className="action-toast">{actionNotice}</div>}

        <section className="auth-strip">
          <div>
            <p className="eyebrow">Authentication & Security</p>
            <strong>{session ? `Signed in as ${session.name || session.email}` : "Demo login ready"}</strong>
            <span>
              JWT session, encrypted password hashing, role-ready protected routes. DB: {databaseStatus?.connected ? "Connected" : "Not connected"}
            </span>
          </div>
          <input value={authForm.name} onChange={(event) => setAuthForm({ ...authForm, name: event.target.value })} placeholder="Name" />
          <input value={authForm.email} onChange={(event) => setAuthForm({ ...authForm, email: event.target.value })} placeholder="Email" />
          <input value={authForm.password} onChange={(event) => setAuthForm({ ...authForm, password: event.target.value })} placeholder="Password" type="password" />
          <button onClick={() => submitAuth("login")}><ShieldCheck size={17} /> Login</button>
          <button className="secondary-button" onClick={() => submitAuth("register")}><Plus size={17} /> Register</button>
        </section>

        {isVisible("dashboard") && <section className="metric-grid">
          <Metric icon={Gauge} label="Productivity Score" value={`${metrics.score}%`} accent="blue" onClick={() => showAction("Analytics opened", "analytics")} />
          <Metric icon={Timer} label="Focus Hours" value={`${metrics.focusHours}h`} accent="teal" onClick={() => showAction("Scheduler opened", "scheduler")} />
          <Metric icon={CheckCircle2} label="Completed Tasks" value={metrics.completed} accent="green" onClick={() => showAction("Tasks opened", "tasks")} />
          <Metric icon={Bell} label="Pending Alerts" value={notifications.filter((item) => !item.read).length} accent="orange" onClick={() => showAction("Smart alerts opened", "scheduler")} />
        </section>}

        <section className="workspace-grid">
          {isVisible("tasks") && <motion.section className="panel task-panel" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <PanelHeader title="Task Management" subtitle="Kanban, table, calendar, priorities, subtasks" />
            <form className="task-create" onSubmit={addTask}>
              <input value={newTask} onChange={(event) => setNewTask(event.target.value)} placeholder="Add a smart task" />
              <button type="submit"><Plus size={17} /> Add</button>
              <button type="button" className="secondary-button" onClick={runAutomation}><Sparkles size={17} /> AI Breakdown</button>
            </form>
            <div className="segmented">
              <button className={taskView === "kanban" ? "selected" : ""} onClick={() => setTaskView("kanban")}>Kanban</button>
              <button className={taskView === "table" ? "selected" : ""} onClick={() => setTaskView("table")}><Table2 size={15} /> Table</button>
              <button className={taskView === "calendar" ? "selected" : ""} onClick={() => setTaskView("calendar")}><CalendarDays size={15} /> Calendar</button>
            </div>
            {taskView === "kanban" && <Kanban tasks={tasks} moveTask={moveTask} completeTask={completeTask} deleteTask={deleteTask} />}
            {taskView === "table" && <TaskTable tasks={tasks} />}
            {taskView === "calendar" && <CalendarView tasks={tasks} />}
          </motion.section>}

          {isVisible("copilot") && <motion.section className="panel copilot-panel" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <div className="copilot-header">
              <PanelHeader title="AI Copilot Assistant" subtitle="ChatGPT/Gemini-style workspace assistant with provider routing and task context" />
              <div className="provider-row">
                <label htmlFor="provider">AI model</label>
                <select id="provider" value={aiProvider} onChange={(event) => setAiProvider(event.target.value)}>
                  <option value="auto">Auto best available</option>
                  <option value="openai">OpenAI</option>
                  <option value="gemini">Gemini</option>
                  <option value="demo">Demo mode</option>
                </select>
              </div>
            </div>
            <div className="suggestion-row">
              {[
                "Plan my day using my highest priority tasks",
                "Break down the hardest task into subtasks",
                "What should I work on first and why?",
                "Generate a weekly productivity report"
              ].map((item) => (
                <button key={item} onClick={() => useSuggestedPrompt(item)}>{item}</button>
              ))}
            </div>
            <div className="messages">
              {messages.map((message, index) => (
                <article key={index} className={`message ${message.role}`}>
                  <div className="message-meta">
                    <strong>{message.role === "user" ? "You" : message.providerLabel || "Copilot"}</strong>
                    {message.model && <span>{message.model}</span>}
                    {message.usedWorkspaceContext && <span>workspace context</span>}
                  </div>
                  <FormattedMessage text={message.text} />
                  {message.qualityWarnings?.length > 0 && (
                    <div className="quality-warning">
                      {message.qualityWarnings.map((warning) => <span key={warning}>{warning}</span>)}
                    </div>
                  )}
                </article>
              ))}
              {isAiThinking && <article className="message assistant thinking"><span /> <span /> <span /></article>}
            </div>
            <form className="prompt-row" onSubmit={sendPrompt}>
              <input value={prompt} onChange={(event) => setPrompt(event.target.value)} placeholder="Ask AI to plan, prioritize, or summarize work" />
              <button type="submit" aria-label="Send prompt" disabled={isAiThinking}><Send size={18} /></button>
            </form>
            {automation && (
              <div className="automation-box">
                <strong>AI Task Automation</strong>
                <p>{automation.recommendation}</p>
                <ul>{automation.subtasks.map((item) => <li key={item}>{item}</li>)}</ul>
              </div>
            )}
          </motion.section>}
        </section>

        {isVisible("analytics") && <AnalyticsSection analytics={analytics} reports={reports} notifications={notifications} useSuggestedPrompt={useSuggestedPrompt} showAction={showAction} />}

        {activeView === "scheduler" && (
          <SchedulerSection
            schedule={schedule}
            notifications={notifications}
            schedulerPrompt={schedulerPrompt}
            setSchedulerPrompt={setSchedulerPrompt}
            schedulerMessages={schedulerMessages}
            askSchedulerAI={askSchedulerAI}
            moveScheduleBlock={moveScheduleBlock}
            showAction={showAction}
          />
        )}

        {activeView === "team" && (
          <TeamSection
            team={team}
            teamBoard={teamBoard}
            moveTeamTask={moveTeamTask}
            teamPrompt={teamPrompt}
            setTeamPrompt={setTeamPrompt}
            teamMessages={teamMessages}
            askTeamAI={askTeamAI}
            showAction={showAction}
          />
        )}

        <section className="lower-grid">
        </section>
      </section>
    </main>
  );
}

function Metric({ icon: Icon, label, value, accent, onClick }) {
  const content = (
    <>
      <Icon size={20} />
      <span>{label}</span>
      <strong>{value}</strong>
    </>
  );

  if (onClick) {
    return <button type="button" className={`metric-card ${accent} clickable-card`} onClick={onClick}>{content}</button>;
  }

  return <section className={`metric-card ${accent}`}>{content}</section>;
}

function PanelHeader({ title, subtitle }) {
  return (
    <div className="panel-header">
      <div>
        <h2>{title}</h2>
        <p>{subtitle}</p>
      </div>
      <Network size={18} />
    </div>
  );
}

function FormattedMessage({ text }) {
  const lines = String(text || "").split("\n");

  return (
    <div className="formatted-message">
      {lines.map((line, index) => {
        const trimmed = line.trim();
        if (!trimmed) return <br key={index} />;
        if (trimmed.startsWith("### ")) return <h4 key={index}>{trimmed.replace("### ", "")}</h4>;
        if (/^\d+\.\s/.test(trimmed)) return <p className="numbered-line" key={index}>{trimmed}</p>;
        if (trimmed.startsWith("- ")) return <p className="bullet-line" key={index}>{trimmed.slice(2)}</p>;
        return <p key={index}>{trimmed}</p>;
      })}
    </div>
  );
}

function AnalyticsSection({ analytics, reports, notifications, useSuggestedPrompt, showAction }) {
  const data = analytics || {};
  const smartScores = data.smartScores || [
    { label: "Productivity", value: 86 },
    { label: "Focus", value: 76 },
    { label: "Consistency", value: 92 },
    { label: "AI efficiency", value: 84 }
  ];
  const heatmap = data.heatmap || [
    [2, 4, 5, 3, 4, 2, 1],
    [3, 5, 4, 5, 3, 2, 2],
    [4, 3, 5, 4, 5, 3, 2],
    [1, 2, 3, 4, 4, 5, 3]
  ];
  const rowLabels = data.heatmapLabels?.rows || ["Morning", "Afternoon", "Evening", "Night"];

  return (
    <section className="analytics-page">
      <div className="analytics-top">
        {smartScores.map((score) => (
          <article className="ai-score-card" key={score.label}>
            <span>{score.label}</span>
            <strong>{score.value}%</strong>
            <progress value={score.value} max="100" />
          </article>
        ))}
      </div>

      <div className="analytics-layout">
        <section className="panel ai-main-analytics">
          <PanelHeader title="AI Insights Graph" subtitle="Productivity prediction, focus analytics, and trend forecasting" />
          <div className="chart-grid">
            <div className="chart-tile">
              <h3>Weekly Performance Trend</h3>
              <div className="chart-box"><LineChart data={data.weeklyProgress || [62, 68, 73, 79, 84, 86, 88]} /></div>
            </div>
            <div className="chart-tile">
              <h3>Focus Hours</h3>
              <div className="chart-box"><BarChart data={data.focusHours || [3.5, 4, 5.5, 4.5, 6, 3, 4.5]} /></div>
            </div>
            <div className="chart-tile">
              <h3>AI Trend Forecast</h3>
              <div className="chart-box"><ForecastChart data={data.forecast || [88, 86, 83, 89, 91, 93, 90]} /></div>
            </div>
            <div className="chart-tile">
              <h3>Completion Growth</h3>
              <div className="chart-box"><CompletionChart data={data.completionGrowth || [4, 7, 9, 12, 14, 18, 21]} /></div>
            </div>
          </div>
        </section>

        <aside className="analytics-right">
          <section className="panel">
            <PanelHeader title="AI Predictions" subtitle="Forecasted productivity and risk" />
            <div className="prediction-list">
              {(data.predictions || []).map((item) => (
                <article className={`prediction-card ${item.tone} clickable-card`} key={item.label} onClick={() => useSuggestedPrompt(`Explain this prediction: ${item.label} ${item.value}`)}>
                  <span>{item.label}</span>
                  <strong>{item.value}</strong>
                  <p>{item.detail}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="panel">
            <PanelHeader title="AI Recommendations" subtitle="Live optimization suggestions" />
            <div className="recommendation-stack">
              {(data.recommendations || []).map((item) => <button key={item} onClick={() => useSuggestedPrompt(item)}>{item}</button>)}
            </div>
          </section>
        </aside>
      </div>

      <div className="analytics-bottom">
        <section className="panel">
          <PanelHeader title="Productivity Heatmap" subtitle="Green is high productivity, red is low productivity" />
          <div className="ai-heatmap">
            {heatmap.map((row, rowIndex) => (
              <div className="heatmap-row" key={rowLabels[rowIndex]}>
                <span>{rowLabels[rowIndex]}</span>
                {row.map((level, index) => <i key={`${rowIndex}-${index}`} data-level={level} />)}
              </div>
            ))}
          </div>
        </section>

        <section className="panel">
          <PanelHeader title="Goal Tracking" subtitle="Progress, effort, predicted completion" />
          <div className="goal-list">
            {(data.goals || []).map((goal) => (
              <article className="clickable-card soft-click" key={goal.title} onClick={() => useSuggestedPrompt(`Create a plan for goal: ${goal.title}`)}>
                <strong>{goal.title}</strong>
                <progress value={goal.progress} max="100" />
                <span>{goal.progress}% complete • {goal.remainingEffort} left • {goal.predictedCompletion}</span>
              </article>
            ))}
          </div>
        </section>

        <section className="panel">
          <PanelHeader title="Work Pattern Analysis" subtitle="Behavior, sentiment, and anomaly detection" />
          <div className="pattern-list">
            <p className="clickable-line" onClick={() => showAction("Best session selected")}><strong>Best session:</strong> {data.behavior?.bestSession || "Wednesday 10 AM"}</p>
            <p className="clickable-line" onClick={() => useSuggestedPrompt("Build my schedule around my best work window")}><strong>Best work window:</strong> {data.behavior?.bestWorkWindow || "9 PM - 11 PM"}</p>
            <p className="clickable-line" onClick={() => useSuggestedPrompt("Analyze my work sentiment and burnout risk")}><strong>Sentiment:</strong> {data.behavior?.sentiment || "Motivated with mild deadline stress"}</p>
            {(data.anomalies || []).map((item) => <p className="clickable-line" key={item} onClick={() => useSuggestedPrompt(`Fix this anomaly: ${item}`)}><strong>Anomaly:</strong> {item}</p>)}
          </div>
        </section>

        <section className="panel">
          <PanelHeader title="AI Workload Balancer" subtitle="Stress, free time, and schedule optimization" />
          <div className="workload-box">
            <strong>{data.workloadBalancer?.stressLevel || "Moderate"} stress</strong>
            <span>{data.workloadBalancer?.freeTime || "3.5h today"} free</span>
            <p>{data.workloadBalancer?.action || "Reserve a focused block for high-priority work."}</p>
          </div>
          <div className="report-card">
            <strong>{reports?.weekly?.title || "Weekly AI Report"}</strong>
            <p>{reports?.weekly?.summary || "Auto-report generation is ready for Sunday."}</p>
          </div>
        </section>
      </div>

      <button className="floating-ai" onClick={() => useSuggestedPrompt("Why did my productivity drop and how should I optimize today?")}>
        <Bot size={18} />
        Ask analytics AI
      </button>

      <div className="smart-alerts">
        {(notifications || []).slice(0, 2).map((item) => <button key={item.id} onClick={() => useSuggestedPrompt(`Act on this notification: ${item.message}`)}>{item.message}</button>)}
      </div>
    </section>
  );
}

function SchedulerSection({ schedule, notifications, schedulerPrompt, setSchedulerPrompt, schedulerMessages, askSchedulerAI, moveScheduleBlock, showAction }) {
  const data = schedule || {};
  const stats = data.stats || { focusHours: 6.5, highPriorityTasks: 3, aiScore: 92, meetingCount: 4, deadlineRisk: 18, tasksCompleted: 14 };
  const timeline = data.timeline || [];
  const calendarDays = data.calendar?.days || [];
  const timeSlots = ["08:30", "09:15", "11:30", "13:00", "15:00", "18:00"];
  const schedulerActions = [
    { label: "Auto Schedule", prompt: "Run AI auto scheduling engine and generate my optimized day plan" },
    { label: "Balance Workload", prompt: "Balance my workload across focus sessions, meetings, and breaks" },
    { label: "Predict Risks", prompt: "Predict missed deadlines, overload, and delayed tasks in my schedule" },
    { label: "Weekly Report", prompt: "Generate a weekly scheduler report with focus hours, risks, and improvements" },
    { label: "Voice Command", prompt: "Create a task from this voice command: Schedule backend work tomorrow at 6 PM" }
  ];

  function handleSlotClick(slot) {
    const hasBlocks = timeline.some((item) => item.time === slot);
    askSchedulerAI(hasBlocks ? `Review all schedule blocks around ${slot}` : `Suggest the best task for the empty ${slot} slot`);
  }

  return (
    <section className="scheduler-page">
      <div className="scheduler-neural-bg" />
      <div className="scheduler-top">
        <Metric icon={Timer} label="Today's Focus Hours" value={`${stats.focusHours}h`} accent="teal" onClick={() => askSchedulerAI("Analyze today's focus hours and improve deep work blocks")} />
        <Metric icon={ClipboardList} label="High Priority Tasks" value={stats.highPriorityTasks} accent="orange" onClick={() => askSchedulerAI("Prioritize all high-priority tasks by deadline risk")} />
        <Metric icon={Gauge} label="AI Productivity Score" value={`${stats.aiScore}%`} accent="blue" onClick={() => askSchedulerAI("Explain my AI productivity score and how to improve it")} />
        <Metric icon={CalendarDays} label="Meetings" value={stats.meetingCount} accent="green" onClick={() => askSchedulerAI("Optimize meetings around focus blocks and deadlines")} />
        <Metric icon={Bell} label="Deadline Risk" value={`${stats.deadlineRisk}%`} accent="orange" onClick={() => askSchedulerAI("Reduce my deadline risk with a rescheduled plan")} />
      </div>

      <div className="scheduler-action-bar">
        {schedulerActions.map((action) => (
          <button type="button" key={action.label} onClick={() => askSchedulerAI(action.prompt)}>
            <Sparkles size={15} />
            {action.label}
          </button>
        ))}
      </div>

      <div className="scheduler-command-grid">
        <section className="panel scheduler-timeline-panel">
          <PanelHeader title="AI Dynamic Timeline Scheduler" subtitle="Drag blocks into smarter time slots. Priority colors show urgency." />
          <div className="timeline-board">
            {timeSlots.map((slot) => (
              <div className="timeline-slot clickable-card" key={slot} onClick={() => handleSlotClick(slot)} onDragOver={(event) => event.preventDefault()} onDrop={(event) => moveScheduleBlock(Number(event.dataTransfer.getData("scheduleId")), slot)}>
                <button type="button" className="slot-time" onClick={(event) => { event.stopPropagation(); askSchedulerAI(`Optimize the ${slot} time block`); }}>{slot}</button>
                <div className="slot-items">
                  {timeline.filter((item) => item.time === slot).map((item) => (
                    <article className={`schedule-block ${item.priority.toLowerCase()} clickable-card`} key={item.id} draggable onClick={(event) => { event.stopPropagation(); askSchedulerAI(`Optimize this schedule block: ${item.title}`); }} onDragStart={(event) => event.dataTransfer.setData("scheduleId", item.id)}>
                      <div>
                        <strong>{item.title}</strong>
                        <span>{item.duration} • {item.status}</span>
                      </div>
                      <button type="button" className="progress-action" onClick={(event) => { event.stopPropagation(); askSchedulerAI(`Update progress and next action for ${item.title}`); }}>
                        <progress value={item.progress} max="100" />
                        <span>{item.progress}%</span>
                      </button>
                    </article>
                  ))}
                  {!timeline.some((item) => item.time === slot) && (
                    <button type="button" className="empty-slot-action" onClick={(event) => { event.stopPropagation(); askSchedulerAI(`Fill the empty ${slot} slot with the best task`); }}>
                      Add smart block
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="panel scheduler-assistant-panel">
          <PanelHeader title="AI Smart Assistant" subtitle="Optimize workload, deadlines, focus blocks, and study plans" />
          <div className="scheduler-prompt-chips">
            {(data.assistantPrompts || ["Optimize my schedule", "Generate study plan", "Reduce workload today"]).map((item) => (
              <button key={item} onClick={() => askSchedulerAI(item)}>{item}</button>
            ))}
          </div>
          <div className="scheduler-chat">
            {schedulerMessages.map((message, index) => (
              <article className={`mini-message ${message.role}`} key={`${message.role}-${index}`}>
                <FormattedMessage text={message.text} />
              </article>
            ))}
          </div>
          <form className="scheduler-input" onSubmit={(event) => { event.preventDefault(); askSchedulerAI(); }}>
            <input value={schedulerPrompt} onChange={(event) => setSchedulerPrompt(event.target.value)} placeholder="Ask AI to optimize schedule" />
            <button type="submit"><Send size={17} /></button>
          </form>
        </section>

        <aside className="scheduler-right">
          <section className="panel calendar-panel">
            <PanelHeader title="Smart Calendar" subtitle={`${data.calendar?.month || "May 2026"} • ${data.calendar?.streak || 9} day streak`} />
            <div className="smart-calendar">
              {calendarDays.map((day) => (
                <article className={day.deadline ? "deadline-day clickable-card" : "clickable-card"} data-intensity={day.intensity} key={day.day} onClick={() => askSchedulerAI(`Review schedule for May ${day.day}`)}>
                  <strong>{day.day}</strong>
                  <span>{day.badges?.join(" • ")}</span>
                </article>
              ))}
            </div>
          </section>

          <section className="panel smart-sidebar">
            <PanelHeader title="Smart Right Sidebar" subtitle="Alerts, deadlines, team activity" />
            {(data.notifications || notifications.map((item) => item.message)).slice(0, 4).map((item) => <p className="clickable-line" key={item} onClick={() => askSchedulerAI(item)}><Bell size={14} /> {item}</p>)}
            <button type="button" className="sidebar-action" onClick={() => askSchedulerAI("Create smart notifications for all upcoming deadlines")}>
              <Bell size={15} />
              Generate smart alerts
            </button>
          </section>
        </aside>
      </div>

      <div className="scheduler-bottom">
        <section className="panel focus-mode-card">
          <PanelHeader title="AI Focus Mode" subtitle="Pomodoro, deep work, distraction tracking" />
          <div className="focus-ring clickable-card" onClick={() => { showAction("Focus timer started"); askSchedulerAI("Start focus mode and adjust Pomodoro timing for my current workload"); }}>
            <strong>{data.focusMode?.pomodoro?.focusMinutes || 50}</strong>
            <span>min focus</span>
          </div>
          <div className="focus-details">
            <button type="button" onClick={() => askSchedulerAI(`Optimize active focus session: ${data.focusMode?.activeSession || "Backend API integration"}`)}><strong>Active:</strong> {data.focusMode?.activeSession || "Backend API integration"}</button>
            <button type="button" onClick={() => askSchedulerAI("Adjust my break timing using Pomodoro intelligence")}><strong>Break:</strong> {data.focusMode?.pomodoro?.breakMinutes || 10} min</button>
            <button type="button" onClick={() => askSchedulerAI("Reduce distractions and improve focus consistency")}><strong>Distractions:</strong> {data.focusMode?.distractions || 3}</button>
            <button type="button" onClick={() => askSchedulerAI("Analyze deep work readiness and recommend the next session")}><strong>Readiness:</strong> {data.focusMode?.deepWorkReadiness || "High"}</button>
          </div>
        </section>

        <section className="panel">
          <PanelHeader title="Weekly AI Insights" subtitle="Routine learning and productivity intelligence" />
          <div className="insight-list">
            {(data.insights || []).map((item) => <p className="clickable-line" key={item} onClick={() => askSchedulerAI(item)}><Sparkles size={14} /> {item}</p>)}
          </div>
        </section>

        <section className="panel">
          <PanelHeader title="Deadline Prediction" subtitle="Missed deadline and overload detection" />
          <div className="prediction-list">
            {(data.predictions || []).map((item) => (
              <article className="prediction-card warning clickable-card" key={item.label} onClick={() => askSchedulerAI(`Reduce this risk: ${item.label}`)}>
                <span>{item.label}</span>
                <strong>{item.value}</strong>
                <p>{item.detail}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="panel">
          <PanelHeader title="Team Scheduler" subtitle="Availability and workload balancing" />
          <div className="team-list">
            {(data.teamSchedule || []).map((member) => (
              <div className="team-row clickable-line" key={member.name} onClick={() => askSchedulerAI(`Optimize team schedule and workload for ${member.name}`)}>
                <span>{member.name} • {member.availability}</span>
                <progress value={member.load} max="100" />
              </div>
            ))}
            <button type="button" className="sidebar-action" onClick={() => askSchedulerAI("Balance the full team schedule using availability, workload, meetings, and deadlines")}>
              <Users size={15} />
              Balance team schedule
            </button>
          </div>
        </section>
      </div>
    </section>
  );
}

function TeamSection({ team, teamBoard, moveTeamTask, teamPrompt, setTeamPrompt, teamMessages, askTeamAI, showAction }) {
  const data = team || {};
  const stats = data.stats || { onlineMembers: 12, tasksCompleted: 48, aiEfficiency: 91, pendingBlockers: 3, sprintProgress: 68, productivity: 87 };
  const columns = data.board?.columns || ["Backlog", "In Progress", "Review", "Testing", "Completed"];
  const boardTasks = teamBoard.length ? teamBoard : data.board?.tasks || [];

  return (
    <section className="team-page">
      <div className="team-top">
        <Metric icon={Users} label="Members Online" value={stats.onlineMembers} accent="blue" />
        <Metric icon={CheckCircle2} label="Tasks Completed" value={stats.tasksCompleted} accent="green" />
        <Metric icon={Sparkles} label="AI Efficiency" value={`${stats.aiEfficiency}%`} accent="teal" />
        <Metric icon={Bell} label="Pending Blockers" value={stats.pendingBlockers} accent="orange" />
        <Metric icon={Gauge} label="Sprint Progress" value={`${stats.sprintProgress}%`} accent="blue" />
      </div>

      <div className="team-command-grid">
        <section className="panel team-board-panel">
          <PanelHeader title="Smart Team Workspace Board" subtitle="Shared sprint workflow with AI recommendations and drag/drop updates" />
          <div className="team-kanban">
            {columns.map((column) => (
              <section className="team-column" key={column} onDragOver={(event) => event.preventDefault()} onDrop={(event) => moveTeamTask(Number(event.dataTransfer.getData("teamTaskId")), column)}>
                <h3>{column}</h3>
                {boardTasks.filter((task) => task.column === column).map((task) => (
                  <article className={`team-task ${task.priority.toLowerCase()}`} key={task.id} draggable onClick={() => askTeamAI(`Suggest best owner and next action for ${task.title}`)} onDragStart={(event) => event.dataTransfer.setData("teamTaskId", task.id)}>
                    <strong>{task.title}</strong>
                    <span>{task.owner} • {task.priority}</span>
                    <progress value={task.progress} max="100" />
                    <div>{task.skills.map((skill) => <small key={skill}>{skill}</small>)}</div>
                  </article>
                ))}
              </section>
            ))}
          </div>
        </section>

        <section className="panel team-ai-panel">
          <PanelHeader title="AI Team Assistant" subtitle="Workload balancing, sprint planning, blocker detection" />
          <div className="scheduler-prompt-chips">
            {(data.assistantPrompts || ["Who has highest workload?", "Generate sprint tasks", "Detect blockers"]).map((item) => (
              <button key={item} onClick={() => askTeamAI(item)}>{item}</button>
            ))}
          </div>
          <div className="scheduler-chat">
            {teamMessages.map((message, index) => (
              <article className={`mini-message ${message.role}`} key={`${message.role}-${index}`}>
                <FormattedMessage text={message.text} />
              </article>
            ))}
          </div>
          <form className="scheduler-input" onSubmit={(event) => { event.preventDefault(); askTeamAI(); }}>
            <input value={teamPrompt} onChange={(event) => setTeamPrompt(event.target.value)} placeholder="Ask team AI" />
            <button type="submit"><Send size={17} /></button>
          </form>
        </section>

        <aside className="team-right">
          <section className="panel">
            <PanelHeader title="Live Team Activity" subtitle="Commits, tasks, meetings, AI suggestions" />
            <div className="activity-feed">
              {(data.activity || []).map((item) => {
                const text = typeof item === "string" ? item : `${item.actor} ${item.action}`;
                return <p className="clickable-line" key={text} onClick={() => askTeamAI(`Summarize activity: ${text}`)}><span /> {text}</p>;
              })}
            </div>
          </section>
          <section className="panel">
            <PanelHeader title="AI Recommendations" subtitle="Smart team optimization" />
            <div className="recommendation-stack">
            {(data.recommendations || []).map((item) => <button key={item} onClick={() => askTeamAI(item)}>{item}</button>)}
            </div>
          </section>
        </aside>
      </div>

      <div className="team-bottom">
        <section className="panel">
          <PanelHeader title="Modern Team Cards" subtitle="AI scores, skills, load, online status" />
          <div className="member-card-grid">
            {(data.workload || []).map((member) => (
              <article className="member-card clickable-card" key={member.name} onClick={() => askTeamAI(`Analyze workload and skills for ${member.name}`)}>
                <div className="avatar-row">
                  <span className="avatar">{member.name.slice(0, 1)}</span>
                  <i className={member.online ? "online" : ""} />
                </div>
                <strong>{member.name}</strong>
                <p>{member.role} • {member.badge}</p>
                <progress value={member.load} max="100" />
                <div>{member.skills.map((skill) => <small key={skill}>{skill}</small>)}</div>
              </article>
            ))}
          </div>
        </section>

        <section className="panel">
          <PanelHeader title="AI Blocker Detection" subtitle="Bottlenecks, missed deadlines, slow paths" />
          <div className="prediction-list">
            {(data.blockers || []).map((item) => (
              <article className="prediction-card danger clickable-card" key={item} onClick={() => askTeamAI(`Resolve blocker: ${item}`)}>
                <strong>Blocker</strong>
                <p>{item}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="panel">
          <PanelHeader title="AI Meeting Summary" subtitle="Summary, action items, follow-up tasks" />
          <div className="meeting-summary clickable-card" onClick={() => askTeamAI("Generate follow-up tasks from meeting summary")}>
            <strong>{data.meetingSummary?.title || "AI Sprint Sync Summary"}</strong>
            {(data.meetingSummary?.bullets || []).map((item) => <p key={item}>- {item}</p>)}
            {(data.meetingSummary?.actionItems || []).map((item) => <span key={item}>{item}</span>)}
          </div>
        </section>

        <section className="panel">
          <PanelHeader title="Leaderboard & Risk" subtitle="Gamification and delivery prediction" />
          <div className="leaderboard">
            {(data.leaderboard || []).map((member, index) => (
              <p className="clickable-line" key={member.name} onClick={() => showAction(`${member.name} leaderboard profile selected`)}><strong>#{index + 1}</strong> {member.name} • {member.score}% • {member.badge}</p>
            ))}
          </div>
          <div className="report-card clickable-card" onClick={() => askTeamAI("Create risk mitigation plan")}>
            <strong>Delivery risk {data.risk?.deliveryRisk || "+18%"}</strong>
            <p>{data.risk?.mitigation || "Run blocker review before deployment."}</p>
          </div>
        </section>
      </div>
    </section>
  );
}

function Kanban({ tasks, moveTask, completeTask, deleteTask }) {
  return (
    <div className="kanban">
      {columns.map((column) => (
        <section className="kanban-column" key={column} onDragOver={(event) => event.preventDefault()} onDrop={(event) => moveTask(Number(event.dataTransfer.getData("taskId")), column)}>
          <h3>{column}</h3>
          {tasks.filter((task) => task.status === column).map((task) => (
            <article className="task-card" key={task.id} draggable onDragStart={(event) => event.dataTransfer.setData("taskId", task.id)}>
              <div>
                <strong>{task.title}</strong>
                <span>{task.category} • {task.assignee}</span>
              </div>
              <p>{task.description}</p>
              <footer><span className={`priority ${task.priority.toLowerCase()}`}>{task.priority}</span><small>{task.deadline}</small></footer>
              <div className="task-actions">
                <button onClick={() => completeTask(task.id)}>Complete</button>
                <button className="danger-button" onClick={() => deleteTask(task.id)}>Delete</button>
              </div>
            </article>
          ))}
        </section>
      ))}
    </div>
  );
}

function TaskTable({ tasks }) {
  return (
    <div className="table-wrap">
      <table>
        <thead><tr><th>Task</th><th>Priority</th><th>Status</th><th>Due</th><th>Owner</th></tr></thead>
        <tbody>{tasks.map((task) => <tr key={task.id}><td>{task.title}</td><td>{task.priority}</td><td>{task.status}</td><td>{task.deadline}</td><td>{task.assignee}</td></tr>)}</tbody>
      </table>
    </div>
  );
}

function CalendarView({ tasks }) {
  return <div className="calendar-grid">{tasks.map((task) => <article key={task.id}><strong>{task.deadline}</strong><span>{task.title}</span></article>)}</div>;
}

function TimelineItem({ time, text }) {
  return <div className="timeline-item"><span>{time}</span><p>{text}</p></div>;
}

createRoot(document.getElementById("root")).render(<App />);
