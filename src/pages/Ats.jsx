import { atsParts, masterKeywords, matchedKeywords, missingKeywords } from "../data";

const total = atsParts.reduce((sum, part) => sum + part.score, 0);

export default function Ats() {
  return (
    <div className="stack">
      <section className="score-layout">
        <article className="panel score-hero">
          <p className="kicker">FR-05 · Rule-based</p>
          <div className="score-orb lg">
            <strong>{total}</strong>
            <span>/ 100</span>
          </div>
          <h2>Frontend Engineer at Razorpay</h2>
          <p className="quiet">
            This number is the sum of five checks. It does not come from a language model, so the
            same resume and the same job description produce the same score.
          </p>
        </article>
        <article className="panel">
          <h2>Breakdown</h2>
          <ul className="bars">
            {atsParts.map((part) => (
              <li key={part.label}>
                <div className="bar-label">
                  <strong>{part.label}</strong>
                  <span>{part.score}/{part.max}</span>
                </div>
                <div className="track">
                  <i style={{ width: `${(part.score / part.max) * 100}%` }} />
                </div>
                <p>{part.note}</p>
              </li>
            ))}
          </ul>
        </article>
      </section>

      <section className="three">
        <article className="panel">
          <h2>Matched</h2>
          <div className="chips">
            {matchedKeywords.map((word) => (
              <span key={word} className="chip good">{word}</span>
            ))}
          </div>
        </article>
        <article className="panel">
          <h2>Missing from this version</h2>
          <div className="chips">
            {missingKeywords.map((word) => (
              <span key={word} className="chip warn">{word}</span>
            ))}
          </div>
          <p className="quiet">Add these only if the master resume already supports them.</p>
        </article>
        <article className="panel">
          <h2>Already on the master</h2>
          <div className="chips">
            {masterKeywords.map((word) => (
              <span key={word} className="chip">{word}</span>
            ))}
          </div>
        </article>
      </section>
    </div>
  );
}
