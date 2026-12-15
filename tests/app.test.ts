// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, beforeAll, expect, it } from "vite-plus/test";
import english from "../src/content/site.json";
import chinese from "../src/content/site.zh.json";
import stickers from "../src/content/stickers.json";

beforeAll(() => {
  window.matchMedia = (query: string) =>
    ({
      matches: false,
      media: query,
      addEventListener() {},
      removeEventListener() {},
    }) as unknown as MediaQueryList;
  // jsdom does not implement modal dialogs yet.
  Object.assign(HTMLDialogElement.prototype, {
    showModal(this: HTMLDialogElement) {
      this.open = true;
    },
    close(this: HTMLDialogElement) {
      this.open = false;
      this.dispatchEvent(new Event("close"));
    },
  });
});

afterEach(cleanup);

async function renderApp() {
  const { default: App } = await import("../src/App");
  return render(createElement(App));
}

it("shows every sticker and steps through them in the viewer", async () => {
  await renderApp();
  expect(screen.getByRole("link", { name: english.hero.telegram }).getAttribute("href")).toBe(
    stickers.telegram,
  );
  const grid = screen.getByRole("region", { name: english.stickers.title });
  const buttons = within(grid).getAllByRole("button");
  expect(buttons).toHaveLength(24);
  fireEvent.click(buttons[0]!);
  const viewer = screen.getByRole("dialog", { hidden: true });
  expect(within(viewer).getByRole("img", { hidden: true }).getAttribute("src")).toBe(
    "/stickers/v1/sticker-01.webp",
  );
  fireEvent.click(
    within(viewer).getByRole("button", { name: english.labels.previous, hidden: true }),
  );
  expect(viewer.getAttribute("aria-label")).toBe(english.stickers.items[23]!.title);
});

it("switches language in place and keeps the Chinese address", async () => {
  await renderApp();
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(english.hero.name);
  act(() => {
    fireEvent.click(screen.getByRole("button", { name: english.labels.switchLanguage }));
  });
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(chinese.hero.name);
  expect(location.pathname).toBe("/zh/");
  expect(document.documentElement.lang).toBe("zh-CN");
  expect(document.title).toBe(chinese.site.title);
});

it("switches the wardrobe outfit", async () => {
  await renderApp();
  const content = document.documentElement.lang === "zh-CN" ? chinese : english;
  const wardrobe = screen.getByRole("region", { name: content.wardrobe.title });
  const outfit = content.wardrobe.alternates[0]!;
  fireEvent.click(within(wardrobe).getByRole("button", { name: outfit.title }));
  expect(within(wardrobe).getByRole("img", { name: outfit.alt }).getAttribute("src")).toBe(
    outfit.src,
  );
});
