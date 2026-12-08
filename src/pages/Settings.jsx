import { useRef } from "react";
import { languages, templates } from "../data";
import { EXPORT_FORMATS, PAGE_SIZES } from "../lib/exportResume";
import { useStore } from "../state";

const LEVELS = [
  ["Student", "Still studying. Questions focus on projects, coursework and learning."],
  ["Fresher", "Final year or first job. A mix of projects, internships and basics."],
  ["Experienced", "1+ years of work. More on ownership, impact, design and leading others."],
];
const THEMES = [["light", "Light"], ["dark", "Dark"], ["system", "Same as my device"]];
const ACCENTS = [["teal", "#0e6b62"], ["blue", "#2457a6"], ["copper", "#b45a2c"], ["plum", "#7a3d74"]];
const SIZES = [["small", "Small"], ["normal", "Normal"], ["large", "Large"]];

const initials = (name = "") =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "?";

function Row({ label, value }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{value || <span className="quiet">Not set</span>}</dd>
    </div>
  );
}

export default function Settings() {
  const { state, patch, notify, restore, resetAll, signOut } = useStore();
  const fileRef = useRef(null);
  const user = state.user;
  const format = EXPORT_FORMATS.find((f) => f.id === state.exportFormat) || EXPORT_FORMATS[0];
  const template = templates.find((t) => t.id === state.template) || templates[0];

  function doSignOut() {
    if (!window.confirm("Sign out? Your resume and settings stay saved in this browser.")) return;
    signOut();
    notify("Signed out.");
  }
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
      <section className="panel form account">
        <p className="kicker">Account</p>
        {user ? (
          <>
            <div className="profile-head">
              {user.avatarUrl ? (
                <img className="avatar" src={user.avatarUrl} alt="" />
              ) : (
                <span className="avatar" aria-hidden="true">{initials(user.name)}</span>
              )}
              <div>
                <h2>{user.name || "Signed in"}</h2>
                <p className="quiet">{user.email}</p>
              </div>
            </div>

            <span className="label">Account</span>
            <dl className="meta-list">
              <Row label="Name" value={user.name} />
              <Row label="Email" value={user.email} />
              <Row label="Member since" value={user.createdAt ? new Date(user.createdAt).toLocaleDateString() : ""} />
            </dl>

            <span className="label">Resume profile</span>
            <dl className="meta-list">
              <Row label="Headline" value={user.headline || state.candidate.headline} />
              <Row label="Phone" value={user.phone || state.candidate.phone} />
              <Row label="Location" value={user.location || state.candidate.location} />
              <Row label="Links" value={user.links || state.candidate.links} />
            </dl>

            <span className="label">Your workspace</span>
            <dl className="meta-list">
              <Row label="Target job" value={`${state.activeJob.role} at ${state.activeJob.company}`} />
              <Row label="Experience level" value={state.level} />
              <Row label="Master resume" value={state.resumeFile || "None uploaded"} />
              <Row label="Resume sections" value={String(state.sections.length)} />
              <Row label="Tailored resumes" value={String(state.resumes.length)} />
              <Row label="Interview questions saved" value={String(state.interviewSet?.questions.length || 0)} />
              <Row label="Export" value={`${format.label} · ${state.pageSize} · ${template.name}`} />
            </dl>

            <div className="row-actions start wrap">
              <button className="btn solid" type="button" onClick={doSignOut}>Sign out</button>
            </div>
          </>
        ) : (
          <>
            <h2>You are not signed in</h2>
            <p className="quiet small">
              Sign in from the login page. After that, your full profile appears here with a Sign out button. Until then
              everything you do is saved in this browser only.
            </p>
          </>
        )}
      </section>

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
        <p className="kicker">Export</p>
        <h2>Default export</h2>
        <div>
          <span className="label">File type</span>
          <div className="choice-list">
            {EXPORT_FORMATS.map((f) => (
              <label key={f.id} className={state.exportFormat === f.id ? "on" : ""}>
                <input type="radio" name="export-format" checked={state.exportFormat === f.id} onChange={() => patch({ exportFormat: f.id })} />
                <strong>{f.label}</strong>
                <span>{f.note}</span>
              </label>
            ))}
          </div>
        </div>
        <div>
          <span className="label">Page size</span>
          <div className="choice-list">
            {PAGE_SIZES.map((p) => (
              <label key={p.id} className={state.pageSize === p.id ? "on" : ""}>
                <input type="radio" name="page-size" checked={state.pageSize === p.id} onChange={() => patch({ pageSize: p.id })} />
                <strong>{p.label}</strong>
                <span>{p.note}</span>
              </label>
            ))}
          </div>
        </div>
        <div>
          <span className="label">Resume template</span>
          <div className="choice-list">
            {templates.map((t) => (
              <label key={t.id} className={state.template === t.id ? "on" : ""}>
                <input type="radio" name="template" checked={state.template === t.id} onChange={() => patch({ template: t.id })} />
                <strong><i className="dot-swatch" style={{ background: t.accent }} />{t.name}</strong>
                <span>{t.blurb}</span>
              </label>
            ))}
          </div>
        </div>
        <p className="quiet small">
          Resume and cover letter exports will be <strong>{format.label}</strong> on <strong>{state.pageSize}</strong> in the{" "}
          <strong>{template.name}</strong> look. You can still change these on the Builder page.
        </p>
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
