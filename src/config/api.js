export const API_BASE_URL =
  typeof window !== "undefined" &&
  (window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1")
    ? import.meta.env?.VITE_API_URL || "http://localhost:5000"
    : import.meta.env?.VITE_API_URL || "https://pure-organics1.onrender.com";
