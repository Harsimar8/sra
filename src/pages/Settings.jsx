import { useRef } from "react";
import { languages } from "../data";
import { useStore } from "../state";

const LEVELS = [
  ["Student", "Still studying. Questions focus on projects, coursework and learning."],
  ["Fresher", "Final year or first job. A mix of projects, internships and basics."],
  ["Experienced", "1+ years of work. More on ownership, impact, design and leading others."],
];
const THEMES = [["light", "Light"], ["dark", "Dark"], ["system", "Same as my device"]];
const ACCENTS = [["teal", "#0e6b62"], ["blue", "#2457a6"], ["copper", "#b45a2c"], ["plum", "#7a3d74"]];
const SIZES = [["small", "Small"], ["normal", "Normal"], ["large", "Large"]];

export default function Settings() {
  const { state, patch, notify, restore, resetAll } = useStore();
  const fileRef = useRef(null);

  function downloadBackup() {
    const blob = new Blob([JSON.stringify({ app: "smart-resume-analyzer", savedAt: new Date().toISOString(), data: state }, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `smart-resume-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify("Backup downloaded.");
  }

  async function loadBackup(file) {
    if (!file) return;
    try {
      const json = JSON.parse(await file.text());
      const data = json.data || json;
      if (!data.candidate || !data.sections) throw new Error();
      if (!window.confirm("Load this backup? It will replace everything in the app now.")) return;
      restore(data);
      notify("Backup loaded.");
    } catch {
      notify("That file is not a Smart Resume backup.");
    }
  }

  function deleteEverything() {
    if (!window.confirm("Delete all your data? Your resume, sections, cover letter, questions and settings will be removed. This cannot be undone.")) return;
    resetAll();
    notify("Everything deleted. The app is back to the sample resume.");
  }

  return (
    <div className="settings">
      <section className="panel form">
        <p className="kicker">About you</p>
        <h2>The job you are aiming for</h2>
        <div className="two">
          <label>
            <span>Target role</span>
            <input
              value={state.activeJob.role}
              placeholder="Frontend Engineer"
              onChange={(e) => patch({ activeJob: { ...state.activeJob, role: e.target.value } })}
            />
          </label>
          <label>
            <span>Company</span>
            <input
              value={state.activeJob.company}
              placeholder="Razorpay"
              onChange={(e) => patch({ activeJob: { ...state.activeJob, company: e.target.value } })}
            />
          </label>
        </div>
        <p className="quiet small">Shown at the top of every page and used by Tailor and Interview prep.</p>
        <div>
          <span className="label">Experience level</span>
          <div className="choice-list">
            {LEVELS.map(([value, note]) => (
              <label key={value} className={state.level === value ? "on" : ""}>
                <input type="radio" name="level" checked={state.level === value} onChange={() => patch({ level: value })} />
                <strong>{value}</strong>
                <span>{note}</span>
              </label>
            ))}
          </div>
        </div>
      </section>

      <section className="panel form">
        <p className="kicker">Appearance</p>
        <h2>How the app looks</h2>
        <div>
          <span className="label">Theme</span>
          <div className="seg">
            {THEMES.map(([value, label]) => (
              <button key={value} type="button" className={state.theme === value ? "on" : ""} onClick={() => patch({ theme: value })}>
                {label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <span className="label">Accent colour</span>
          <div className="swatches">
            {ACCENTS.map(([value, color]) => (
              <button
                key={value}
                type="button"
                aria-label={value}
                title={value}
                className={state.accent === value ? "on" : ""}
                style={{ background: color }}
                onClick={() => patch({ accent: value })}
              />
            ))}
          </div>
        </div>
        <div>
          <span className="label">Text size</span>
          <div className="seg">
            {SIZES.map(([value, label]) => (
              <button key={value} type="button" className={state.textSize === value ? "on" : ""} onClick={() => patch({ textSize: value })}>
                {label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="panel form">
        <p className="kicker">FR-12 · Language</p>
        <h2>Language for AI answers</h2>
        <label>
          <span>Preferred language</span>
          <select value={state.language} onChange={(e) => patch({ language: e.target.value })}>
            {languages.map((lang) => (
              <option key={lang}>{lang}</option>
            ))}
          </select>
        </label>
        <p className="quiet small">
          Questions and answers written by the AI use this language. The rest of the app stays in English.
        </p>
      </section>

      <section className="panel form">
        <p className="kicker">Your data</p>
        <h2>Backup and reset</h2>
        <p className="quiet small">
          Everything is saved automatically in this browser. Download a backup to keep it safe or move it to
          another computer.
        </p>
        <div className="row-actions start wrap">
          <button className="btn solid" type="button" onClick={downloadBackup}>Download backup</button>
          <button className="btn ghost" type="button" onClick={() => fileRef.current?.click()}>Load backup</button>
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            hidden
            onChange={(e) => {
              loadBackup(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </div>
        <div className="danger">
          <div>
            <strong>Delete everything</strong>
            <p className="quiet small">Removes your resume, cover letter, questions and settings from this browser.</p>
          </div>
          <button className="btn danger-btn" type="button" onClick={deleteEverything}>Delete</button>
        </div>
      </section>
    </div>
  );
}
