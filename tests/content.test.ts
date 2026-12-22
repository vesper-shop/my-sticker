import { readFileSync, readdirSync } from "node:fs";
import { expect, it } from "vite-plus/test";
import english from "../src/content/site.json";
import chinese from "../src/content/site.zh.json";
import stickers from "../src/content/stickers.json";
import { renderMarkdown, renderPage, siteUrl, themeColor } from "../scripts/site-metadata";

const shape = (value: unknown): unknown =>
  Array.isArray(value)
    ? value.map(shape)
    : value && typeof value === "object"
      ? Object.fromEntries(Object.entries(value).map(([key, item]) => [key, shape(item)]))
      : typeof value;

it("keeps the Chinese copy in the same shape as the English", () => {
  expect(shape(chinese)).toEqual(shape(english));
});

it("pairs every sticker with copy in both languages and a crop inside the sheet", () => {
  const ids = stickers.items.map((item) => item.id);
  expect(ids).toHaveLength(24);
  expect(new Set(ids).size).toBe(ids.length);
  for (const content of [english, chinese])
    expect(content.stickers.items.map((item) => item.id)).toEqual(ids);
  for (const { crop, emoji } of stickers.items) {
    expect(emoji).not.toBe("");
    expect(crop.x + crop.width).toBeLessThanOrEqual(stickers.sheet.width);
    expect(crop.y + crop.height).toBeLessThanOrEqual(stickers.sheet.height);
  }
});

/** Reads a PNG's size from its IHDR chunk. */
function pngSize(file: string) {
  const data = readFileSync(new URL(`../art/${file}`, import.meta.url));
  return { width: data.readUInt32BE(16), height: data.readUInt32BE(20) };
}

it("points every picture at source art with its real size", () => {
  const sources = new Set(readdirSync(new URL("../art/", import.meta.url)));
  expect(pngSize(stickers.sheet.src)).toEqual({
    width: stickers.sheet.width,
    height: stickers.sheet.height,
  });
  for (const content of [english, chinese]) {
    const pictures = [
      content.hero.portrait,
      content.wardrobe.current.artwork,
      ...content.wardrobe.alternates,
      ...content.gallery.scenes,
      ...content.gallery.referenceViews,
      content.gallery.details,
    ];
    for (const { src, width, height } of pictures) {
      const file = src.match(/^\/art\/([\w-]+)\.webp$/)?.[1];
      expect(file && sources.has(`${file}.png`), src).toBe(true);
      expect(pngSize(`${file}.png`)).toEqual({ width, height });
    }
  }
});

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

const contrast = (a: string, b: string) => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light! + 0.05) / (dark! + 0.05);
};

it("keeps text roles at WCAG AA on the page and on surfaces in both themes", () => {
  const palette = readFileSync(new URL("../src/styles/palette.css", import.meta.url), "utf8");
  const tokens = readFileSync(new URL("../src/styles/tokens.css", import.meta.url), "utf8");
  const colours = new Map(
    [...palette.matchAll(/(--palette-[\w-]+):\s*(#[\da-f]{6})/gi)].map(([, name, value]) => [
      name,
      value,
    ]),
  );
  for (const selector of [/:root\s*\{([^}]+)\}/, /\.dark\s*\{([^}]+)\}/]) {
    const block = tokens.match(selector)?.[1] ?? "";
    const role = (name: string) => {
      const value = colours.get(
        block.match(new RegExp(`--color-${name}:\\s*var\\((--palette-[\\w-]+)\\)`))?.[1] ?? "",
      );
      if (!value) throw new Error(`Missing --color-${name}`);
      return value;
    };
    for (const text of ["text", "text-soft", "accent", "eye-left"])
      for (const ground of ["background", "surface", "muted"])
        expect(contrast(role(text), role(ground)), `${text} on ${ground}`).toBeGreaterThanOrEqual(
          4.5,
        );
  }
});

it("keeps physical colours in palette.css", () => {
  for (const file of readdirSync(new URL("../src/styles/", import.meta.url))) {
    if (file === "palette.css") continue;
    const css = readFileSync(new URL(`../src/styles/${file}`, import.meta.url), "utf8");
    expect(css, file).not.toMatch(/#[\da-f]{3,8}\b/i);
  }
});

it("renders localized sharing tags and theme colours into the page", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const page = renderPage(html, "zh");
  expect(page).toContain('<html lang="zh-CN">');
  expect(page).toContain(`<title>${chinese.site.title}</title>`);
  expect(page).toContain(`<link rel="canonical" href="${siteUrl}zh/" />`);
  expect(page).toContain(`"${themeColor("dark")}"`);
  expect(page).toContain(`content="${themeColor("light")}"`);
  expect(page).not.toMatch(/%THEME_|__THEME_KEY__/);
  expect(page).toContain(`href="${siteUrl}zh/index.md"`);
  expect(page).toContain(`<noscript><main><h1>${chinese.site.title}</h1>`);
  expect(renderPage(page, "zh").match(/<noscript>/g)).toHaveLength(1);
  expect(renderMarkdown("zh")).toContain(`> ${chinese.site.description}`);
});
