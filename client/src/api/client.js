import axios from "axios";

const TOKEN_KEY = "hotfix_auth_token";

export function getAuthToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || "";
  } catch {
    return "";
  }
}

export function setAuthToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

export function clearAuthToken() {
  setAuthToken("");
}

export class ApiError extends Error {
  constructor(message, status, code = "API_ERROR") {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token && !config.headers?.Authorization) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export async function apiFetch(path, options = {}) {
  try {
    const res = await api.request({
      url: path,
      method: options.method || "GET",
      data: options.body ? JSON.parse(options.body) : options.data,
      headers: options.headers,
      params: options.params,
    });
    return res.data;
  } catch (err) {
    const status = err.response?.status ?? 0;
    const message =
      err.response?.data?.error?.message ||
      err.message ||
      `Request failed (${status})`;
    const code = err.response?.data?.error?.code || "API_ERROR";
    throw new ApiError(message, status, code);
  }
}
