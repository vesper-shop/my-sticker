import { useContent } from "../lib/i18n";
import { SectionHeading } from "./SectionHeading";

export function Character() {
  const { character } = useContent();
  return (
    <section className="section" id="character" aria-labelledby="character-title">
      <SectionHeading
        id="character-title"
        index={2}
        title={character.title}
        description={character.description}
      />
      <dl className="facts" aria-label={character.profileTitle}>
        {character.facts.map((fact) => (
          <div key={fact.label}>
            <dt>{fact.label}</dt>
            <dd>{fact.value}</dd>
          </div>
        ))}
      </dl>
      <div className="appearance">
        <h3>{character.appearanceTitle}</h3>
        <dl>
          {character.appearance.map((item) => (
            <div key={item.label}>
              <dt>{item.label}</dt>
              <dd>{item.text}</dd>
            </div>
          ))}
        </dl>
        <details className="habits">
          <summary>{character.habitsTitle}</summary>
          <ul>
            {character.habits.map((habit) => (
              <li key={habit}>{habit}</li>
            ))}
          </ul>
        </details>
      </div>
      <h3 className="personality-title">
        {character.personalityTitle} · {character.momentsTitle}
      </h3>
      <div className="personality">
        {character.personality.map((item) => (
          <article key={item.id} className="trait">
            <h4>{item.title}</h4>
            <p>{item.text}</p>
            <blockquote>
              <p className="trait-scene">{item.sceneTitle}</p>
              <p>{item.scene}</p>
            </blockquote>
          </article>
        ))}
      </div>
    </section>
  );
}
