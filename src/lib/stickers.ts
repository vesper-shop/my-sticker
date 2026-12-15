import stickers from "../content/stickers.json";

export const sheetSrc = `/art/${stickers.sheet.src.replace(/\.png$/, ".webp")}`;

/** Cutouts are kept per version so a later set never replaces an earlier one. */
export const stickerSrc = (id: string) => `/stickers/v${stickers.version}/${id}.webp`;
