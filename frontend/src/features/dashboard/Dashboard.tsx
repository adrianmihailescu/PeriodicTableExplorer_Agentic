interface DashboardProps {
  onNavigate: (section: "periodic-table" | "substances") => void;
  elementCount: number;
}

export default function Dashboard({ onNavigate, elementCount }: DashboardProps) {
  return (
    <section className="page-content dashboard-content" aria-labelledby="dashboard-title">
      <div className="dashboard-welcome">
        <div>
          <span className="section-kicker">YOUR WORKSPACE</span>
          <h1 id="dashboard-title">Explore chemistry, one idea at a time.</h1>
          <p>Start with the elements, search public compound records, and grow your chemistry knowledge.</p>
        </div>
        <div className="welcome-orbit" aria-hidden="true">
          <span>H</span><span>O</span><i />
        </div>
      </div>

      <div className="dashboard-stats" aria-label="Library summary">
        <article className="stat-card">
          <span className="stat-icon stat-icon-green">◉</span>
          <div><strong>{elementCount || "—"}</strong><span>Elements</span></div>
          <small>Live reference data</small>
        </article>
        <article className="stat-card">
          <span className="stat-icon stat-icon-blue">◌</span>
          <div><strong>PubChem</strong><span>Substances</span></div>
          <small>Public compound records</small>
        </article>
        <article className="stat-card">
          <span className="stat-icon stat-icon-violet">✳</span>
          <div><strong>In progress</strong><span>More lab tools</span></div>
          <small>Built in safe, focused steps</small>
        </article>
      </div>

      <div className="dashboard-section-heading">
        <div><span className="section-kicker">GET STARTED</span><h2>Explore the library</h2></div>
      </div>
      <div className="launch-grid">
        <button className="launch-card launch-card-primary" type="button" onClick={() => onNavigate("periodic-table")}>
          <span className="launch-icon">◉</span>
          <span className="launch-card-copy"><strong>Periodic table</strong><small>Explore element properties and research</small></span>
          <span className="launch-arrow" aria-hidden="true">→</span>
        </button>
        <button className="launch-card" type="button" onClick={() => onNavigate("substances")}>
          <span className="launch-icon">◌</span>
          <span className="launch-card-copy"><strong>Substances</strong><small>Search formulas and sourced compound records</small></span>
          <span className="launch-arrow" aria-hidden="true">→</span>
        </button>
      </div>
      <div className="dashboard-notice">
        <span className="notice-mark" aria-hidden="true">i</span>
        <p><strong>Educational reference</strong> · This explorer is not a substitute for professional training, risk assessment, or current safety data sheets.</p>
      </div>
    </section>
  );
}
