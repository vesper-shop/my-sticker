import { useContent } from "../lib/i18n";
import { SectionHeading } from "./SectionHeading";
import type { Picture } from "./Viewer";

function Tile({ picture, onOpen }: { picture: Picture; onOpen: (id: string) => void }) {
  const { labels } = useContent();
  return (
    <figure className="tile">
      <button
        type="button"
        aria-label={`${labels.preview} · ${picture.title}`}
        onClick={() => onOpen(picture.id)}
      >
        <img
          src={picture.src}
          alt={picture.alt}
          width={picture.width}
          height={picture.height}
          loading="lazy"
        />
      </button>
      <figcaption>{picture.title}</figcaption>
    </figure>
  );
}

export function Gallery({ onOpen }: { onOpen: (id: string) => void }) {
  const { gallery } = useContent();
  return (
    <section className="section" id="gallery" aria-labelledby="gallery-title">
      <SectionHeading
        id="gallery-title"
        index={4}
        title={gallery.title}
        description={gallery.description}
      />
      <h3 className="gallery-title">{gallery.scenesTitle}</h3>
      <div className="gallery-scenes">
        {gallery.scenes.map((picture) => (
          <Tile key={picture.id} picture={picture} onOpen={onOpen} />
        ))}
      </div>
      <h3 className="gallery-title">{gallery.viewsTitle}</h3>
      <div className="gallery-views">
        {gallery.referenceViews.map((picture) => (
          <Tile key={picture.id} picture={picture} onOpen={onOpen} />
        ))}
      </div>
      <h3 className="gallery-title">{gallery.detailsTitle}</h3>
      <Tile picture={gallery.details} onOpen={onOpen} />
    </section>
  );
}
