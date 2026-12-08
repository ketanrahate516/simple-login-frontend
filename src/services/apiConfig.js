/**
 * API Configuration for Spring Boot Backend
 * Default Port for Spring Boot is 8080
 */
export const API_BASE_URL = "http://localhost:8080/api";

export const ENDPOINTS = {
  AUTH: {
    LOGIN: `${API_BASE_URL}/auth/login`,
    REGISTER: `${API_BASE_URL}/auth/register`,
  },
  USERS: {
    BASE: `${API_BASE_URL}/users`,
    PROFILE: (id) => `${API_BASE_URL}/users/${id}`,
  },
  TASKS: {
    BASE: `${API_BASE_URL}/tasks`,
    DETAIL: (id) => `${API_BASE_URL}/tasks/${id}`,
  },
  PROJECTS: {
    BASE: `${API_BASE_URL}/projects`,
  },
};
