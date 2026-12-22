import { useState } from "react";
import { useContent } from "../lib/i18n";
import { SectionHeading } from "./SectionHeading";

export function Wardrobe({ onOpen }: { onOpen: (id: string) => void }) {
  const { wardrobe, labels } = useContent();
  const outfits = [
    { ...wardrobe.current.artwork, description: wardrobe.current.description },
    ...wardrobe.alternates,
  ];
  const [outfitId, setOutfitId] = useState(outfits[0]!.id);
  const outfit = outfits.find((item) => item.id === outfitId);
  if (!outfit) throw new Error(`Unknown outfit: ${outfitId}`);
  const isDefault = outfit.id === wardrobe.current.artwork.id;
  return (
    <section className="section" id="wardrobe" aria-labelledby="wardrobe-title">
      <SectionHeading
        id="wardrobe-title"
        index={3}
        title={wardrobe.title}
        description={wardrobe.description}
      />
      <div className="segmented" role="group" aria-label={wardrobe.selectorLabel}>
        {outfits.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={item.id === outfitId}
            onClick={() => setOutfitId(item.id)}
          >
            {item.id === wardrobe.current.artwork.id ? wardrobe.current.label : item.title}
          </button>
        ))}
      </div>
      <div className="outfit">
        <button
          type="button"
          className="outfit-art"
          aria-label={`${labels.preview} · ${outfit.title}`}
          onClick={() => onOpen(outfit.id)}
        >
          <img
            src={outfit.src}
            alt={outfit.alt}
            width={outfit.width}
            height={outfit.height}
            loading="lazy"
          />
        </button>
        <div className="outfit-copy">
          <h3>{isDefault ? wardrobe.current.title : outfit.title}</h3>
          <p>{outfit.description}</p>
          {isDefault && (
            <dl>
              {wardrobe.current.details.map((item) => (
                <div key={item.label}>
                  <dt>{item.label}</dt>
                  <dd>{item.text}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>
    </section>
  );
}
