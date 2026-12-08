import { Link } from "react-router-dom";
import { useStore } from "../state";

export default function Dashboard() {
  const { state } = useStore();
  const ready = state.resumes.filter((r) => r.status === "Ready").length;

  return (
    <div className="stack">
      <section className="stat-row">
        <article>
          <p>Master resume</p>
          <strong>Ready</strong>
          <span>{state.candidate.name}</span>
        </article>
        <article>
          <p>Tailored versions</p>
          <strong>{state.resumes.length}</strong>
          <span>{ready} ready to export</span>
        </article>
        <article>
          <p>Active score</p>
          <strong>86</strong>
          <span>Frontend Engineer · Razorpay</span>
        </article>
        <article>
          <p>Queue</p>
          <strong>{state.queue.filter((q) => q.status !== "Done").length}</strong>
          <span>still running or waiting</span>
        </article>
      </section>

      <section className="split">
        <article className="panel master-panel">
          <div className="panel-head">
            <div>
              <p className="kicker">Only source of facts</p>
              <h2>Master resume</h2>
            </div>
            <Link to="/master" className="btn ghost">Open</Link>
          </div>
          <p className="quiet">
            Imported from a DOCX. Tailoring, the cover letter, and interview notes all read this record.
            They cannot add employers, tools, or numbers that are not already here.
          </p>
          <dl className="meta-list">
            <div><dt>Candidate</dt><dd>{state.candidate.name}</dd></div>
            <div><dt>Sections</dt><dd>{state.sections.length}</dd></div>
            <div><dt>Template</dt><dd className="cap">{state.template}</dd></div>
            <div><dt>Page</dt><dd>{state.pageSize}</dd></div>
          </dl>
          <div className="row-actions">
            <Link to="/builder" className="btn solid">Edit in builder</Link>
            <Link to="/tailor" className="btn ghost">Tailor a role</Link>
          </div>
        </article>

        <article className="panel">
          <div className="panel-head">
            <div>
              <p className="kicker">Job-specific</p>
              <h2>Tailored resumes</h2>
            </div>
            <Link to="/queue" className="btn ghost">Queue</Link>
          </div>
          <ul className="resume-list">
            {state.resumes.map((job) => (
              <li key={job.id}>
                <div>
                  <strong>{job.role}</strong>
                  <span>{job.company} · {job.updated}</span>
                </div>
                <em className={job.score >= 80 ? "good" : "mid"}>{job.score}</em>
                <small>{job.status}</small>
              </li>
            ))}
          </ul>
        </article>
      </section>

      <section className="shortcut-row">
        {[
          ["/ats", "ATS score", "See the five parts of the 86."],
          ["/parse", "Parse check", "Confirm the PDF can be read back."],
          ["/cover", "Cover letter", "Edit the letter beside the preview."],
          ["/interview", "Interview prep", "Questions tied to this resume."],
        ].map(([to, title, text]) => (
          <Link key={to} to={to} className="shortcut">
            <h3>{title}</h3>
            <p>{text}</p>
          </Link>
        ))}
      </section>
    </div>
  );
}
