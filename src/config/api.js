const rawApiUrl =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_API_URL) || "";

export const API_BASE_URL = rawApiUrl
  ? rawApiUrl.replace(/\/+$/, "")
  : typeof window !== "undefined" &&
      (window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1")
    ? "http://localhost:5000"
    : "";
