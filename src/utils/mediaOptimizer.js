import { API_BASE_URL } from "../config/api";

/**
 * High-Fidelity Media Optimizer Presets
 * Preserves high resolution (1920px - 2560px for banners, 2048px for products)
 * and visually lossless compression (92% - 95% quality).
 */
export const OPTIMIZER_PRESETS = {
  BANNER: {
    maxWidth: 2560,
    maxHeight: 1440,
    quality: 0.94,
    preferredFormat: "image/webp",
    preserveTransparency: false,
  },
  PRODUCT: {
    maxWidth: 2048,
    maxHeight: 2048,
    quality: 0.94,
    preferredFormat: "image/webp",
    preserveTransparency: true,
  },
  LOGO: {
    maxWidth: 1024,
    maxHeight: 1024,
    quality: 0.98,
    preferredFormat: "image/png",
    preserveTransparency: true,
  },
  STORY: {
    maxWidth: 1080,
    maxHeight: 1920,
    quality: 0.94,
    preferredFormat: "image/webp",
    preserveTransparency: false,
  },
  DEFAULT: {
    maxWidth: 2048,
    maxHeight: 2048,
    quality: 0.94,
    preferredFormat: "image/webp",
    preserveTransparency: true,
  },
};

/**
 * Reads a File or Blob as a base64 Data URL.
 */
function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
}

/**
 * Loads an HTMLImageElement from a File or Blob asynchronously.
 */
function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

/**
 * High-fidelity client-side image optimizer.
 * Retains high resolution (up to 2560px) and 92%-95% quality.
 * Avoids aggressive downscaling, preserves vector SVGs and transparent PNGs,
 * and skips re-compression if the file is already within target bounds.
 */
export async function optimizeImageForUpload(file, options = {}) {
  if (!file) return null;

  // If already a base64 string or remote URL, pass through
  if (typeof file === "string") {
    return file;
  }

  const {
    maxWidth = 2560,
    maxHeight = 2560,
    quality = 0.94,
    preferredFormat = "image/webp",
    preserveTransparency = true,
  } = options;

  const mimeType = (file.type || "").toLowerCase();
  const fileName = (file.name || "").toLowerCase();

  // 1. Vector graphics (SVG): Never rasterize or re-compress on canvas
  if (mimeType === "image/svg+xml" || fileName.endsWith(".svg")) {
    return readFileAsDataUrl(file);
  }

  // 2. Animated GIFs: Canvas destroys animation frames; retain original file
  if (mimeType === "image/gif" || fileName.endsWith(".gif")) {
    return readFileAsDataUrl(file);
  }

  // 3. Inspect image dimensions
  let img;
  try {
    img = await loadImageFromFile(file);
  } catch (err) {
    console.warn("[MediaOptimizer] Image decode failed, falling back to raw data URL:", err);
    return readFileAsDataUrl(file);
  }

  const srcWidth = img.naturalWidth || img.width;
  const srcHeight = img.naturalHeight || img.height;

  // 4. If image is already within target bounds and under 4MB,
  // do NOT re-encode or re-compress! This preserves 100% original camera/render fidelity.
  if (srcWidth <= maxWidth && srcHeight <= maxHeight && file.size <= 4 * 1024 * 1024) {
    return readFileAsDataUrl(file);
  }

  // 5. Proportional scaling calculation
  let targetWidth = srcWidth;
  let targetHeight = srcHeight;
  if (targetWidth > maxWidth || targetHeight > maxHeight) {
    const ratio = Math.min(maxWidth / targetWidth, maxHeight / targetHeight);
    targetWidth = Math.round(targetWidth * ratio);
    targetHeight = Math.round(targetHeight * ratio);
  }

  // 6. High-Fidelity Canvas Rendering
  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext("2d", { alpha: true });

  if (!ctx) {
    return readFileAsDataUrl(file);
  }

  // High quality bicubic filtering to avoid aliasing and pixelation
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  // 7. Format selection: Preserve PNG if transparency is needed
  let outputFormat = preferredFormat;
  const isPng = mimeType === "image/png" || fileName.endsWith(".png");
  if (isPng && preserveTransparency) {
    outputFormat = "image/png";
  }

  try {
    const dataUrl = canvas.toDataURL(outputFormat, quality);
    // Verify format support (some browsers fallback to image/png if requested type unsupported)
    if (dataUrl && dataUrl.length > 50) {
      return dataUrl;
    }
    return canvas.toDataURL("image/jpeg", quality);
  } catch (err) {
    console.warn("[MediaOptimizer] Canvas toDataURL failed, falling back to original:", err);
    return readFileAsDataUrl(file);
  }
}

/**
 * Uploads media (images or videos) directly to the backend /api/upload endpoint,
 * preserving original visual clarity, high bitrates for videos, and returning a clean static URL (/uploads/...).
 *
 * @param {File|Blob|string} file - The file to upload
 * @param {string} namePrefix - Descriptive prefix for the saved filename
 * @param {object} preset - One of OPTIMIZER_PRESETS (default: BANNER)
 * @returns {Promise<string>} The clean URL of the uploaded asset (e.g. "/uploads/product_123.webp")
 */
export async function uploadMediaAsset(file, namePrefix = "media", preset = OPTIMIZER_PRESETS.BANNER) {
  if (!file) throw new Error("No media file provided for upload");

  // If already a hosted URL, return as-is
  if (typeof file === "string") {
    if (file.startsWith("http://") || file.startsWith("https://") || file.startsWith("/uploads/")) {
      return file;
    }
  }

  const isVideo =
    (file.type && file.type.startsWith("video/")) ||
    (typeof file.name === "string" && /\.(mp4|webm|mov|ogg|m4v|mkv)$/i.test(file.name));

  let mediaPayload = "";

  if (isVideo) {
    // Videos: NEVER re-encode on the client. Preserve original high-bitrate MP4/WebM bitstream.
    mediaPayload = typeof file === "string" ? file : await readFileAsDataUrl(file);
  } else {
    // Images: Apply high-fidelity optimization retaining 1920px-2560px resolution and 94% quality
    mediaPayload = await optimizeImageForUpload(file, preset);
  }

  if (!mediaPayload) {
    throw new Error("Failed to prepare media asset for upload");
  }

  // Sanitize prefix
  const safePrefix = String(namePrefix || "media").replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 30);

  // Send to backend dedicated media upload endpoint
  const baseUrl = API_BASE_URL || "http://localhost:5000";
  const res = await fetch(`${baseUrl}/api/upload`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      [isVideo ? "video" : "image"]: mediaPayload,
      name: safePrefix,
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Upload server responded with HTTP ${res.status}: ${errText}`);
  }

  const data = await res.json();
  if (data && data.success && data.url) {
    return data.url;
  }

  // Graceful fallback to payload if URL extraction was skipped
  return mediaPayload;
}
