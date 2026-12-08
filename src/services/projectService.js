import { ENDPOINTS } from "./apiConfig";

// 1. Get All Projects from Spring Boot
export const fetchProjects = async () => {
    try {
        const res = await fetch(ENDPOINTS.PROJECTS.BASE);
        if (res.ok) {
            const data = await res.json();
            return { data, isBackendConnected: true };
        }
    } catch (err) {
        console.warn("Backend /api/projects offline:", err);
    }
    return { data: null, isBackendConnected: false };
};

// 2. Create Project
export const createProjectApi = async (projectData) => {
    try {
        const res = await fetch(ENDPOINTS.PROJECTS.BASE, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(projectData),
        });
        if (res.ok) {
            return await res.json();
        }
    } catch (err) {
        console.warn("Project create failed:", err);
    }
    return null;
};
