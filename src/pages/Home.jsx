import { Link } from "react-router-dom";

const steps = [
  ["01", "Keep one master", "Upload a PDF or DOCX. Every later version is written only from that record."],
  ["02", "Tailor the role", "Paste a job description, or queue several. The rewrite prioritises what you already did."],
  ["03", "Check, then export", "Read the ATS score, the parse report, the cover letter, and a text-based PDF."],
];

const features = [
  ["ATS score", "Keyword match, skills, title, sections, and dates — explained, out of 100."],
  ["Parse check", "The PDF is read back the way an applicant tracking system would."],
  ["Cover letter", "A short letter from the same facts, with a live preview."],
  ["Interview prep", "Questions and talking points drawn from the tailored resume."],
  ["Queue", "Several job descriptions, processed in order and kept after a restart."],
  ["Privacy", "A local model option so the resume can stay on this machine."],
];

export default function Home() {
  return (
    <div className="landing">
      <header className="land-bar">
        <div className="brand">
          <span className="mark" />
          <span>
            <strong>Smart Resume</strong>
            <em>Analyzer</em>
          </span>
        </div>
        <nav>
          <a href="#flow">Flow</a>
          <a href="#features">Features</a>
          <Link to="/dashboard" className="btn solid">
            Open workspace
          </Link>
        </nav>
      </header>

      <section className="hero">
        <div>
          <p className="kicker">Copyright project · Semester VII · CSE</p>
          <h1>A resume that stays yours, written for the job in front of you.</h1>
          <p className="lede">
            Smart Resume Analyzer keeps a single master resume and prepares job-specific versions,
            an ATS score, a parse check, a cover letter, and interview notes — without adding
            experience you do not have.
          </p>
          <div className="hero-actions">
            <Link to="/dashboard" className="btn solid">
              Enter the workspace
            </Link>
            <Link to="/tailor" className="btn ghost">
              Paste a job description
            </Link>
          </div>
          <ul className="hero-points">
            <li>PDF and DOCX import</li>
            <li>A4 and US Letter</li>
            <li>Local or cloud model</li>
          </ul>
        </div>
        <aside className="hero-card">
          <div className="score-orb">
            <strong>86</strong>
            <span>ATS</span>
          </div>
          <p className="hero-card-title">Frontend Engineer · Razorpay</p>
          <ul>
            <li><span>Matched</span><b>React, TypeScript, REST</b></li>
            <li><span>Missing</span><b>testing, accessibility</b></li>
            <li><span>Parse</span><b>Readable, one warning</b></li>
            <li><span>Letter</span><b>Ready to edit</b></li>
          </ul>
          <p className="fine">Demo workspace for Ananya Sharma. Nothing here is sent to a server.</p>
        </aside>
      </section>

      <section id="flow" className="band">
        {steps.map(([n, t, d]) => (
          <article key={n}>
            <span>{n}</span>
            <h2>{t}</h2>
            <p>{d}</p>
          </article>
        ))}
      </section>

      <section id="features" className="feature-grid">
        <div className="feature-intro">
          <p className="kicker">What the workspace holds</p>
          <h2>Every page a candidate needs between the job post and the PDF.</h2>
        </div>
        {features.map(([t, d]) => (
          <article key={t}>
            <h3>{t}</h3>
            <p>{d}</p>
          </article>
        ))}
      </section>

      <footer className="land-foot">
        <p>Department of Computer Science and Engineering</p>
        <p>Chitkara University Institute of Engineering and Technology, Punjab</p>
      </footer>
    </div>
  );
}
