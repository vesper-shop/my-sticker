import { useEffect, useState } from "react";
import content from "../content/site.json";

function applyTheme(dark: boolean) {
  const root = document.documentElement;
  root.classList.toggle("dark", dark);
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", getComputedStyle(root).getPropertyValue("--color-background").trim());
}

/** Follows the system theme until the visitor picks one, then remembers the choice. */
export function useTheme() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));
  useEffect(() => {
    const query = matchMedia("(prefers-color-scheme: dark)");
    const follow = () => {
      try {
        const saved = localStorage.getItem(content.site.themeKey);
        if (saved === "light" || saved === "dark") return;
      } catch {
        /* Storage is optional. */
      }
      applyTheme(query.matches);
      setDark(query.matches);
    };
    query.addEventListener("change", follow);
    return () => query.removeEventListener("change", follow);
  }, []);
  function toggle() {
    applyTheme(!dark);
    setDark(!dark);
    try {
      localStorage.setItem(content.site.themeKey, dark ? "light" : "dark");
    } catch {
      /* Storage is optional. */
    }
  }
  return { dark, toggle };
}
