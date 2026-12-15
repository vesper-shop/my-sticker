import { useState } from "react";
import stickers from "./content/stickers.json";
import { useContent } from "./lib/i18n";
import { sheetSrc, stickerSrc } from "./lib/stickers";
import { useTheme } from "./lib/theme";
import { Character } from "./components/Character";
import { Gallery } from "./components/Gallery";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { Stickers } from "./components/Stickers";
import { Viewer } from "./components/Viewer";
import type { Picture } from "./components/Viewer";
import { Wardrobe } from "./components/Wardrobe";

type Collection = "stickers" | "wardrobe" | "gallery";

export default function App() {
  const content = useContent();
  const { dark, toggle } = useTheme();
  const [viewing, setViewing] = useState<{ collection: Collection; id: string } | null>(null);

  const titles = new Map(content.stickers.items.map((item) => [item.id, item]));
  const collections = {
    stickers: stickers.items.map((item): Picture => {
      const copy = titles.get(item.id);
      if (!copy) throw new Error(`Missing sticker copy: ${item.id}`);
      return {
        ...copy,
        src: stickerSrc(item.id),
        width: 320,
        height: 320,
        mark: item.emoji,
        sticker: true,
      };
    }),
    wardrobe: [content.wardrobe.current.artwork, ...content.wardrobe.alternates],
    gallery: [
      ...content.gallery.scenes,
      ...content.gallery.referenceViews,
      content.gallery.details,
    ],
  } satisfies Record<Collection, Picture[]>;
  const open = (collection: Collection) => (id: string) => setViewing({ collection, id });

  return (
    <>
      <a className="skip-link" href="#main">
        {content.labels.skip}
      </a>
      <Header dark={dark} toggle={toggle} />
      <main id="main" tabIndex={-1}>
        <span id="top" />
        <Hero sheet={sheetSrc} />
        <Stickers stickers={collections.stickers} onOpen={open("stickers")} />
        <Character />
        <Wardrobe onOpen={open("wardrobe")} />
        <Gallery onOpen={open("gallery")} />
      </main>
      <footer className="footer">{content.site.footer}</footer>
      {viewing && (
        <Viewer
          pictures={collections[viewing.collection]}
          selectedId={viewing.id}
          onSelect={(id) => setViewing({ ...viewing, id })}
          onClose={() => setViewing(null)}
        />
      )}
    </>
  );
}
