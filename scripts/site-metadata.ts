import { readFileSync } from "node:fs";
import content from "../src/content/site.json" with { type: "json" };
import { locales, pageMetadata, pagePath } from "../src/lib/metadata.ts";
import type { Locale } from "../src/lib/locale.ts";
import { portraitImage } from "../src/lib/stickers.ts";

export const siteUrl = "https://sticker.kawa.ee/";

const escapeHtml = (text: string) =>
  text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const palette = readFileSync(new URL("../src/styles/palette.css", import.meta.url), "utf8");
const tokens = readFileSync(new URL("../src/styles/tokens.css", import.meta.url), "utf8");

/** The page background of one theme, resolved from tokens.css through palette.css. */
export function themeColor(theme: "light" | "dark") {
  const block = tokens.match(
    theme === "dark" ? /\.dark\s*\{([^}]+)\}/ : /:root\s*\{([^}]+)\}/,
  )?.[1];
  const name = block?.match(/--color-background:\s*var\((--palette-[\w-]+)\)/)?.[1];
  const value = name && palette.match(new RegExp(`${name}:\\s*(#[\\da-f]{6})`, "i"))?.[1];
  if (!value) throw new Error(`Missing ${theme} background colour`);
  return value;
}

export function renderPage(html: string, locale: Locale) {
  const page = pageMetadata(locale);
  const url = new URL(page.path, siteUrl).href;
  const image = new URL(page.image, siteUrl).href;
  const portrait = portraitImage(content.hero.portrait);
  const tags = [
    `<title>${escapeHtml(page.title)}</title>`,
    `<link rel="canonical" href="${url}" />`,
    `<link rel="preload" as="image" imagesrcset="${portrait.srcSet}" imagesizes="${portrait.sizes}" fetchpriority="high" />`,
    ...locales.map(
      (language) =>
        `<link rel="alternate" hreflang="${pageMetadata(language).htmlLang}" href="${new URL(pagePath(language), siteUrl).href}" />`,
    ),
    `<link rel="alternate" hreflang="x-default" href="${siteUrl}" />`,
    ...Object.entries({
      description: page.description,
      "twitter:card": "summary_large_image",
      "twitter:title": page.title,
      "twitter:description": page.description,
      "twitter:image": image,
      "twitter:image:alt": page.imageAlt,
    }).map(([name, value]) => `<meta name="${name}" content="${escapeHtml(value)}" />`),
    ...Object.entries({
      "og:type": "website",
      "og:site_name": page.siteName,
      "og:title": page.title,
      "og:description": page.description,
      "og:url": url,
      "og:image": image,
      "og:image:width": "1200",
      "og:image:height": "630",
      "og:image:alt": page.imageAlt,
      "og:locale": page.ogLocale,
    }).map(([property, value]) => `<meta property="${property}" content="${escapeHtml(value)}" />`),
  ];
  return html
    .replace('<html lang="en">', `<html lang="${page.htmlLang}">`)
    .replace(
      /<!-- site-metadata:start -->[\s\S]*<!-- site-metadata:end -->/,
      `<!-- site-metadata:start -->\n    ${tags.join("\n    ")}\n    <!-- site-metadata:end -->`,
    )
    .replaceAll("%THEME_LIGHT%", themeColor("light"))
    .replaceAll("%THEME_DARK%", themeColor("dark"))
    .replaceAll("__THEME_KEY__", content.site.themeKey);
}

export const sitemap = () =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${locales.map((locale) => `<url><loc>${new URL(pagePath(locale), siteUrl).href}</loc></url>`).join("")}</urlset>\n`;
