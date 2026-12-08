import { useState, useEffect, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  IconDashboard,
  IconAnalytics,
  IconProjects,
  IconUsers,
  IconActivity,
  IconSettings,
  IconBell,
  IconSearch,
  IconLogout,
  IconPlus,
  IconMenu,
  IconClose,
  IconCheckCircle,
  IconTrendingUp,
  IconTrendingDown,
  IconShield,
  IconSparkles,
  IconFilter,
  IconDownload,
  IconRefresh,
  IconUser,
  IconMail
} from "../components/Icons";
import { fetchTasks, createTask, updateTask } from "../services/taskService";
import { fetchProjects, createProjectApi } from "../services/projectService";
import { getAllUsers } from "../services/userService";
import SpringBootGuideModal from "../components/SpringBootGuideModal";

function Dashboard() {
  const location = useLocation();
  const navigate = useNavigate();

  // Load user from router state OR localStorage, or provide a rich fallback demo profile
  const [currentUser, setCurrentUser] = useState(() => {
    if (location.state?.user) {
      return location.state.user;
    }
    const cached = localStorage.getItem("auth_user");
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch {
        // ignore JSON parse error
      }
    }
    return {
      id: 1042,
      name: "Alex Morgan",
      email: "alex.morgan@nexus.io",
      role: "Lead Platform Engineer",
      department: "Cloud Architecture",
    };
  });

  // Navigation tabs
  const [activeTab, setActiveTab] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Notifications popup
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([
    { id: 1, title: "Backend API Connected", time: "Just now", type: "success", text: "Successfully authenticated with Spring Gateway on port 8080." },
    { id: 2, title: "System Health Optimal", time: "12m ago", type: "info", text: "Cloud nodes reporting 99.98% latency within SLA." },
    { id: 3, title: "Security Audit Passed", time: "1h ago", type: "security", text: "Zero vulnerabilities detected in latest scan." },
  ]);

  // Chart time range filter
  const [timeRange, setTimeRange] = useState("7d");

  // Interactive Task List State
  const [tasks, setTasks] = useState([
    { id: 1, title: "Review Spring Boot auth JWT token lifespan", category: "Backend", completed: true, priority: "High" },
    { id: 2, title: "Integrate WebSocket for real-time notification alerts", category: "Frontend", completed: false, priority: "Medium" },
    { id: 3, title: "Verify database indexing on user credentials table", category: "Database", completed: false, priority: "High" },
    { id: 4, title: "Configure production CORS headers for client domains", category: "Security", completed: true, priority: "Low" },
  ]);
  const [newTaskInput, setNewTaskInput] = useState("");

  // Projects State
  const [projects, setProjects] = useState([
    { id: 1, name: "Nexus Identity Service", progress: 92, status: "Active", team: ["AM", "SK", "JD"], deadline: "Oct 28, 2026", priority: "High" },
    { id: 2, name: "Enterprise Analytics V3", progress: 68, status: "In Progress", team: ["DL", "AM"], deadline: "Nov 14, 2026", priority: "Medium" },
    { id: 3, name: "Zero-Trust Gateway Config", progress: 45, status: "In Progress", team: ["SK", "RC"], deadline: "Dec 02, 2026", priority: "Urgent" },
    { id: 4, name: "Customer Portal Redesign", progress: 100, status: "Completed", team: ["AM", "JD"], deadline: "Oct 10, 2026", priority: "Completed" },
  ]);

  // Create Project Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newProject, setNewProject] = useState({ name: "", priority: "Medium", deadline: "Nov 30, 2026" });

  // Profile Details Modal
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  // Spring Boot Integration & Practice Guide Modal
  const [isGuideModalOpen, setIsGuideModalOpen] = useState(false);
  const [isBackendTasksConnected, setIsBackendTasksConnected] = useState(false);
  const [isBackendUsersConnected, setIsBackendUsersConnected] = useState(false);
  const [teamMembers, setTeamMembers] = useState([]);

  // Status of backend connection test
  const [backendStatus, setBackendStatus] = useState("checking"); // 'checking' | 'connected' | 'offline'

  // Ping backend on mount and fetch tasks & team
  useEffect(() => {
    let isMounted = true;
    const checkBackend = async () => {
      try {
        const res = await fetch("http://localhost:8080/api/tasks", {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        }).catch(() => null);

        if (isMounted) {
          setBackendStatus(res && res.status < 500 ? "connected" : "offline");
        }
      } catch {
        if (isMounted) setBackendStatus("offline");
      }
    };

    const loadTasksData = async () => {
      const result = await fetchTasks();
      if (isMounted && result && result.data) {
        setTasks(result.data);
        setIsBackendTasksConnected(result.isBackendConnected);
      }
    };

    const loadUsersData = async () => {
      const result = await getAllUsers();
      if (isMounted && result && result.data) {
        setTeamMembers(result.data);
        setIsBackendUsersConnected(result.isBackendConnected);
      }
    };

    const loadProjectsData = async () => {
      const result = await fetchProjects();
      if (isMounted && result?.isBackendConnected && Array.isArray(result.data)) {
        // Keep the dashboard's UI fields consistent with the backend response.
        setProjects(result.data.map((project) => ({
          ...project,
          id: project.id ?? project.projectId ?? Date.now() + Math.random(),
          name: project.name ?? project.projectName ?? "Untitled Project",
          progress: Number(project.progress ?? 0),
          status: project.status ?? "In Progress",
          team: Array.isArray(project.team) ? project.team : ["AM"],
          deadline: project.deadline ?? "Not set",
          priority: project.priority ?? "Medium",
        })));
      }
    };

    checkBackend();
    loadTasksData();
    loadUsersData();
    loadProjectsData();
    return () => { isMounted = false; };
  }, []);

  // Handle Logout
  const handleLogout = () => {
    localStorage.removeItem("auth_user");
    navigate("/login", { replace: true });
  };

  // Toggle Task Completion (Spring Boot / Practice sync)
  const toggleTask = async (id) => {
    const target = tasks.find(t => t.id === id);
    if (!target) return;
    const newStatus = !target.completed;
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: newStatus } : t));
    await updateTask(id, { completed: newStatus });
  };

  // Add Task (Spring Boot / Practice sync)
  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!newTaskInput.trim()) return;
    const taskPayload = {
      title: newTaskInput.trim(),
      category: "Spring Boot Practice",
      completed: false,
      priority: "Medium",
    };
    const result = await createTask(taskPayload);
    if (result && result.task) {
      setTasks(prev => [result.task, ...prev]);
    }
    setNewTaskInput("");
  };

  // Create Project (Spring Boot API with local UI fallback if API is unavailable)
  const handleCreateProject = async (e) => {
    e.preventDefault();

    const projectName = newProject.name.trim();
    if (!projectName) return;

    const payload = {
      name: projectName,
      priority: newProject.priority || "Medium",
      deadline: newProject.deadline.trim() || "Dec 15, 2026",
    };

    try {
      const createdProject = await createProjectApi(payload);
      const projectToAdd = {
        id: createdProject?.id ?? createdProject?.projectId ?? Date.now(),
        ...payload,
        ...(createdProject ?? {}),
        name: createdProject?.name ?? createdProject?.projectName ?? payload.name,
        progress: Number(createdProject?.progress ?? 15),
        status: createdProject?.status ?? "In Progress",
        team: Array.isArray(createdProject?.team) ? createdProject.team : ["AM"],
        deadline: createdProject?.deadline ?? payload.deadline,
        priority: createdProject?.priority ?? payload.priority,
      };

      setProjects((previousProjects) => [projectToAdd, ...previousProjects]);
    } catch (error) {
      console.error("Unable to create project:", error);
      // Keep the UI usable when the backend is offline.
      setProjects((previousProjects) => [{
        id: Date.now(),
        ...payload,
        progress: 15,
        status: "In Progress",
        team: ["AM"],
      }, ...previousProjects]);
    }

    setNewProject({ name: "", priority: "Medium", deadline: "" });
    setIsModalOpen(false);
  };

  // Chart data based on selected time range
  const chartPoints = useMemo(() => {
    if (timeRange === "7d") {
      return [
        { label: "Mon", val: 45, rev: 3200 },
        { label: "Tue", val: 58, rev: 4100 },
        { label: "Wed", val: 52, rev: 3900 },
        { label: "Thu", val: 78, rev: 5800 },
        { label: "Fri", val: 88, rev: 7200 },
        { label: "Sat", val: 96, rev: 8400 },
        { label: "Sun", val: 112, rev: 9600 },
      ];
    } else if (timeRange === "30d") {
      return [
        { label: "W1", val: 40, rev: 18500 },
        { label: "W2", val: 65, rev: 26200 },
        { label: "W3", val: 82, rev: 38400 },
        { label: "W4", val: 110, rev: 45300 },
      ];
    } else {
      return [
        { label: "Q1", val: 50, rev: 92000 },
        { label: "Q2", val: 75, rev: 115000 },
        { label: "Q3", val: 95, rev: 148000 },
        { label: "Q4", val: 120, rev: 194000 },
      ];
    }
  }, [timeRange]);

  // SVG Area path generator
  const maxVal = Math.max(...chartPoints.map(p => p.val));
  const svgHeight = 160;
  const svgWidth = 560;

  const pointsString = chartPoints
    .map((p, idx) => {
      const x = (idx / (chartPoints.length - 1)) * (svgWidth - 60) + 30;
      const y = svgHeight - (p.val / (maxVal * 1.15)) * (svgHeight - 40) - 20;
      return `${x},${y}`;
    })
    .join(" ");

  const areaPointsString = `${pointsString} ${svgWidth - 30},${svgHeight} 30,${svgHeight}`;

  return (
    <div className="dashboard-layout">
      {/* =========================================
          LEFT SIDEBAR NAVIGATION
      ========================================= */}
      <aside className={`dashboard-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="sidebar-header">
          <div className="brand-badge-icon">
            <IconSparkles size={22} />
          </div>
          <div className="brand-text-block">
            <span className="brand-logo-title">Nexus<span className="brand-accent">.OS</span></span>
            <span className="brand-badge-sub">Enterprise Portal</span>
          </div>
          <button className="sidebar-close-btn" onClick={() => setSidebarOpen(false)}>
            <IconClose size={20} />
          </button>
        </div>

        {/* Workspace info badge */}
        <div className="sidebar-workspace-chip">
          <span className="workspace-dot pulse-emerald"></span>
          <div className="workspace-info">
            <span className="workspace-name">Cloud Cluster US-East</span>
            <span className="workspace-status">Spring Gateway 8080</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <span className="nav-group-label">CORE PLATFORM</span>
          <button
            className={`nav-item-btn ${activeTab === "overview" ? "active" : ""}`}
            onClick={() => { setActiveTab("overview"); setSidebarOpen(false); }}
          >
            <IconDashboard size={19} />
            <span>Overview &amp; Stats</span>
            {activeTab === "overview" && <span className="active-glow-pill"></span>}
          </button>

          <button
            className={`nav-item-btn ${activeTab === "analytics" ? "active" : ""}`}
            onClick={() => { setActiveTab("analytics"); setSidebarOpen(false); }}
          >
            <IconAnalytics size={19} />
            <span>Analytics &amp; Trends</span>
            <span className="badge-tag">Live</span>
          </button>

          <button
            className={`nav-item-btn ${activeTab === "projects" ? "active" : ""}`}
            onClick={() => { setActiveTab("projects"); setSidebarOpen(false); }}
          >
            <IconProjects size={19} />
            <span>Projects &amp; Tasks</span>
            <span className="counter-pill">{projects.length}</span>
          </button>

          <button
            className={`nav-item-btn ${activeTab === "team" ? "active" : ""}`}
            onClick={() => { setActiveTab("team"); setSidebarOpen(false); }}
          >
            <IconUsers size={19} />
            <span>Team Directory</span>
          </button>

          <span className="nav-group-label">SYSTEM &amp; LOGS</span>
          <button
            className={`nav-item-btn ${activeTab === "activity" ? "active" : ""}`}
            onClick={() => { setActiveTab("activity"); setSidebarOpen(false); }}
          >
            <IconActivity size={19} />
            <span>Audit Trail</span>
          </button>

          <button
            className={`nav-item-btn ${activeTab === "settings" ? "active" : ""}`}
            onClick={() => { setActiveTab("settings"); setSidebarOpen(false); }}
          >
            <IconSettings size={19} />
            <span>System Settings</span>
          </button>
        </nav>

        {/* Storage / Resource Quota Card */}
        <div className="sidebar-quota-box">
          <div className="quota-header">
            <span>Storage Quota</span>
            <span className="quota-pct">74%</span>
          </div>
          <div className="quota-track">
            <div className="quota-bar" style={{ width: "74%" }}></div>
          </div>
          <span className="quota-note">37.2 GB of 50.0 GB used</span>
        </div>

        {/* Sidebar Footer User Card */}
        <div className="sidebar-footer">
          <div className="user-mini-profile" onClick={() => setIsProfileModalOpen(true)} title="Click to view full user profile">
            <div className="user-avatar-glow">
              {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : "U"}
            </div>
            <div className="user-details">
              <span className="user-name-text">{currentUser.name || "Enterprise User"}</span>
              <span className="user-email-text">{currentUser.email || "user@nexus.io"}</span>
            </div>
          </div>
          <button className="logout-icon-btn" onClick={handleLogout} title="Sign Out">
            <IconLogout size={18} />
          </button>
        </div>
      </aside>

      {/* Backdrop for mobile drawer */}
      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)}></div>}

      {/* =========================================
          MAIN CONTENT AREA
      ========================================= */}
      <div className="dashboard-main-wrapper">
        {/* TOP NAVIGATION BAR */}
        <header className="dashboard-topbar">
          <div className="topbar-left">
            <button
              className="mobile-hamburger-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
            >
              <IconMenu size={22} />
            </button>

            <div className="topbar-search-box">
              <IconSearch size={18} className="search-icon" />
              <input
                type="text"
                placeholder="Search transactions, projects, team..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <span className="search-shortcut">⌘K</span>
            </div>
          </div>

          <div className="topbar-right">
            {/* Live Backend Indicator */}
            <div className={`backend-live-indicator ${backendStatus}`} title="Local Spring Boot Backend Status (Port 8080)">
              <span className={`indicator-dot ${backendStatus === "connected" ? "pulse" : "offline"}`}></span>
              <span className="indicator-label">
                {backendStatus === "connected"
                  ? "Backend Online (8080)"
                  : backendStatus === "checking"
                  ? "Checking Backend..."
                  : "Backend Offline (Port 8080)"}
              </span>
            </div>

            {/* Spring Boot Practice Guide Trigger */}
            <button
              className="spring-guide-btn"
              onClick={() => setIsGuideModalOpen(true)}
              title="Learn how Spring Boot backend connects to this frontend"
            >
              <IconSparkles size={16} />
              <span>Spring Boot Guide</span>
            </button>

            {/* Quick action button */}
            <button
              className="quick-action-btn"
              onClick={() => setIsModalOpen(true)}
            >
              <IconPlus size={16} />
              <span>New Project</span>
            </button>

            {/* Notification Dropdown */}
            <div className="notification-bell-container">
              <button
                className={`bell-icon-btn ${showNotifications ? "active" : ""}`}
                onClick={() => setShowNotifications(!showNotifications)}
                aria-label="Toggle notifications"
              >
                <IconBell size={20} />
                <span className="bell-badge-count">{notifications.length}</span>
              </button>

              {showNotifications && (
                <div className="notifications-dropdown-menu">
                  <div className="notifications-menu-header">
                    <h4>Notifications</h4>
                    <span className="unread-chip">{notifications.length} Unread</span>
                  </div>
                  <div className="notifications-list">
                    {notifications.map((n) => (
                      <div key={n.id} className="notification-row">
                        <div className={`notif-icon-circle ${n.type}`}>
                          {n.type === "success" && <IconCheckCircle size={15} />}
                          {n.type === "security" && <IconShield size={15} />}
                          {n.type === "info" && <IconSparkles size={15} />}
                        </div>
                        <div className="notif-content">
                          <div className="notif-row-top">
                            <span className="notif-title">{n.title}</span>
                            <span className="notif-time">{n.time}</span>
                          </div>
                          <p className="notif-text">{n.text}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="notifications-menu-footer">
                    <button onClick={() => setNotifications([])}>Clear all alerts</button>
                  </div>
                </div>
              )}
            </div>

            {/* User Profile Mini Trigger */}
            <div
              className="topbar-user-pill"
              onClick={() => setIsProfileModalOpen(true)}
            >
              <div className="user-avatar-mini">
                {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : "U"}
              </div>
              <span className="topbar-user-name">{currentUser.name || "User"}</span>
            </div>
          </div>
        </header>

        {/* =========================================
            DYNAMIC TAB VIEWS
        ========================================= */}
        <main className="dashboard-content-scroll">

          {/* TAB 1: OVERVIEW */}
          {activeTab === "overview" && (
            <div className="tab-pane fade-in">
              {/* HERO WELCOME BANNER */}
              <div className="hero-welcome-card">
                <div className="hero-text-content">
                  <div className="hero-pill-badge">
                    <IconSparkles size={14} />
                    <span>Real-Time Workspace Active</span>
                  </div>
                  <h1 className="hero-greeting">
                    Welcome back, {currentUser.name || "Executive"} 👋
                  </h1>
                  <p className="hero-subtitle">
                    Here is a real-time overview of your enterprise systems, user engagement, and active cloud nodes.
                  </p>
                  <div className="hero-action-buttons">
                    <button className="hero-btn-primary" onClick={() => setIsModalOpen(true)}>
                      <IconPlus size={16} />
                      <span>Create Project</span>
                    </button>
                    <button className="hero-btn-secondary" onClick={() => setIsProfileModalOpen(true)}>
                      <IconUser size={16} />
                      <span>View Account ID ({currentUser.id || "1042"})</span>
                    </button>
                  </div>
                </div>

                <div className="hero-status-widget">
                  <div className="status-kpi-item">
                    <span className="kpi-micro-label">GATEWAY PORT</span>
                    <span className="kpi-micro-value">8080 (REST)</span>
                  </div>
                  <div className="status-kpi-item">
                    <span className="kpi-micro-label">SYSTEM UPTIME</span>
                    <span className="kpi-micro-value text-emerald">99.98%</span>
                  </div>
                  <div className="status-kpi-item">
                    <span className="kpi-micro-label">SECURITY LEVEL</span>
                    <span className="kpi-micro-value text-indigo">Tier-4 Encrypted</span>
                  </div>
                </div>
              </div>

              {/* 4 KPI METRIC CARDS */}
              <div className="metrics-grid">
                <div className="metric-card">
                  <div className="metric-header">
                    <span className="metric-title">Total Platform Revenue</span>
                    <span className="metric-icon-bubble bg-indigo">
                      <IconTrendingUp size={18} />
                    </span>
                  </div>
                  <div className="metric-number-row">
                    <span className="metric-value">$128,450</span>
                    <span className="trend-badge trend-up">
                      +14.2%
                    </span>
                  </div>
                  <p className="metric-subtext">+$15,820 increase compared to last month</p>
                  <div className="metric-sparkline">
                    <div className="spark-bar" style={{ height: "45%" }}></div>
                    <div className="spark-bar" style={{ height: "65%" }}></div>
                    <div className="spark-bar" style={{ height: "55%" }}></div>
                    <div className="spark-bar" style={{ height: "85%" }}></div>
                    <div className="spark-bar active" style={{ height: "100%" }}></div>
                  </div>
                </div>

                <div className="metric-card">
                  <div className="metric-header">
                    <span className="metric-title">Active User Sessions</span>
                    <span className="metric-icon-bubble bg-cyan">
                      <IconUsers size={18} />
                    </span>
                  </div>
                  <div className="metric-number-row">
                    <span className="metric-value">8,492</span>
                    <span className="trend-badge trend-up">
                      +18.5%
                    </span>
                  </div>
                  <p className="metric-subtext">2,140 verified active in the last hour</p>
                  <div className="metric-sparkline">
                    <div className="spark-bar" style={{ height: "35%" }}></div>
                    <div className="spark-bar" style={{ height: "50%" }}></div>
                    <div className="spark-bar" style={{ height: "70%" }}></div>
                    <div className="spark-bar" style={{ height: "60%" }}></div>
                    <div className="spark-bar active" style={{ height: "90%" }}></div>
                  </div>
                </div>

                <div className="metric-card">
                  <div className="metric-header">
                    <span className="metric-title">Milestone Completion</span>
                    <span className="metric-icon-bubble bg-emerald">
                      <IconCheckCircle size={18} />
                    </span>
                  </div>
                  <div className="metric-number-row">
                    <span className="metric-value">94.8%</span>
                    <span className="trend-badge trend-up">
                      +4.2%
                    </span>
                  </div>
                  <p className="metric-subtext">18 out of 19 sprint deliverables fulfilled</p>
                  <div className="progress-bar-container">
                    <div className="progress-bar-fill" style={{ width: "94.8%" }}></div>
                  </div>
                </div>

                <div className="metric-card">
                  <div className="metric-header">
                    <span className="metric-title">API Response Latency</span>
                    <span className="metric-icon-bubble bg-violet">
                      <IconActivity size={18} />
                    </span>
                  </div>
                  <div className="metric-number-row">
                    <span className="metric-value">24 ms</span>
                    <span className="trend-badge trend-up">
                      -6.8ms
                    </span>
                  </div>
                  <p className="metric-subtext">Supercharged response across all regional nodes</p>
                  <div className="latency-indicator">
                    <span className="latency-dot"></span>
                    <span className="latency-text">Excellent SLA Status</span>
                  </div>
                </div>
              </div>

              {/* CHARTS & VISUAL ANALYTICS ROW */}
              <div className="analytics-charts-grid">
                {/* SVG Performance Chart */}
                <div className="chart-card-large">
                  <div className="chart-card-header">
                    <div>
                      <h3 className="card-section-title">Performance &amp; Traffic Trends</h3>
                      <p className="card-section-subtitle">Real-time throughput metrics over selected cycle</p>
                    </div>

                    <div className="time-filter-pills">
                      <button
                        className={`filter-pill ${timeRange === "7d" ? "active" : ""}`}
                        onClick={() => setTimeRange("7d")}
                      >
                        7 Days
                      </button>
                      <button
                        className={`filter-pill ${timeRange === "30d" ? "active" : ""}`}
                        onClick={() => setTimeRange("30d")}
                      >
                        30 Days
                      </button>
                      <button
                        className={`filter-pill ${timeRange === "1y" ? "active" : ""}`}
                        onClick={() => setTimeRange("1y")}
                      >
                        Quarter
                      </button>
                    </div>
                  </div>

                  {/* SVG Chart Graphic */}
                  <div className="chart-svg-container">
                    <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="interactive-chart-svg">
                      <defs>
                        <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#6366f1" stopOpacity="0.38" />
                          <stop offset="100%" stopColor="#6366f1" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>

                      {/* Grid lines */}
                      <line x1="30" y1="30" x2={svgWidth - 30} y2="30" stroke="#f1f5f9" strokeDasharray="4 4" />
                      <line x1="30" y1="80" x2={svgWidth - 30} y2="80" stroke="#f1f5f9" strokeDasharray="4 4" />
                      <line x1="30" y1="130" x2={svgWidth - 30} y2="130" stroke="#f1f5f9" strokeDasharray="4 4" />

                      {/* Area Fill */}
                      <polygon points={areaPointsString} fill="url(#areaGradient)" />

                      {/* Trend Line */}
                      <polyline
                        points={pointsString}
                        fill="none"
                        stroke="#6366f1"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />

                      {/* Data Point Circles */}
                      {chartPoints.map((p, idx) => {
                        const x = (idx / (chartPoints.length - 1)) * (svgWidth - 60) + 30;
                        const y = svgHeight - (p.val / (maxVal * 1.15)) * (svgHeight - 40) - 20;
                        return (
                          <g key={idx} className="chart-point-group">
                            <circle cx={x} cy={y} r="6" fill="#ffffff" stroke="#4f46e5" strokeWidth="3" />
                            <text x={x} y={svgHeight - 2} textAnchor="middle" fontSize="11" fill="#94a3b8">
                              {p.label}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  </div>
                </div>

                {/* Resource Distribution Donut Card */}
                <div className="chart-card-small">
                  <div className="chart-card-header">
                    <div>
                      <h3 className="card-section-title">Resource Distribution</h3>
                      <p className="card-section-subtitle">Active infrastructure utilization</p>
                    </div>
                  </div>

                  <div className="donut-visual-container">
                    <div className="donut-circle">
                      <div className="donut-inner-content">
                        <span className="donut-center-val">100%</span>
                        <span className="donut-center-label">Allocated</span>
                      </div>
                    </div>

                    <div className="distribution-legend">
                      <div className="legend-row">
                        <span className="legend-dot bg-indigo"></span>
                        <span className="legend-name">Cloud Microservices</span>
                        <span className="legend-pct">45%</span>
                      </div>
                      <div className="legend-row">
                        <span className="legend-dot bg-emerald"></span>
                        <span className="legend-name">Postgres / MySQL DB</span>
                        <span className="legend-pct">25%</span>
                      </div>
                      <div className="legend-row">
                        <span className="legend-dot bg-cyan"></span>
                        <span className="legend-name">Object Storage &amp; S3</span>
                        <span className="legend-pct">18%</span>
                      </div>
                      <div className="legend-row">
                        <span className="legend-dot bg-amber"></span>
                        <span className="legend-name">Edge CDN &amp; Caching</span>
                        <span className="legend-pct">12%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* TWO COLUMN ROW: INTERACTIVE TASKS & RECENT ACTIVITY */}
              <div className="dashboard-double-columns">
                {/* INTERACTIVE TASK CHECKLIST WIDGET */}
                <div className="widget-card">
                  <div className="widget-card-header">
                    <div>
                      <h3 className="card-section-title">Interactive Task Board</h3>
                      <p className="card-section-subtitle">
                        {tasks.filter(t => t.completed).length} of {tasks.length} tasks completed
                      </p>
                    </div>
                    <div className="task-header-badges">
                      <button
                        type="button"
                        className={`badge-tag clickable ${isBackendTasksConnected ? "badge-connected" : "badge-practice"}`}
                        onClick={() => setIsGuideModalOpen(true)}
                        title="Click to view Spring Boot TaskController code"
                      >
                        {isBackendTasksConnected ? "🟢 Spring Boot DB Connected" : "📘 Practice Mode (/api/tasks)"}
                      </button>
                      <span className="badge-tag">{tasks.filter(t => !t.completed).length} Pending</span>
                    </div>
                  </div>

                  {/* Add Task Input */}
                  <form onSubmit={handleAddTask} className="task-add-form">
                    <input
                      type="text"
                      placeholder="Add a new sprint task..."
                      value={newTaskInput}
                      onChange={(e) => setNewTaskInput(e.target.value)}
                    />
                    <button type="submit" disabled={!newTaskInput.trim()}>
                      <IconPlus size={16} />
                      <span>Add</span>
                    </button>
                  </form>

                  {/* Task Items */}
                  <div className="tasks-list">
                    {tasks.map((task) => (
                      <div
                        key={task.id}
                        className={`task-item-row ${task.completed ? "done" : ""}`}
                        onClick={() => toggleTask(task.id)}
                      >
                        <div className="task-checkbox-col">
                          <input
                            type="checkbox"
                            checked={task.completed}
                            onChange={() => { }} // handled by row click
                          />
                          <span className={`task-checkbox-custom ${task.completed ? "checked" : ""}`}>
                            {task.completed && <IconCheckCircle size={14} />}
                          </span>
                        </div>
                        <div className="task-text-col">
                          <span className="task-title-text">{task.title}</span>
                          <span className="task-category-text">{task.category}</span>
                        </div>
                        <span className={`task-priority-pill priority-${task.priority.toLowerCase()}`}>
                          {task.priority}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* RECENT ACTIVITY & AUDIT TABLE */}
                <div className="widget-card">
                  <div className="widget-card-header">
                    <div>
                      <h3 className="card-section-title">Audit Log &amp; Transactions</h3>
                      <p className="card-section-subtitle">Real-time enterprise event stream</p>
                    </div>
                    <button className="widget-action-link" onClick={() => setActiveTab("activity")}>
                      View all &rarr;
                    </button>
                  </div>

                  <div className="activity-table-wrapper">
                    <table className="modern-table">
                      <thead>
                        <tr>
                          <th>EVENT / ACTION</th>
                          <th>ACTOR</th>
                          <th>TIMESTAMP</th>
                          <th>STATUS</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td>
                            <div className="event-title-cell">
                              <span className="event-bullet bg-indigo"></span>
                              <span>User Authentication</span>
                            </div>
                          </td>
                          <td>{currentUser.email || "alex@nexus.io"}</td>
                          <td>Today, 20:15</td>
                          <td><span className="status-badge success">Verified</span></td>
                        </tr>
                        <tr>
                          <td>
                            <div className="event-title-cell">
                              <span className="event-bullet bg-emerald"></span>
                              <span>Spring Gateway Sync</span>
                            </div>
                          </td>
                          <td>System Daemon</td>
                          <td>Today, 19:42</td>
                          <td><span className="status-badge success">Online (8080)</span></td>
                        </tr>
                        <tr>
                          <td>
                            <div className="event-title-cell">
                              <span className="event-bullet bg-cyan"></span>
                              <span>DB Indexing Job</span>
                            </div>
                          </td>
                          <td>Cron Job #44</td>
                          <td>Today, 18:00</td>
                          <td><span className="status-badge warning">In Progress</span></td>
                        </tr>
                        <tr>
                          <td>
                            <div className="event-title-cell">
                              <span className="event-bullet bg-violet"></span>
                              <span>SSL Certificate Renew</span>
                            </div>
                          </td>
                          <td>Nexus Security</td>
                          <td>Yesterday</td>
                          <td><span className="status-badge success">Active</span></td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: ANALYTICS & TRENDS */}
          {activeTab === "analytics" && (
            <div className="tab-pane fade-in">
              <div className="tab-header-banner">
                <div>
                  <h2 className="tab-page-title">Advanced Performance Analytics</h2>
                  <p className="tab-page-subtitle">Granular throughput metrics, error budgets, and API telemetry</p>
                </div>
                <div className="banner-cta-group">
                  <button className="btn-secondary-pill" onClick={() => alert("Exporting PDF Telemetry Report...")}>
                    <IconDownload size={16} />
                    <span>Export Telemetry</span>
                  </button>
                </div>
              </div>

              <div className="analytics-deep-grid">
                <div className="deep-metric-box">
                  <span className="deep-metric-title">API Requests (24h)</span>
                  <span className="deep-metric-val">1,482,900</span>
                  <span className="trend-badge trend-up">+12.4% vs yesterday</span>
                </div>
                <div className="deep-metric-box">
                  <span className="deep-metric-title">Mean Latency</span>
                  <span className="deep-metric-val">28.4 ms</span>
                  <span className="trend-badge trend-up">Optimal SLA</span>
                </div>
                <div className="deep-metric-box">
                  <span className="deep-metric-title">Error Rate</span>
                  <span className="deep-metric-val text-emerald">0.002%</span>
                  <span className="trend-badge trend-up">Well below 0.1% limit</span>
                </div>
                <div className="deep-metric-box">
                  <span className="deep-metric-title">Bandwidth Egress</span>
                  <span className="deep-metric-val">142.8 GB</span>
                  <span className="trend-badge trend-up">Standard rate</span>
                </div>
              </div>

              <div className="widget-card mt-24">
                <h3 className="card-section-title">Regional Gateway Performance</h3>
                <p className="card-section-subtitle">Real-time ping across international edge points</p>
                <div className="regions-grid mt-16">
                  <div className="region-card">
                    <span className="region-name">North America (US-East)</span>
                    <span className="region-ping text-emerald">18ms</span>
                    <span className="status-badge success">Operational</span>
                  </div>
                  <div className="region-card">
                    <span className="region-name">Europe (Frankfurt)</span>
                    <span className="region-ping text-emerald">24ms</span>
                    <span className="status-badge success">Operational</span>
                  </div>
                  <div className="region-card">
                    <span className="region-name">Asia Pacific (Singapore)</span>
                    <span className="region-ping text-emerald">42ms</span>
                    <span className="status-badge success">Operational</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: PROJECTS */}
          {activeTab === "projects" && (
            <div className="tab-pane fade-in">
              <div className="tab-header-banner">
                <div>
                  <h2 className="tab-page-title">Active Projects &amp; Workstreams</h2>
                  <p className="tab-page-subtitle">Manage company sprints, progress milestones, and assigned leads</p>
                </div>
                <button className="hero-btn-primary" onClick={() => setIsModalOpen(true)}>
                  <IconPlus size={16} />
                  <span>New Project</span>
                </button>
              </div>

              <div className="projects-grid">
                {projects.map((proj) => (
                  <div key={proj.id} className="project-card">
                    <div className="proj-card-top">
                      <span className={`status-badge ${proj.status === "Completed" ? "success" : proj.status === "In Progress" ? "warning" : "active"}`}>
                        {proj.status}
                      </span>
                      <span className={`task-priority-pill priority-${proj.priority.toLowerCase()}`}>
                        {proj.priority} Priority
                      </span>
                    </div>

                    <h3 className="proj-title">{proj.name}</h3>
                    <div className="proj-progress-section">
                      <div className="proj-progress-labels">
                        <span>Sprint Progress</span>
                        <strong>{proj.progress}%</strong>
                      </div>
                      <div className="progress-bar-container">
                        <div className="progress-bar-fill" style={{ width: `${proj.progress}%` }}></div>
                      </div>
                    </div>

                    <div className="proj-card-bottom">
                      <div className="team-avatars-row">
                        {proj.team.map((initials, i) => (
                          <span key={i} className={`mini-avatar av-${(i % 3) + 1}`}>
                            {initials}
                          </span>
                        ))}
                      </div>
                      <span className="proj-deadline">Due {proj.deadline}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: TEAM DIRECTORY */}
          {activeTab === "team" && (
            <div className="tab-pane fade-in">
              <div className="tab-header-banner">
                <div>
                  <h2 className="tab-page-title">Team Directory &amp; Permissions</h2>
                  <p className="tab-page-subtitle">Collaborators with authorized access to this cloud instance</p>
                </div>
                <button
                  type="button"
                  className={`badge-tag clickable ${isBackendUsersConnected ? "badge-connected" : "badge-practice"}`}
                  onClick={() => setIsGuideModalOpen(true)}
                  title="Click to view Spring Boot UserController code"
                >
                  {isBackendUsersConnected ? "🟢 Spring Boot DB Connected (/api/users)" : "📘 Practice Mode (/api/users code)"}
                </button>
              </div>

              <div className="team-grid">
                {teamMembers.map((member, idx) => (
                  <div key={member.id || idx} className="team-member-card">
                    <div className="member-avatar-glow">
                      {member.initial}
                    </div>
                    <div className="member-info">
                      <h4>{member.name}</h4>
                      <p className="member-role">{member.role}</p>
                      <span className="member-email">{member.email}</span>
                    </div>
                    <div className="member-card-footer">
                      <span className={`status-badge ${member.status === "Active Now" ? "success" : member.status === "Away" ? "warning" : "neutral"}`}>
                        {member.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: AUDIT TRAIL / ACTIVITY */}
          {activeTab === "activity" && (
            <div className="tab-pane fade-in">
              <div className="tab-header-banner">
                <div>
                  <h2 className="tab-page-title">System Audit Trail &amp; Logs</h2>
                  <p className="tab-page-subtitle">Immutable log records for SOC-2 and HIPAA compliance verification</p>
                </div>
              </div>

              <div className="widget-card">
                <div className="audit-timeline">
                  {[
                    { title: "User Login Handshake", detail: `Authenticated via Spring Boot API: ${currentUser.email}`, time: "Just now", badge: "Security" },
                    { title: "Dashboard Session Initialized", detail: "Loaded React frontend instance with token verification", time: "10 mins ago", badge: "Auth" },
                    { title: "Gateway Port 8080 Active Check", detail: "HTTP Health check returned 200 OK status", time: "25 mins ago", badge: "Gateway" },
                    { title: "Security Key Ring Refreshed", detail: "Asymmetric cryptographic keypair rotation complete", time: "2 hours ago", badge: "Crypto" },
                    { title: "Database Auto-Backup Snapshot", detail: "Encrypted snapshot saved to secondary S3 bucket", time: "5 hours ago", badge: "Storage" },
                  ].map((log, idx) => (
                    <div key={idx} className="timeline-entry">
                      <div className="timeline-indicator-col">
                        <span className="timeline-node"></span>
                        {idx !== 4 && <span className="timeline-connector"></span>}
                      </div>
                      <div className="timeline-body">
                        <div className="timeline-title-row">
                          <strong>{log.title}</strong>
                          <span className="badge-tag">{log.badge}</span>
                          <span className="timeline-time">{log.time}</span>
                        </div>
                        <p className="timeline-detail">{log.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: SETTINGS */}
          {activeTab === "settings" && (
            <div className="tab-pane fade-in">
              <div className="tab-header-banner">
                <div>
                  <h2 className="tab-page-title">Workspace Configuration</h2>
                  <p className="tab-page-subtitle">Configure backend integration points, credentials, and UI preferences</p>
                </div>
              </div>

              <div className="settings-cards-grid">
                <div className="widget-card">
                  <h3 className="card-section-title">Backend Gateway Settings</h3>
                  <p className="card-section-subtitle">Live endpoint targeted by frontend API client</p>
                  <div className="settings-form mt-16">
                    <div className="form-group-modern">
                      <label>API Auth Base URL</label>
                      <input
                        type="text"
                        defaultValue="http://localhost:8080/api/auth"
                        disabled
                        className="input-disabled"
                      />
                      <span className="field-hint">Configured in <code>authService.js</code> (Preserved as requested)</span>
                    </div>

                    <div className="form-group-modern">
                      <label>Active User ID</label>
                      <input
                        type="text"
                        defaultValue={currentUser.id || "1042"}
                        disabled
                        className="input-disabled"
                      />
                    </div>
                  </div>
                </div>

                <div className="widget-card">
                  <h3 className="card-section-title">Account Security</h3>
                  <p className="card-section-subtitle">Manage session tokens and authentication status</p>
                  <div className="settings-form mt-16">
                    <div className="security-status-box">
                      <IconShield size={22} className="text-emerald" />
                      <div>
                        <strong>Two-Factor Authentication Active</strong>
                        <p>Your session is protected with modern cryptographic hashing.</p>
                      </div>
                    </div>

                    <div className="settings-actions-row mt-16">
                      <button className="auth-primary-btn" onClick={() => alert("Session refreshed successfully!")}>
                        Refresh Access Token
                      </button>
                      <button className="logout-btn-secondary" onClick={handleLogout}>
                        Sign Out of Session
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

        </main>
      </div>

      {/* =========================================
          MODAL: CREATE NEW PROJECT
      ========================================= */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Create New Project</h3>
              <button className="modal-close-btn" onClick={() => setIsModalOpen(false)}>
                <IconClose size={20} />
              </button>
            </div>
            <form onSubmit={handleCreateProject} className="modal-body-form">
              <div className="input-group-modern">
                <label>Project Name</label>
                <input
                  type="text"
                  placeholder="e.g. Distributed Cache Cluster"
                  value={newProject.name}
                  onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                  required
                />
              </div>

              <div className="input-group-modern">
                <label>Priority</label>
                <select
                  value={newProject.priority}
                  onChange={(e) => setNewProject({ ...newProject, priority: e.target.value })}
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Urgent">Urgent</option>
                </select>
              </div>

              <div className="input-group-modern">
                <label>Target Deadline</label>
                <input
                  type="text"
                  placeholder="e.g. Dec 20, 2026"
                  value={newProject.deadline}
                  onChange={(e) => setNewProject({ ...newProject, deadline: e.target.value })}
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="hero-btn-primary">
                  Create Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================
          MODAL: USER PROFILE & SESSION DETAILS
      ========================================= */}
      {isProfileModalOpen && (
        <div className="modal-overlay" onClick={() => setIsProfileModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Authenticated User Profile</h3>
              <button className="modal-close-btn" onClick={() => setIsProfileModalOpen(false)}>
                <IconClose size={20} />
              </button>
            </div>
            <div className="modal-body-content">
              <div className="profile-hero-center">
                <div className="profile-large-avatar">
                  {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : "U"}
                </div>
                <h4>{currentUser.name || "Enterprise User"}</h4>
                <span className="profile-email-badge">{currentUser.email || "user@nexus.io"}</span>
              </div>

              <div className="profile-details-list">
                <div className="detail-row">
                  <span className="detail-label">User ID</span>
                  <span className="detail-val"><code>#{currentUser.id || "1042"}</code></span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Role</span>
                  <span className="detail-val">{currentUser.role || "Lead Platform Architect"}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Backend Target</span>
                  <span className="detail-val">http://localhost:8080/api/auth</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Session Status</span>
                  <span className="status-badge success">Active &amp; Verified</span>
                </div>
              </div>

              <div className="modal-actions mt-20">
                <button className="hero-btn-primary full-width" onClick={handleLogout}>
                  <IconLogout size={16} />
                  <span>Logout from Session</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================
          MODAL: SPRING BOOT INTEGRATION GUIDE
      ========================================= */}
      <SpringBootGuideModal
        isOpen={isGuideModalOpen}
        onClose={() => setIsGuideModalOpen(false)}
      />
    </div>
  );
}

export default Dashboard;
