import { ENDPOINTS } from "./apiConfig";

// Default initial tasks if Spring Boot endpoint is not yet created
const INITIAL_MOCK_TASKS = [
  { id: 1, title: "Create TaskController in Spring Boot", category: "Backend", completed: true, priority: "High" },
  { id: 2, title: "Add @CrossOrigin(origins = 'http://localhost:5173')", category: "Spring Boot", completed: true, priority: "High" },
  { id: 3, title: "Implement GET /api/tasks REST endpoint", category: "Spring Boot", completed: false, priority: "High" },
  { id: 4, title: "Test POST /api/tasks with @RequestBody", category: "API Practice", completed: false, priority: "Medium" },
  { id: 5, title: "Connect PostgreSQL / MySQL database with JPA", category: "Database", completed: false, priority: "Medium" },
];

/**
 * 1. GET ALL TASKS
 * Target Spring Boot: @GetMapping("/api/tasks")
 */
export const fetchTasks = async () => {
  try {
    const response = await fetch(ENDPOINTS.TASKS.BASE, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });

    if (response.ok) {
      const data = await response.json();
      return { data, isBackendConnected: true };
    }
  } catch (err) {
    // Spring Boot endpoint not yet implemented
  }

  // Fallback to local storage for practice
  const saved = localStorage.getItem("practice_tasks");
  return {
    data: saved ? JSON.parse(saved) : INITIAL_MOCK_TASKS,
    isBackendConnected: false,
  };
};

/**
 * 2. CREATE A NEW TASK
 * Target Spring Boot: @PostMapping("/api/tasks")
 */
export const createTask = async (taskData) => {
  try {
    const response = await fetch(ENDPOINTS.TASKS.BASE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(taskData),
    });

    if (response.ok) {
      const created = await response.json();
      return { task: created, isBackendConnected: true };
    }
  } catch (err) {
    // Spring Boot endpoint not yet implemented
  }

  // Local fallback
  const saved = localStorage.getItem("practice_tasks");
  const tasks = saved ? JSON.parse(saved) : INITIAL_MOCK_TASKS;
  const newTask = {
    id: Date.now(),
    ...taskData,
  };
  const updated = [newTask, ...tasks];
  localStorage.setItem("practice_tasks", JSON.stringify(updated));
  return { task: newTask, isBackendConnected: false };
};

/**
 * 3. UPDATE TASK STATUS
 * Target Spring Boot: @PutMapping("/api/tasks/{id}")
 */
export const updateTask = async (id, updatedFields) => {
  try {
    const response = await fetch(ENDPOINTS.TASKS.DETAIL(id), {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updatedFields),
    });

    if (response.ok) {
      const data = await response.json();
      return { task: data, isBackendConnected: true };
    }
  } catch (err) {
    // Spring Boot endpoint not yet implemented
  }

  // Local fallback
  const saved = localStorage.getItem("practice_tasks");
  const tasks = saved ? JSON.parse(saved) : INITIAL_MOCK_TASKS;
  const updated = tasks.map((t) => (t.id === id ? { ...t, ...updatedFields } : t));
  localStorage.setItem("practice_tasks", JSON.stringify(updated));
  return { task: updated.find((t) => t.id === id), isBackendConnected: false };
};
