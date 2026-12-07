import { useEffect, useState } from "react";
import Dashboard from "./features/dashboard/Dashboard";
import PeriodicTableExplorer from "./features/periodic-table/PeriodicTableExplorer";
import SubstanceExplorer from "./features/substances/SubstanceExplorer";

type SectionId = "overview" | "periodic-table" | "substances";
type Theme = "light" | "dark";
const THEME_STORAGE_KEY = "chemlab-theme";

const navigation: { id: SectionId; label: string; icon: string }[] = [
  { id: "overview", label: "Overview", icon: "⌂" },
  { id: "periodic-table", label: "Periodic table", icon: "◉" },
  { id: "substances", label: "Substances", icon: "◌" },
];

export default function App() {
  const [activeSection, setActiveSection] = useState<SectionId>("overview");
  const [theme, setTheme] = useState<Theme>(() =>
    window.localStorage.getItem(THEME_STORAGE_KEY) === "dark" ? "dark" : "light");

  const pageTitle = navigation.find(({ id }) => id === activeSection)?.label ?? "Overview";

  useEffect(() => {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  return (
    <div className="chem-app" data-theme={theme}>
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
          <div className="header-actions">
            <span className="header-note"><span className="header-status" /> Educational reference</span>
            <button
              className="theme-toggle"
              type="button"
              aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
              aria-pressed={theme === "dark"}
              onClick={() => setTheme((current) => current === "dark" ? "light" : "dark")}
            >
              <span aria-hidden="true">{theme === "dark" ? "☀" : "☾"}</span>
              <span>Dark mode</span>
            </button>
          </div>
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
