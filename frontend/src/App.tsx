import { useState } from "react";
import Dashboard from "./features/dashboard/Dashboard";
import PeriodicTableExplorer from "./features/periodic-table/PeriodicTableExplorer";
import SubstanceExplorer from "./features/substances/SubstanceExplorer";

type SectionId = "overview" | "periodic-table" | "substances";

const navigation: { id: SectionId; label: string; icon: string }[] = [
  { id: "overview", label: "Overview", icon: "⌂" },
  { id: "periodic-table", label: "Periodic table", icon: "◉" },
  { id: "substances", label: "Substances", icon: "◌" },
];

export default function App() {
  const [activeSection, setActiveSection] = useState<SectionId>("overview");

  const pageTitle = navigation.find(({ id }) => id === activeSection)?.label ?? "Overview";

  return (
    <div className="chem-app">
      <aside className="sidebar">
        <a className="sidebar-brand" href="#overview" onClick={() => setActiveSection("overview")}>
          <span className="sidebar-brand-mark" aria-hidden="true">⌬</span>
          <span><strong>ChemLab</strong><small>EXPLORER</small></span>
        </a>
        <span className="sidebar-label">WORKSPACE</span>
        <nav className="side-nav" aria-label="Main navigation">
          {navigation.map(({ id, label, icon }) => (
            <button
              className={`nav-item${activeSection === id ? " is-active" : ""}`}
              type="button"
              key={id}
              aria-current={activeSection === id ? "page" : undefined}
              onClick={() => setActiveSection(id)}
            >
              <span className="nav-icon" aria-hidden="true">{icon}</span>
              <span className="nav-label">{label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">
          <span className="sidebar-status" aria-hidden="true" />
          <span>Chemistry workspace</span>
        </div>
      </aside>

      <main className="main-panel">
        <header className="workspace-header">
          <div className="breadcrumb"><span>Workspace</span><span aria-hidden="true">/</span><strong>{pageTitle}</strong></div>
          <span className="header-note"><span className="header-status" /> Educational reference</span>
        </header>
        {activeSection === "overview" && (
          <Dashboard onNavigate={setActiveSection} elementCount={118} />
        )}
        {activeSection === "periodic-table" && <PeriodicTableExplorer />}
        {activeSection === "substances" && <SubstanceExplorer />}
      </main>
    </div>
  );
}
