import stickers from "../content/stickers.json" with { type: "json" };

export const sheetSrc = `/art/${stickers.sheet.src.replace(/\.png$/, ".webp")}`;

/** Cutouts are kept per version so a later set never replaces an earlier one. */
export const stickerSrc = (id: string) => `/stickers/v${stickers.version}/${id}.webp`;

export const portraitWidths = [640, 960];

export function portraitImage(portrait: { src: string; width: number }) {
  const smaller = portraitWidths.map(
    (width) => `${portrait.src.replace(/\.webp$/, `-${width}.webp`)} ${width}w`,
  );
  return {
    srcSet: [...smaller, `${portrait.src} ${portrait.width}w`].join(", "),
    sizes: "(max-width: 900px) min(84vw, 353px), 440px",
  };
}
