import { readFileSync } from "node:fs";
import content from "../src/content/site.json" with { type: "json" };
import chinese from "../src/content/site.zh.json" with { type: "json" };
import stickers from "../src/content/stickers.json" with { type: "json" };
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

export function renderMarkdown(locale: Locale) {
  const { site, stickers: set, character, wardrobe } = locale === "zh" ? chinese : content;
  const entry = ({ label, text }: { label: string; text: string }) => `- ${label}: ${text}`;
  return `${[
    `# ${site.title}`,
    `> ${site.description}`,
    `## ${set.title}`,
    set.description,
    set.items.map(({ title }) => `- ${title}`).join("\n"),
    `[Telegram](${stickers.telegram})`,
    `## ${character.title}`,
    character.facts.map(({ label, value }) => `- ${label}: ${value}`).join("\n"),
    `### ${character.appearanceTitle}`,
    character.appearance.map(entry).join("\n"),
    `### ${character.personalityTitle}`,
    character.personality.map(({ title, text }) => `- ${title}: ${text}`).join("\n"),
    `### ${character.habitsTitle}`,
    character.habits.map((habit) => `- ${habit}`).join("\n"),
    `## ${wardrobe.title}`,
    `### ${wardrobe.current.title}`,
    wardrobe.current.details.map(entry).join("\n"),
    ...wardrobe.alternates.map(({ title, description }) => `### ${title}\n\n${description}`),
  ].join("\n\n")}\n`;
}

export const llmsText = () =>
  [
    `# ${content.site.name}`,
    "",
    `> ${content.site.description}`,
    "",
    "## Pages",
    "",
    ...locales.map((locale) => {
      const page = pageMetadata(locale);
      return `- [${page.title}](${new URL(page.path, siteUrl).href}index.md) (${page.htmlLang}): ${page.description}`;
    }),
    `- [Telegram sticker set](${stickers.telegram})`,
    "- [Vesper, the journal app named after her](https://noted-this.date/)",
    "- [Author](https://kawa.ee/)",
    "",
  ].join("\n");

export function renderPage(html: string, locale: Locale) {
  const page = pageMetadata(locale);
  const url = new URL(page.path, siteUrl).href;
  const image = new URL(page.image, siteUrl).href;
  const portrait = portraitImage(content.hero.portrait);
  const { site, stickers: set, character } = locale === "zh" ? chinese : content;
  const readable = [
    `<h1>${escapeHtml(site.title)}</h1><p>${escapeHtml(site.description)}</p>`,
    `<h2>${escapeHtml(set.title)}</h2><p>${escapeHtml(set.description)}</p>`,
    `<ul>${set.items.map(({ title }) => `<li>${escapeHtml(title)}</li>`).join("")}</ul>`,
    `<h2>${escapeHtml(character.title)}</h2><p>${escapeHtml(character.description)}</p>`,
    ...character.appearance.map(
      ({ label, text }) => `<h3>${escapeHtml(label)}</h3><p>${escapeHtml(text)}</p>`,
    ),
    ...character.personality.map(
      ({ title, text }) => `<h3>${escapeHtml(title)}</h3><p>${escapeHtml(text)}</p>`,
    ),
  ];
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: page.title,
    description: page.description,
    url,
    image,
    inLanguage: page.htmlLang,
    author: {
      "@type": "Person",
      "@id": "https://kawa.ee/#person",
      name: "Pleasure1234",
      url: "https://kawa.ee/",
    },
  };
  const tags = [
    `<title>${escapeHtml(page.title)}</title>`,
    `<link rel="canonical" href="${url}" />`,
    `<link rel="preload" as="image" imagesrcset="${portrait.srcSet}" imagesizes="${portrait.sizes}" fetchpriority="high" />`,
    ...locales.map(
      (language) =>
        `<link rel="alternate" hreflang="${pageMetadata(language).htmlLang}" href="${new URL(pagePath(language), siteUrl).href}" />`,
    ),
    `<link rel="alternate" hreflang="x-default" href="${siteUrl}" />`,
    `<link rel="alternate" type="text/markdown" href="${url}index.md" />`,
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
    `<script type="application/ld+json">${JSON.stringify(structuredData).replaceAll("<", "\\u003c")}</script>`,
  ];
  return html
    .replace('<html lang="en">', `<html lang="${page.htmlLang}">`)
    .replace(
      /<!-- site-metadata:start -->[\s\S]*<!-- site-metadata:end -->/,
      `<!-- site-metadata:start -->\n    ${tags.join("\n    ")}\n    <!-- site-metadata:end -->`,
    )
    .replace(
      /(?:<noscript>[\s\S]*?<\/noscript>)?<div id="root">/,
      () => `<noscript><main>${readable.join("")}</main></noscript><div id="root">`,
    )
    .replaceAll("%THEME_LIGHT%", themeColor("light"))
    .replaceAll("%THEME_DARK%", themeColor("dark"))
    .replaceAll("__THEME_KEY__", content.site.themeKey);
}

export const sitemap = () =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${locales.map((locale) => `<url><loc>${new URL(pagePath(locale), siteUrl).href}</loc></url>`).join("")}</urlset>\n`;
