import { useContent } from "../lib/i18n";
import { SectionHeading } from "./SectionHeading";
import type { Picture } from "./Viewer";

export function Stickers({
  stickers,
  onOpen,
}: {
  stickers: Picture[];
  onOpen: (id: string) => void;
}) {
  const content = useContent();
  return (
    <section className="section" id="stickers" aria-labelledby="stickers-title">
      <SectionHeading
        id="stickers-title"
        index={1}
        title={content.stickers.title}
        description={content.stickers.description}
      />
      <ul className="sticker-grid">
        {stickers.map((sticker) => (
          <li key={sticker.id}>
            <button
              type="button"
              className="sticker"
              aria-label={`${content.labels.preview} · ${sticker.title}`}
              onClick={() => onOpen(sticker.id)}
            >
              <img
                src={sticker.src}
                alt={sticker.alt}
                width={sticker.width}
                height={sticker.height}
                loading="lazy"
              />
              <span className="sticker-label">
                <span aria-hidden="true">{sticker.mark}</span>
                {sticker.title}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
