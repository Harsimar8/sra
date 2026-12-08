import ResumeSheet from "../components/ResumeSheet";
import { EXPORT_FORMATS, exportResume } from "../lib/exportResume";
import { useStore } from "../state";

export default function Builder() {
  const { state, patch, updateSection, moveSection, removeSection, addSection, notify } = useStore();

  const format = EXPORT_FORMATS.find((f) => f.id === state.exportFormat) || EXPORT_FORMATS[0];

  function doExport() {
    if (!state.sections.length) return notify("Add at least one section first.");
    try {
      exportResume(format.id, state);
      notify(format.id === "pdf" ? "Choose “Save as PDF” in the print window." : `Saved as .${format.id}`);
    } catch (err) {
      notify(err.message);
    }
  }

  return (
    <div className="builder">
      <section className="panel editor">
        <div className="panel-head">
          <div>
            <p className="kicker">FR-04 · Edit</p>
            <h2>Sections</h2>
          </div>
          <button className="btn ghost" type="button" onClick={addSection}>Add section</button>
        </div>
        <div className="two tight">
          <label>
            <span>Template</span>
            <select value={state.template} onChange={(e) => patch({ template: e.target.value })}>
              <option value="grove">Grove</option>
              <option value="ledger">Ledger</option>
              <option value="aurora">Aurora</option>
              <option value="signal">Signal</option>
            </select>
          </label>
          <label>
            <span>Page size</span>
            <select value={state.pageSize} onChange={(e) => patch({ pageSize: e.target.value })}>
              <option>A4</option>
              <option>Letter</option>
            </select>
          </label>
        </div>
        <ul className="sections">
          {state.sections.map((sec, index) => (
            <li key={sec.id}>
              <div className="sec-tools">
                <input
                  value={sec.title}
                  aria-label="Section title"
                  onChange={(e) =>
                    patch({
                      sections: state.sections.map((item) =>
                        item.id === sec.id ? { ...item, title: e.target.value } : item
                      ),
                    })
                  }
                />
                <button type="button" onClick={() => moveSection(sec.id, -1)} disabled={index === 0} aria-label="Move up">
                  Up
                </button>
                <button
                  type="button"
                  onClick={() => moveSection(sec.id, 1)}
                  disabled={index === state.sections.length - 1}
                  aria-label="Move down"
                >
                  Down
                </button>
                <button type="button" onClick={() => removeSection(sec.id)} aria-label="Remove section">
                  Remove
                </button>
              </div>
              <textarea rows={5} value={sec.body} onChange={(e) => updateSection(sec.id, e.target.value)} />
            </li>
          ))}
        </ul>
        <div className="row-actions start wrap">
          <button className="btn solid" type="button" onClick={doExport}>
            Export {format.label} · {state.pageSize}
          </button>
          <label className="inline-pick">
            <span>Format</span>
            <select value={state.exportFormat} onChange={(e) => patch({ exportFormat: e.target.value })}>
              {EXPORT_FORMATS.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}
            </select>
          </label>
        </div>
        <p className="quiet small">{format.note}</p>
      </section>
      <section className="preview-wrap">
        <p className="kicker">Live preview</p>
        <ResumeSheet
          candidate={state.candidate}
          sections={state.sections}
          template={state.template}
          pageSize={state.pageSize}
        />
      </section>
    </div>
  );
}
