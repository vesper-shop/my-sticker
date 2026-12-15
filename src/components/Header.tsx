import { Cat, Languages, Moon, Sun } from "lucide-react";
import { setLocale, useContent, useLocale } from "../lib/i18n";

export const sections = ["stickers", "character", "wardrobe", "gallery"] as const;

export function Header({ dark, toggle }: { dark: boolean; toggle: () => void }) {
  const content = useContent();
  const locale = useLocale();
  return (
    <header className="masthead">
      <div className="masthead-inner">
        <a className="brand" href="#top">
          <Cat size={22} strokeWidth={1.8} aria-hidden="true" />
          {content.site.name}
        </a>
        <nav className="masthead-nav" aria-label={content.labels.navigation}>
          {sections.map((id) => (
            <a key={id} href={`#${id}`}>
              {content.nav[id]}
            </a>
          ))}
        </nav>
        <div className="masthead-tools">
          <button
            type="button"
            className="icon-button"
            aria-label={content.labels.switchLanguage}
            title={content.labels.switchLanguage}
            onClick={() => setLocale(locale === "en" ? "zh" : "en")}
          >
            <Languages size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="icon-button"
            aria-label={dark ? content.labels.switchLight : content.labels.switchDark}
            title={dark ? content.labels.switchLight : content.labels.switchDark}
            onClick={toggle}
          >
            {dark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
          </button>
        </div>
      </div>
    </header>
  );
}
