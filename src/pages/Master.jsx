import { useState } from "react";
import { useStore } from "../state";
import { ACCEPT, extractText, isSupported } from "../lib/extract";

export default function Master() {
  const { state, patch, notify } = useStore();
  const fileName = state.resumeFile || "No file yet — using the sample resume";
  const [drag, setDrag] = useState(false);
  const [busy, setBusy] = useState(false);

  async function takeFile(file) {
    if (!file) return;
    if (!isSupported(file)) {
      notify("Use a PDF, DOCX, or TXT resume.");
      return;
    }
    setBusy(true);
    try {
      const text = await extractText(file);
      patch({ resumeText: text, resumeFile: file.name, interviewSet: null });
      notify(`Read ${text.split(/\s+/).length} words. Stored as the master resume.`);
    } catch (err) {
      notify(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="split">
      <section className="panel">
        <p className="kicker">FR-01 · Import</p>
        <h2>Bring in the resume you already have</h2>
        <label
          className={`drop ${drag ? "over" : ""}`}
          onDragOver={(e) => {
            e.preventDefault();
            setDrag(true);
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDrag(false);
            takeFile(e.dataTransfer.files?.[0]);
          }}
        >
          <input
            type="file"
            accept={ACCEPT}
            onChange={(e) => {
              takeFile(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          <strong>{busy ? "Reading the resume…" : "Drop a PDF or DOCX"}</strong>
          <span>or click to choose a file. The text is read in your browser.</span>
          <em>{fileName}</em>
        </label>
        {state.resumeText && (
          <p className="quiet">
            {state.resumeText.split(/\s+/).length} words extracted.{" "}
            <button
              type="button"
              className="link-btn"
              onClick={() => patch({ resumeText: "", resumeFile: "", interviewSet: null })}
            >
              Remove and use the sample
            </button>
          </p>
        )}
        <p className="quiet">
          After import, this file is the only source of facts. Later pages rewrite and score it.
          They do not invent internships, tools, or metrics.
        </p>
      </section>

      <section className="panel">
        <p className="kicker">Candidate record</p>
        <h2>What every version inherits</h2>
        <form
          className="form"
          onSubmit={(e) => {
            e.preventDefault();
            notify("Master details saved.");
          }}
        >
          {["name", "headline", "email", "phone", "location"].map((key) => (
            <label key={key}>
              <span>{key}</span>
              <input
                value={state.candidate[key]}
                onChange={(e) =>
                  patch({ candidate: { ...state.candidate, [key]: e.target.value } })
                }
              />
            </label>
          ))}
          <label>
            <span>links</span>
            <input
              value={state.candidate.links}
              onChange={(e) =>
                patch({ candidate: { ...state.candidate, links: e.target.value } })
              }
            />
          </label>
          <button className="btn solid" type="submit">Save master</button>
        </form>
      </section>
    </div>
  );
}
