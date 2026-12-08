import { ENDPOINTS } from "./apiConfig";

/**
 * Fetch all users for Team Directory practice:
 * Target: @GetMapping("/api/users")
 */
export const getAllUsers = async () => {
  try {
    const response = await fetch(ENDPOINTS.USERS.BASE, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });

    if (response.ok) {
      const data = await response.json();
      // Normalize users from Spring Boot (User entity: id, name, email)
      const formatted = Array.isArray(data)
        ? data.map((u) => ({
            id: u.id,
            name: u.name || "User",
            role: u.role || "Registered Member",
            email: u.email || "",
            status: "Active Now",
            initial: u.name ? u.name.charAt(0).toUpperCase() : "U",
          }))
        : [];
      return { data: formatted, isBackendConnected: true };
    }
  } catch (err) {
    // Spring Boot endpoint not yet implemented
  }

  // Fallback demo list for practice
  const cached = localStorage.getItem("auth_user");
  const currentUser = cached ? JSON.parse(cached) : null;

  const fallbackList = [
    {
      id: currentUser?.id || 1,
      name: currentUser?.name || "ketan",
      role: "Lead Platform Architect",
      email: currentUser?.email || "ketanrahte205@gmail.com",
      status: "Active Now",
      initial: currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : "K",
    },
    { id: 2, name: "Sarah Connor", role: "Security & Compliance Lead", email: "sarah.c@nexus.io", status: "Active Now", initial: "S" },
    { id: 3, name: "David Kim", role: "Senior Backend Developer", email: "david.k@nexus.io", status: "Away", initial: "D" },
    { id: 4, name: "Elena Rostova", role: "DevOps & Cloud Architect", email: "elena.r@nexus.io", status: "Active Now", initial: "E" },
    { id: 5, name: "Michael Chang", role: "Frontend UI/UX Specialist", email: "michael.c@nexus.io", status: "Offline", initial: "M" },
    { id: 6, name: "Aria Thorne", role: "Data Infrastructure Engineer", email: "aria.t@nexus.io", status: "Active Now", initial: "A" },
  ];

  return {
    data: fallbackList,
    isBackendConnected: false,
  };
};

/**
 * Fetch single user profile:
 * Target: @GetMapping("/api/users/{id}")
 */
export const getUserProfile = async (userId) => {
  try {
    const response = await fetch(ENDPOINTS.USERS.PROFILE(userId), {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });

    if (response.ok) {
      const data = await response.json();
      return { data, isBackendConnected: true };
    }
  } catch (err) {
    // ignore
  }

  const cached = localStorage.getItem("auth_user");
  return {
    data: cached ? JSON.parse(cached) : null,
    isBackendConnected: false,
  };
};
