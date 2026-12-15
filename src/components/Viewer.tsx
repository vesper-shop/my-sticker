import { useEffect, useRef } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";
import { useContent } from "../lib/i18n";

export type Picture = {
  id: string;
  src: string;
  title: string;
  alt: string;
  width: number;
  height: number;
  /** A short mark shown with the title, such as a sticker's emoji. */
  mark?: string;
  sticker?: boolean;
};

/** A modal lightbox over one collection, stepping with the arrow keys. */
export function Viewer({
  pictures,
  selectedId,
  onSelect,
  onClose,
}: {
  pictures: Picture[];
  selectedId: string;
  onSelect: (id: string) => void;
  onClose: () => void;
}) {
  const { labels } = useContent();
  const ref = useRef<HTMLDialogElement>(null);
  const index = pictures.findIndex((item) => item.id === selectedId);
  const picture = pictures[index];
  if (!picture) throw new Error(`Unknown picture: ${selectedId}`);

  // A modal dialog restores focus to its opener when it closes.
  useEffect(() => ref.current?.showModal(), []);

  function move(step: number) {
    const next = pictures[(index + step + pictures.length) % pictures.length];
    if (next) onSelect(next.id);
  }

  return (
    <dialog
      ref={ref}
      className={`viewer${picture.sticker ? " viewer--sticker" : ""}`}
      aria-label={picture.title}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) ref.current?.close();
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          move(event.key === "ArrowLeft" ? -1 : 1);
        }
      }}
    >
      <div className="viewer-frame">
        <img src={picture.src} alt={picture.alt} width={picture.width} height={picture.height} />
      </div>
      <div className="viewer-bar">
        <p className="viewer-title">
          {picture.mark && <span aria-hidden="true">{picture.mark}</span>}
          {picture.title}
          <span className="viewer-count">
            {index + 1} / {pictures.length}
          </span>
        </p>
        <div className="viewer-actions">
          <button
            type="button"
            className="icon-button"
            aria-label={labels.previous}
            onClick={() => move(-1)}
          >
            <ArrowLeft size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="icon-button"
            aria-label={labels.next}
            onClick={() => move(1)}
          >
            <ArrowRight size={18} aria-hidden="true" />
          </button>
          <a className="pill-link" href={picture.src} target="_blank" rel="noreferrer">
            {labels.openImage}
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
          <button
            type="button"
            className="icon-button"
            aria-label={labels.close}
            autoFocus
            onClick={() => ref.current?.close()}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
      </div>
    </dialog>
  );
}
