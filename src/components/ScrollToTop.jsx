import { useEffect } from "react";
import { useLocation } from "react-router-dom";

if (typeof window !== "undefined" && "scrollRestoration" in window.history) {
  window.history.scrollRestoration = "manual";
}

function forceScrollTop() {
  try {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    if (document.documentElement) {
      document.documentElement.scrollTop = 0;
    }
    if (document.body) {
      document.body.scrollTop = 0;
    }
  } catch {}
}

/**
 * ScrollToTop component that resets the browser scroll position to (0, 0)
 * whenever the route changes across any page in the application.
 */
export default function ScrollToTop() {
  const { pathname, search, hash } = useLocation();

  useEffect(() => {
    if (hash && !hash.startsWith("#/")) {
      const element = document.getElementById(hash.replace("#", ""));
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }

    forceScrollTop();
    const rafId = requestAnimationFrame(forceScrollTop);
    return () => cancelAnimationFrame(rafId);
  }, [pathname, search, hash]);

  return null;
}
