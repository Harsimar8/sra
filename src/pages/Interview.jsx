import { useMemo, useState } from "react";
import { useStore } from "../state";
import { providers } from "../data";
import { ACCEPT, extractText, isSupported } from "../lib/extract";
import {
  CATEGORIES,
  aiQuestions,
  aiReady,
  analyzeResume,
  exportQuestions,
  localQuestions,
} from "../lib/questions";
// The builder's sections as plain resume text, used when nothing was uploaded.
function sectionsText(candidate, sections) {
  const head = [candidate.name, candidate.headline, candidate.email, candidate.phone, candidate.location]
    .filter(Boolean)
    .join("\n");
  return [head, ...sections.map((s) => `${s.title}\n${s.body}`)].join("\n\n");
}

export default function Interview() {
  const { state, patch, notify } = useStore();
  const [source, setSource] = useState(state.resumeText ? "master" : "builder");
  const [upload, setUpload] = useState({ name: "", text: "" });
  const [pasted, setPasted] = useState("");
  const [count, setCount] = useState(10);
  const [cats, setCats] = useState(CATEGORIES);
  const [busy, setBusy] = useState(false);
  const [reading, setReading] = useState(false);
  const [open, setOpen] = useState(() => new Set([0]));
  const [history, setHistory] = useState(() => state.interviewSet?.questions.map((i) => i.q) || []);

  const job = state.activeJob;
  const useAi = state.useAi;
  const provider = providers.find((p) => p.id === state.provider) || providers[0];
  const aiOn = useAi && aiReady(state);
  const set = state.interviewSet;

  const sources = {
    master: { label: state.resumeFile ? `Master resume · ${state.resumeFile}` : "Master resume (none uploaded)", text: state.resumeText },
    builder: { label: "Builder sections", text: sectionsText(state.candidate, state.sections) },
    upload: { label: upload.name ? `Uploaded · ${upload.name}` : "Upload another resume", text: upload.text },
    paste: { label: "Paste resume text", text: pasted },
  };
  const text = sources[source].text || "";
  const profile = useMemo(() => (text.trim().length > 30 ? analyzeResume(text) : null), [text]);

  async function takeFile(file) {
    if (!file) return;
    if (!isSupported(file)) return notify("Use a PDF, DOCX, or TXT resume.");
    setReading(true);
    try {
      const t = await extractText(file);
      setUpload({ name: file.name, text: t });
      setSource("upload");
      setHistory([]);
      notify(`Read ${t.split(/\s+/).length} words from ${file.name}.`);
    } catch (err) {
      notify(err.message);
    } finally {
      setReading(false);
    }
  }

  async function generate() {
    if (!profile) return notify("Add a resume first — upload, paste, or use the builder.");
    if (!cats.length) return notify("Pick at least one question type.");
    setBusy(true);
    const opts = { count, exclude: history, categories: cats, language: state.language, level: state.level };
    let questions;
    let engine = "Built-in generator";
    let note = "";
    try {
      if (useAi && !aiReady(state)) {
        note = ` No ${provider.name} key set, (add VITE_GEMINI_API_KEY to .env), so the built-in generator was used.`;
      } else if (useAi) {
        try {
          questions = await aiQuestions(text, job, state, opts);
          engine = `AI-generated · ${provider.name}`;
        } catch (err) {
          console.error(err);
          const why = String(err.message || err).replace(/\s+/g, " ").slice(0, 160);
          engine = `Built-in generator (${provider.name} failed)`;
          note = ` ${provider.name} failed: ${why}`;
        }
      }
      if (!questions?.length) questions = localQuestions(text, job, opts).questions;
      patch({
        interviewSet: {
          questions,
          source: sources[source].label,
          job: { role: job.role, company: job.company },
          engine,
          createdAt: new Date().toISOString(),
        },
      });
      setHistory((h) => [...h, ...questions.map((q) => q.q)]);
      setOpen(new Set([0]));
      notify(`${questions.length} new questions ready.${note}`);
    } finally {
      setBusy(false);
    }
  }

  function save(format) {
    if (!set?.questions.length) return notify("Generate questions first.");
    exportQuestions(format, { ...set, candidate: state.candidate.name });
    notify(`Saved as .${format}`);
  }

  function toggle(i) {
    setOpen((prev) => {
      const next = new Set(prev);
      next.has(i) ? next.delete(i) : next.add(i);
      return next;
    });
  }

  return (
    <div className="stack">
      <section className="panel intro-row">
        <div>
          <p className="kicker">FR-08 · From your resume</p>
          <h2>Practice with your own examples</h2>
          <p className="quiet">
            Questions for {job.role} at {job.company}, built from the resume you choose below. Each
            refresh gives a new set without repeating earlier questions.
          </p>
        </div>
      </section>

      <div className="split">
        <section className="panel form">
          <p className="kicker">1 · Resume</p>
          <div className="seg">
            {Object.entries(sources).map(([id, s]) => (
              <button key={id} type="button" className={source === id ? "on" : ""}
                onClick={() => { setSource(id); setHistory([]); }}>
                {s.label}
              </button>
            ))}
          </div>

          {source === "master" && !state.resumeText && (
            <p className="quiet">No master resume uploaded yet. Upload one on the Master page, or pick another option.</p>
          )}
          {source === "upload" && (
            <label className="drop small" onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => { e.preventDefault(); takeFile(e.dataTransfer.files?.[0]); }}>
              <input type="file" accept={ACCEPT} onChange={(e) => { takeFile(e.target.files?.[0]); e.target.value = ""; }} />
              <strong>{reading ? "Reading…" : "Drop a PDF, DOCX or TXT resume"}</strong>
              <span>or click to choose. Used only for these questions.</span>
              {upload.name && <em>{upload.name}</em>}
            </label>
          )}
          {source === "paste" && (
            <label>
              <span>Resume text</span>
              <textarea rows={9} value={pasted} placeholder="Paste the full resume here…"
                onChange={(e) => setPasted(e.target.value)} />
            </label>
          )}

          {profile && (
            <div className="found">
              <p><strong>Found in this resume</strong> · {profile.wordCount} words</p>
              <p className="quiet">
                {profile.projects.length} projects · {profile.roles.length} roles · {profile.skills.length} skills · {profile.achievements.length} achievement lines
              </p>
              <div className="chips">
                {profile.skills.slice(0, 14).map((s) => <span key={s} className="chip good">{s}</span>)}
                {profile.projects.slice(0, 4).map((p) => <span key={p.name} className="chip">{p.name}</span>)}
              </div>
            </div>
          )}
        </section>

        <section className="panel form">
          <p className="kicker">2 · Questions</p>
          <label>
            <span>How many</span>
            <select value={count} onChange={(e) => setCount(Number(e.target.value))}>
              {[5, 8, 10, 15, 20].map((n) => <option key={n} value={n}>{n} questions</option>)}
            </select>
          </label>
          <div>
            <span className="label">Types</span>
            <div className="chips">
              {CATEGORIES.map((c) => (
                <button key={c} type="button" className={`chip pick ${cats.includes(c) ? "good" : ""}`}
                  onClick={() => setCats((cur) => (cur.includes(c) ? cur.filter((x) => x !== c) : [...cur, c]))}>
                  {cats.includes(c) ? "✓ " : ""}{c}
                </button>
              ))}
            </div>
          </div>
          <label className="check">
            <input type="checkbox" checked={useAi} onChange={(e) => patch({ useAi: e.target.checked })} />
            <span>
              Write with AI ({aiOn ? `${provider.name}${state.model ? ` · ${state.model}` : ""}` : useAi ? `${provider.name}: no key yet` : "off"}).
              If AI is unavailable, the built-in generator still writes questions from this resume.
            </span>
          </label>
          <div className="row-actions start">
            <button className="btn solid" type="button" onClick={generate} disabled={busy || !profile}>
              {busy ? "Writing questions…" : set ? "↻ Refresh questions" : "Generate questions"}
            </button>
          </div>
        </section>
      </div>

      {set?.questions.length > 0 && (
        <section className="panel">
          <div className="panel-head wrap">
            <div>
              <p className="kicker">{set.questions.length} questions · {set.engine}</p>
              <p className="quiet">{set.source} · {set.job.role} at {set.job.company}</p>
            </div>
            <div className="row-actions">
              <button className="btn ghost" type="button"
                onClick={() => setOpen(open.size === set.questions.length ? new Set() : new Set(set.questions.map((_, i) => i)))}>
                {open.size === set.questions.length ? "Collapse all" : "Expand all"}
              </button>
              <button className="btn ghost" type="button" onClick={() => save("md")}>Save .md</button>
              <button className="btn ghost" type="button" onClick={() => save("txt")}>Save .txt</button>
              <button className="btn solid" type="button" onClick={() => save("doc")}>Save Word</button>
            </div>
          </div>
          <ol className="qa">
            {set.questions.map((item, index) => (
              <li key={`${index}-${item.q}`}>
                <button type="button" onClick={() => toggle(index)} aria-expanded={open.has(index)}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <strong>{item.q}</strong>
                  <small className="tag">{item.category}</small>
                </button>
                {open.has(index) && (
                  <div>
                    {item.a && <p>{item.a}</p>}
                    {item.point && <em>Talking point · {item.point}</em>}
                  </div>
                )}
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
