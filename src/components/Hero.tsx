import { ArrowDown, ArrowUpRight, Send } from "lucide-react";
import stickers from "../content/stickers.json";
import { useContent } from "../lib/i18n";
import { portraitImage, stickerSrc } from "../lib/stickers";

/** Stickers around the portrait; decorative copies of ones in the grid. */
const around = ["sticker-01", "sticker-06", "sticker-23"];

export function Hero({ sheet }: { sheet: string }) {
  const { hero } = useContent();
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-copy">
        <p className="eyebrow">{hero.eyebrow}</p>
        <h1 id="hero-title" className="hero-name">
          {hero.name}
        </h1>
        <p className="hero-alias">{hero.alias}</p>
        <p className="hero-greeting">{hero.greeting}</p>
        <ul className="hero-keywords">
          {hero.keywords.map((keyword) => (
            <li key={keyword}>{keyword}</li>
          ))}
        </ul>
        <div className="hero-actions">
          <a className="button button--primary" href="#stickers">
            <ArrowDown size={18} aria-hidden="true" />
            {hero.count}
          </a>
          <a className="button" href={sheet} target="_blank" rel="noreferrer">
            {hero.sheet}
            <ArrowUpRight size={18} aria-hidden="true" />
          </a>
        </div>
        <a className="hero-note" href={stickers.telegram} target="_blank" rel="noreferrer">
          <Send size={15} aria-hidden="true" />
          {hero.telegram}
        </a>
      </div>
      <figure className="hero-portrait">
        <div className="hero-moon">
          <img
            src={hero.portrait.src}
            {...portraitImage(hero.portrait)}
            fetchPriority="high"
            alt={hero.portrait.alt}
            width={hero.portrait.width}
            height={hero.portrait.height}
          />
        </div>
        {around.map((id, index) => (
          <img
            key={id}
            className={`hero-sticker hero-sticker--${index + 1}`}
            src={stickerSrc(id)}
            alt=""
            width={320}
            height={320}
          />
        ))}
      </figure>
    </section>
  );
}
