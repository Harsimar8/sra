import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useStore } from "../state";

export default function Tailor() {
  const { state, patch, addQueue, notify } = useStore();
  const [text, setText] = useState(state.activeJob.text);
  const [role, setRole] = useState(state.activeJob.role);
  const [company, setCompany] = useState(state.activeJob.company);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const navigate = useNavigate();

  function tailor(e) {
    e.preventDefault();
    if (text.trim().length < 40) {
      notify("Paste a fuller job description.");
      return;
    }
    setBusy(true);
    setDone(false);
    window.setTimeout(() => {
      patch({
        activeJob: { role, company, text },
        resumes: [
          { id: `job-${Date.now()}`, role, company, score: 82, status: "Ready", updated: "Just now" },
          ...state.resumes,
        ],
      });
      setBusy(false);
      setDone(true);
      notify("Tailored from the master resume.");
    }, 900);
  }

  return (
    <div className="split">
      <form className="panel" onSubmit={tailor}>
        <p className="kicker">FR-02 · FR-03</p>
        <h2>Paste the role. Keep the facts.</h2>
        <div className="two">
          <label>
            <span>Role</span>
            <input value={role} onChange={(e) => setRole(e.target.value)} />
          </label>
          <label>
            <span>Company</span>
            <input value={company} onChange={(e) => setCompany(e.target.value)} />
          </label>
        </div>
        <label>
          <span>Job description</span>
          <textarea rows={12} value={text} onChange={(e) => setText(e.target.value)} />
        </label>
        <div className="row-actions">
          <button className="btn solid" type="submit" disabled={busy}>
            {busy ? "Tailoring…" : "Tailor resume"}
          </button>
          <button
            className="btn ghost"
            type="button"
            onClick={() => {
              addQueue({
                id: `q-${Date.now()}`,
                role: role || "Untitled role",
                company: company || "Company",
                ref: `JD-${Math.floor(1000 + Math.random() * 9000)}`,
                status: "Queued",
              });
              notify("Added to the tailoring queue.");
            }}
          >
            Add to queue
          </button>
        </div>
      </form>

      <aside className="panel result-panel">
        <p className="kicker">What changes</p>
        <h2>{done ? "A version is ready" : "Waiting for a description"}</h2>
        <ol className="steps">
          <li className={done || busy ? "on" : ""}>Read the master resume only.</li>
          <li className={done || busy ? "on" : ""}>Prioritise lines that match this role.</li>
          <li className={done ? "on" : ""}>Leave out anything that is not already true.</li>
        </ol>
        {done && (
          <div className="callout">
            <p>
              <strong>{role}</strong> at {company} is on the dashboard. Open the builder to edit
              sections, or check the score before you export.
            </p>
            <div className="row-actions">
              <button className="btn solid" type="button" onClick={() => navigate("/builder")}>
                Review in builder
              </button>
              <button className="btn ghost" type="button" onClick={() => navigate("/ats")}>
                View ATS score
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
