// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import english from "../src/content/site.json";
import chinese from "../src/content/site.zh.json";
import { setLocale, useContent } from "../src/lib/i18n";
import { getInitialLocale, localeKey } from "../src/lib/locale";
import { portraitImage } from "../src/lib/stickers";
import { useTheme } from "../src/lib/theme";

const { themeKey } = english.site;
const blocked = (name: string) => () => {
  throw new DOMException("Storage is unavailable", name);
};

beforeEach(() => {
  localStorage.clear();
  history.replaceState(null, "", "/");
  document.documentElement.classList.remove("dark");
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("initial locale", () => {
  it.each([
    { path: "/zh/", saved: "en", languages: ["en"], locale: "zh" },
    { path: "/", saved: "zh", languages: ["en"], locale: "zh" },
    { path: "/", saved: "fr", languages: ["fr", "zh-TW", "en"], locale: "zh" },
    { path: "/", saved: "fr", languages: ["en-GB", "zh"], locale: "en" },
    { path: "/", saved: "fr", languages: ["fr"], locale: "en" },
  ])("reads $path, $saved, $languages as $locale", ({ path, saved, languages, locale }) => {
    history.replaceState(null, "", path);
    localStorage.setItem(localeKey, saved);
    vi.spyOn(navigator, "languages", "get").mockReturnValue(languages);
    expect(getInitialLocale()).toBe(locale);
  });

  it("tolerates only blocked storage", () => {
    vi.spyOn(navigator, "languages", "get").mockReturnValue(["zh"]);
    const read = vi.spyOn(Storage.prototype, "getItem");
    read.mockImplementation(blocked("SecurityError"));
    expect(getInitialLocale()).toBe("zh");
    read.mockImplementation(blocked("InvalidStateError"));
    expect(getInitialLocale).toThrow("Storage is unavailable");
  });
});

describe("locale", () => {
  it("switches language", () => {
    const { result } = renderHook(useContent);
    act(() => setLocale("zh"));
    expect(result.current).toEqual(chinese);
    expect(location.pathname).toBe("/zh/");
    expect(localStorage.getItem(localeKey)).toBe("zh");
    act(() => setLocale("en"));
    expect(result.current).toEqual(english);
    expect(location.pathname).toBe("/");
  });

  it("tolerates only full or blocked storage", () => {
    const write = vi.spyOn(Storage.prototype, "setItem");
    write.mockImplementation(blocked("QuotaExceededError"));
    setLocale("zh");
    expect(document.documentElement.lang).toBe("zh-CN");
    write.mockImplementation(blocked("InvalidStateError"));
    expect(() => setLocale("en")).toThrow("Storage is unavailable");
  });
});

describe("theme", () => {
  const system = Object.assign(new EventTarget(), { matches: false });
  const follow = (matches: boolean) =>
    act(() => {
      system.matches = matches;
      system.dispatchEvent(new Event("change"));
    });
  beforeEach(() => {
    vi.stubGlobal("matchMedia", () => system);
  });
  afterEach(() => vi.unstubAllGlobals());

  it("prefers a saved choice", () => {
    const { result, unmount } = renderHook(useTheme);
    follow(true);
    expect(result.current.dark).toBe(true);
    act(() => result.current.toggle());
    expect(localStorage.getItem(themeKey)).toBe("light");
    follow(true);
    expect(result.current.dark).toBe(false);
    act(() => result.current.toggle());
    expect(localStorage.getItem(themeKey)).toBe("dark");
    unmount();
    localStorage.clear();
    follow(false);
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });

  it("works without storage", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(blocked("SecurityError"));
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(blocked("SecurityError"));
    const { result } = renderHook(useTheme);
    act(() => result.current.toggle());
    expect(result.current.dark).toBe(true);
    follow(false);
    expect(result.current.dark).toBe(false);
  });
});

it("offers every portrait size", () => {
  expect(portraitImage({ src: "/art/portrait.webp", width: 1200 }).srcSet).toBe(
    "/art/portrait-640.webp 640w, /art/portrait-960.webp 960w, /art/portrait.webp 1200w",
  );
});
