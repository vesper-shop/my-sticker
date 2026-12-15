import { useSyncExternalStore } from "react";
import english from "../content/site.json";
import chinese from "../content/site.zh.json";
import { getInitialLocale, localeKey } from "./locale";
import type { Locale } from "./locale";
import { pageMetadata, pagePath, locales } from "./metadata";

export type Content = typeof english;

let locale = getInitialLocale();
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function setLocale(next: Locale) {
  locale = next;
  try {
    window.localStorage.setItem(localeKey, next);
  } catch (error) {
    if (!(
      error instanceof DOMException &&
      (error.name === "SecurityError" || error.name === "QuotaExceededError")
    ))
      throw error;
  }
  syncLocaleMetadata();
  listeners.forEach((listener) => listener());
}

/** Keeps the address, language and sharing tags in step with the chosen language. */
export function syncLocaleMetadata() {
  const page = pageMetadata(locale);
  document.documentElement.lang = page.htmlLang;
  document.title = page.title;
  const canonical = document.querySelector('link[rel="canonical"]');
  const base = canonical?.getAttribute("href") ?? location.origin;
  canonical?.setAttribute("href", new URL(page.path, base).href);
  for (const [selector, value] of [
    [
      'meta[name="description"], meta[property="og:description"], meta[name="twitter:description"]',
      page.description,
    ],
    ['meta[property="og:title"], meta[name="twitter:title"]', page.title],
    ['meta[property="og:url"]', new URL(page.path, base).href],
    ['meta[property="og:locale"]', page.ogLocale],
  ])
    document
      .querySelectorAll(selector)
      .forEach((element) => element.setAttribute("content", value));
  const address = new URL(location.href);
  address.pathname = pagePath(locale);
  history.replaceState(history.state, "", address);
}

export function useLocale() {
  return useSyncExternalStore<Locale>(
    subscribe,
    () => locale,
    () => locale,
  );
}

export function useContent(): Content {
  return useLocale() === "zh" ? chinese : english;
}

export { locales };
export type { Locale };
