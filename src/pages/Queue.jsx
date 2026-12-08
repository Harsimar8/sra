import { useStore } from "../state";

const order = ["Queued", "Tailoring", "Done"];

export default function Queue() {
  const { state, setQueueStatus, notify } = useStore();

  return (
    <div className="stack">
      <section className="panel intro-row">
        <div>
          <p className="kicker">FR-09 · Background queue</p>
          <h2>Several descriptions, one after another</h2>
          <p className="quiet">
            Role, company, and job id are kept with the job. A restart leaves this list in place.
          </p>
        </div>
      </section>
      <div className="board">
        {order.map((status) => (
          <section key={status}>
            <header>
              <h2>{status}</h2>
              <span>{state.queue.filter((job) => job.status === status).length}</span>
            </header>
            {state.queue
              .filter((job) => job.status === status)
              .map((job) => (
                <article key={job.id}>
                  <strong>{job.role}</strong>
                  <p>{job.company}</p>
                  <small>{job.ref}</small>
                  <div className="row-actions">
                    {status !== "Tailoring" && (
                      <button type="button" onClick={() => setQueueStatus(job.id, "Tailoring")}>
                        Tailor
                      </button>
                    )}
                    {status !== "Done" && (
                      <button
                        type="button"
                        onClick={() => {
                          setQueueStatus(job.id, "Done");
                          notify(`${job.company} marked done.`);
                        }}
                      >
                        Done
                      </button>
                    )}
                  </div>
                </article>
              ))}
          </section>
        ))}
      </div>
    </div>
  );
}
