import { API_BASE_URL } from "./apiConfig";

const AUTH_BASE_URL = `${API_BASE_URL}/auth`;

export const TOKEN_KEY = "shopkart_token";
export const USER_KEY = "shopkart_user";

export const DEFAULT_USER = {
  id: 1,
  name: "Aditya Shinde",
  email: "demo@shopkart.com",
};

/**
 * Returns authorization headers with bearer token if user is signed in
 */
export function getAuthHeaders() {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    return {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };
  }
  return {
    "Content-Type": "application/json",
  };
}

/**
 * Get current stored token
 */
export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

/**
 * Get stored user profile object
 */
export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw || raw === "null" || raw === "undefined") {
      localStorage.setItem(USER_KEY, JSON.stringify(DEFAULT_USER));
      return DEFAULT_USER;
    }
    const user = JSON.parse(raw);
    if (user && typeof user === "object") {
      const lower = (user.name || "").toLowerCase();
      if (
        lower.includes("vema") ||
        lower.includes("verma") ||
        lower === "aditya" ||
        user.email === "demo@shopkart.com"
      ) {
        user.name = "Aditya Shinde";
        localStorage.setItem(USER_KEY, JSON.stringify(user));
      }
      return user;
    }
    localStorage.setItem(USER_KEY, JSON.stringify(DEFAULT_USER));
    return DEFAULT_USER;
  } catch {
    return DEFAULT_USER;
  }
}

/**
 * Sign in an existing user
 */
export async function loginUser(email, password) {
  const response = await fetch(`${AUTH_BASE_URL}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Login failed");
  }

  // Save credentials to localStorage
  if (data.token) {
    localStorage.setItem(TOKEN_KEY, data.token);
  }
  if (data.user) {
    localStorage.setItem(USER_KEY, JSON.stringify(data.user));
  }

  return data;
}

/**
 * Register a new user
 */
export async function registerUser(name, email, password) {
  const response = await fetch(`${AUTH_BASE_URL}/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Registration failed");
  }

  // Save credentials to localStorage
  if (data.token) {
    localStorage.setItem(TOKEN_KEY, data.token);
  }
  if (data.user) {
    localStorage.setItem(USER_KEY, JSON.stringify(data.user));
  }

  return data;
}

/**
 * Verify current session and retrieve fresh profile from backend
 */
export async function getProfile() {
  const token = getToken();
  if (!token) return null;

  const response = await fetch(`${AUTH_BASE_URL}/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    // If token expired, clear local storage
    if (response.status === 401) {
      logoutUser();
    }
    throw new Error("Session expired. Please sign in again.");
  }

  const data = await response.json();
  if (data.user) {
    localStorage.setItem(USER_KEY, JSON.stringify(data.user));
  }
  return data.user;
}

/**
 * Log out user and clean up stored data
 */
export function logoutUser() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}
