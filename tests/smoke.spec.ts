import { expect, test } from "@playwright/test";
import english from "../src/content/site.json" with { type: "json" };
import chinese from "../src/content/site.zh.json" with { type: "json" };

const problems: string[] = [];

test.beforeEach(({ page }) => {
  problems.length = 0;
  page.on("pageerror", (error) => problems.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") problems.push(message.text());
  });
});

test.afterEach(() => expect(problems).toEqual([]));

for (const [path, lang, content] of [
  ["/", "en", english],
  ["/zh/", "zh-CN", chinese],
] as const) {
  test(`${path} renders in ${lang} with every picture`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(content.hero.name);
    for (const picture of await page.getByRole("img").all()) {
      await picture.scrollIntoViewIfNeeded();
      await expect(picture).not.toHaveJSProperty("naturalWidth", 0);
    }
  });
}

test("the viewer steps through stickers with the keyboard", async ({ page }) => {
  await page.goto("/");
  const [first, second] = english.stickers.items;
  await page
    .getByRole("region", { name: english.stickers.title })
    .getByRole("button")
    .first()
    .click();
  await expect(page.getByRole("dialog", { name: first!.title })).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("dialog", { name: second!.title })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("the theme choice survives a reload", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: english.labels.switchDark }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: english.labels.switchLight })).toBeVisible();
});
