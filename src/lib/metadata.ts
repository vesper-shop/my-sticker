import english from "../content/site.json" with { type: "json" };
import chinese from "../content/site.zh.json" with { type: "json" };
import type { Locale } from "./locale";

export const locales: Locale[] = ["en", "zh"];

export const pagePath = (locale: Locale) => (locale === "zh" ? "/zh/" : "/");

export function pageMetadata(locale: Locale) {
  const content = locale === "zh" ? chinese : english;
  return {
    locale,
    path: pagePath(locale),
    title: content.site.title,
    description: content.site.description,
    siteName: content.site.name,
    image: "/og.png",
    imageAlt: content.gallery.scenes.find((scene) => scene.id === "scene-evening")?.alt ?? "",
    ogLocale: locale === "zh" ? "zh_CN" : "en_US",
    htmlLang: locale === "zh" ? "zh-CN" : "en",
  };
}
