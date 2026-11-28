import { API_BASE_URL } from "../config/api";

/**
 * Normalizes and resolves an image or video URL so it works seamlessly in development (Vite),
 * production, local static uploads, and base64/blob sources.
 */
export function resolveImageUrl(src) {
  if (!src) return "";
  if (typeof src !== "string") return src;
  const s = src.trim();
  if (
    s.startsWith("http://") ||
    s.startsWith("https://") ||
    s.startsWith("data:") ||
    s.startsWith("blob:")
  ) {
    return s;
  }

  const normalized = s.startsWith("/") ? s : `/${s}`;

  // If in cross-origin production environment, prefix with API_BASE_URL
  if (
    API_BASE_URL &&
    typeof window !== "undefined" &&
    !API_BASE_URL.includes(window.location.host) &&
    normalized.startsWith("/uploads/")
  ) {
    return `${API_BASE_URL}${normalized}`;
  }

  return normalized;
}

export const resolveMediaUrl = resolveImageUrl;

/**
 * Checks if a given media URL or base64 data string represents a video.
 */
export function isVideoUrl(src) {
  if (!src || typeof src !== "string") return false;
  const s = src.trim().toLowerCase();
  if (s.startsWith("data:video/")) return true;
  if (/\.(mp4|webm|ogg|mov|m4v|mkv)(\?.*)?$/i.test(s)) return true;
  return false;
}

/**
 * Checks if a given URL is an Instagram Reel or post link.
 */
export function isInstagramUrl(url) {
  if (!url || typeof url !== "string") return false;
  return /(?:instagram\.com|instagr\.am)\/(?:reel|reels|p|tv|share\/reel)\/([A-Za-z0-9_-]+)/i.test(url.trim());
}

/**
 * Extracts Instagram Reel/Post shortcode ID.
 */
export function getInstagramReelId(url) {
  if (!url || typeof url !== "string") return "";
  const match = url.trim().match(/(?:instagram\.com|instagr\.am)\/(?:reel|reels|p|tv|share\/reel)\/([A-Za-z0-9_-]+)/i);
  return match ? match[1] : "";
}

/**
 * Generates the clean iframe embed URL for an Instagram Reel or Post.
 */
export function getInstagramEmbedUrl(url) {
  const code = getInstagramReelId(url);
  if (!code) return "";
  return `https://www.instagram.com/reel/${code}/embed/`;
}

