import { templates } from "../data";

export default function ResumeSheet({ candidate, sections, template, pageSize }) {
  const theme = templates.find((t) => t.id === template) || templates[0];
  return (
    <article className={`sheet sheet-${template} size-${pageSize.toLowerCase()}`} style={{ "--accent": theme.accent }}>
      <header>
        <p className="sheet-kicker">{pageSize} · {theme.name}</p>
        <h2>{candidate.name}</h2>
        <p className="sheet-role">{candidate.headline}</p>
        <p className="sheet-meta">
          {candidate.email} · {candidate.phone}
          <br />
          {candidate.location}
          <br />
          {candidate.links}
        </p>
      </header>
      {sections.map((sec) => (
        <section key={sec.id}>
          <h3>{sec.title}</h3>
          {sec.body.split("\n").map((line, i) =>
            line.trim() ? <p key={i}>{line}</p> : <div key={i} className="gap" />
          )}
        </section>
      ))}
    </article>
  );
}
