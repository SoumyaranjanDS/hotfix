import axios from "axios";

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
