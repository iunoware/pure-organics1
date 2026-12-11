import { API_BASE_URL } from "../config/api";

export function resolveMediaUrl(url) {
  if (!url || typeof url !== "string") return "";
  const trimmed = url.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://") || trimmed.startsWith("data:") || trimmed.startsWith("blob:")) {
    return trimmed;
  }
  if (trimmed.startsWith("/")) {
    return `${API_BASE_URL}${trimmed}`;
  }
  return `${API_BASE_URL}/${trimmed}`;
}

export function isVideoUrl(url) {
  if (!url || typeof url !== "string") return false;
  const clean = url.split("?")[0].toLowerCase();
  return (
    clean.endsWith(".mp4") ||
    clean.endsWith(".webm") ||
    clean.endsWith(".mov") ||
    clean.endsWith(".ogg") ||
    url.startsWith("data:video/")
  );
}

export function isInstagramUrl(url) {
  if (!url || typeof url !== "string") return false;
  return /(?:instagram\.com|instagr\.am)\/(?:reel|reels|p|tv|share\/reel)\//i.test(url);
}

export function getInstagramEmbedUrl(url) {
  if (!url || typeof url !== "string") return "";
  const m = url.match(/(?:instagram\.com|instagr\.am)\/(?:reel|reels|p|tv|share\/reel)\/([A-Za-z0-9_-]+)/i);
  if (!m) return "";
  return `https://www.instagram.com/reel/${m[1]}/embed/`;
}
