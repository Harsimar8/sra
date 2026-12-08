import { useStore } from "../state";
import { EXPORT_FORMATS, exportCoverLetter } from "../lib/exportResume";

export default function Cover() {
  const { state, patch, notify } = useStore();
  const words = state.cover.trim().split(/\s+/).filter(Boolean).length;

  const format = EXPORT_FORMATS.find((f) => f.id === state.exportFormat) || EXPORT_FORMATS[0];

  function doExport() {
    if (!state.cover.trim()) return notify("Write the letter first.");
    try {
      exportCoverLetter(format.id, { ...state, job: state.activeJob });
      notify(format.id === "pdf" ? "Choose “Save as PDF” in the print window." : `Saved as .${format.id}`);
    } catch (err) {
      notify(err.message);
    }
  }

  return (
    <div className="builder">
      <section className="panel editor">
        <p className="kicker">FR-07 · Cover letter</p>
        <h2>Written from this resume and this role</h2>
        <p className="quiet">{words} words · aim for 200–300</p>
        <textarea
          rows={18}
          value={state.cover}
          onChange={(e) => patch({ cover: e.target.value })}
        />
        <div className="row-actions">
          <button className="btn solid" type="button" onClick={() => notify("Cover letter saved.")}>
            Save letter
          </button>
          <button className="btn ghost" type="button" onClick={doExport}>
            Export {format.label}
          </button>
        </div>
      </section>
      <article className="sheet letter-sheet">
        <p className="sheet-kicker">{state.pageSize} · Letter</p>
        <h2>{state.candidate.name}</h2>
        <p className="sheet-meta">
          {state.candidate.email} · {state.candidate.phone}
          <br />
          {state.candidate.location}
        </p>
        <p className="letter-to">
          {state.activeJob.company}
          <br />
          Re: {state.activeJob.role}
        </p>
        {state.cover.split("\n").map((line, i) => (
          <p key={i}>{line || "\u00a0"}</p>
        ))}
      </article>
    </div>
  );
}
