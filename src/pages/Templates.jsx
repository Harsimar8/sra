import { templates } from "../data";
import { useStore } from "../state";
import ResumeSheet from "../components/ResumeSheet";

export default function Templates() {
  const { state, patch } = useStore();
  const previewSections = state.sections.slice(0, 3);

  return (
    <div className="stack">
      <section className="panel intro-row">
        <div>
          <p className="kicker">FR-10 · Text-based PDF</p>
          <h2>Choose a look. Keep the text selectable.</h2>
          <p className="quiet">
            Current export is {state.template} on {state.pageSize}. Templates change type and colour,
            not the facts.
          </p>
        </div>
        <label className="size-toggle">
          <span>Page</span>
          <select value={state.pageSize} onChange={(e) => patch({ pageSize: e.target.value })}>
            <option>A4</option>
            <option>Letter</option>
          </select>
        </label>
      </section>
      <div className="template-grid">
        {templates.map((tpl) => (
          <button
            key={tpl.id}
            type="button"
            className={state.template === tpl.id ? "tpl on" : "tpl"}
            onClick={() => patch({ template: tpl.id })}
          >
            <ResumeSheet
              candidate={state.candidate}
              sections={previewSections}
              template={tpl.id}
              pageSize={state.pageSize}
            />
            <div className="tpl-meta">
              <strong>{tpl.name}</strong>
              <span>{tpl.blurb}</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
