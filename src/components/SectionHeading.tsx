export function SectionHeading({
  id,
  index,
  title,
  description,
}: {
  id: string;
  index: number;
  title: string;
  description: string;
}) {
  return (
    <header className="section-heading">
      <span className="section-index" aria-hidden="true">
        {String(index).padStart(2, "0")}
      </span>
      <h2 id={id}>{title}</h2>
      <p>{description}</p>
    </header>
  );
}
