import { BarChart3, FileSearch, FlaskConical, LayoutDashboard } from "lucide-react";
import { useMemo, useState } from "react";
import { ApplicationReview } from "./components/ApplicationReview";
import { Dashboard } from "./components/Dashboard";
import { RepositoryLink } from "./components/RepositoryLink";
import { StrategyLab } from "./components/StrategyLab";
import { DEFAULT_STRATEGY, SYNTHETIC_DATA_NOTICE } from "./domain/constants";
import { generateApplicants } from "./domain/applicantGenerator";
import { compareSimulation, simulatePortfolio } from "./domain/simulator";
import type { StrategyConfig } from "./domain/types";

type ViewKey = "dashboard" | "strategy" | "review";

const navItems: Array<{
  key: ViewKey;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { key: "dashboard", label: "组合看板", icon: LayoutDashboard },
  { key: "strategy", label: "策略实验室", icon: FlaskConical },
  { key: "review", label: "申请人复核", icon: FileSearch },
];

function App() {
  const [activeView, setActiveView] = useState<ViewKey>("dashboard");
  const [strategy, setStrategy] = useState<StrategyConfig>(DEFAULT_STRATEGY);
  const [selectedApplicantId, setSelectedApplicantId] = useState("APP-00001");

  const applicantPool = useMemo(() => generateApplicants(1000, 20260618), []);
  const baselineSimulation = useMemo(
    () => simulatePortfolio(applicantPool, DEFAULT_STRATEGY),
    [applicantPool],
  );
  const simulation = useMemo(() => simulatePortfolio(applicantPool, strategy), [applicantPool, strategy]);
  const comparison = useMemo(
    () => compareSimulation(simulation, baselineSimulation),
    [simulation, baselineSimulation],
  );
  const selectedApplicant =
    simulation.applicants.find((applicant) => applicant.applicantId === selectedApplicantId) ??
    simulation.applicants[0];

  const handleStrategyChange = (next: Partial<StrategyConfig>) => {
    setStrategy((current) => ({ ...current, ...next }));
  };

  const handleStrategyReplace = (next: StrategyConfig) => {
    setStrategy({ ...next });
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand__mark">
            <img src="/retail-risk-lab-icon.svg" alt="" />
          </span>
          <div>
            <strong>零售信贷风控策略沙盘</strong>
            <span>仅使用模拟数据</span>
          </div>
        </div>
        <nav className="side-nav" aria-label="Primary navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                className={activeView === item.key ? "side-nav__item is-active" : "side-nav__item"}
                type="button"
                key={item.key}
                onClick={() => setActiveView(item.key)}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="sidebar__footer">
          <span>样本池</span>
          <strong>{simulation.metrics.totalApplicants.toLocaleString()} 个申请人</strong>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <h1>{navItems.find((item) => item.key === activeView)?.label}</h1>
            <p>{SYNTHETIC_DATA_NOTICE}</p>
          </div>
          <div className="topbar__actions">
            <RepositoryLink />
            <div className="topbar__status">
              <BarChart3 size={18} />
              <span>基准：平衡策略</span>
            </div>
          </div>
        </header>

        {activeView === "dashboard" ? (
          <Dashboard
            simulation={simulation}
            comparison={comparison}
            strategy={strategy}
            onStrategyChange={handleStrategyChange}
          />
        ) : null}
        {activeView === "strategy" ? (
          <StrategyLab
            applicants={applicantPool}
            simulation={simulation}
            comparison={comparison}
            strategy={strategy}
            onStrategyChange={handleStrategyChange}
            onStrategyReplace={handleStrategyReplace}
            onReset={() => setStrategy(DEFAULT_STRATEGY)}
          />
        ) : null}
        {activeView === "review" ? (
          <ApplicationReview
            simulation={simulation}
            selectedApplicant={selectedApplicant}
            onSelectApplicant={setSelectedApplicantId}
          />
        ) : null}
      </main>
    </div>
  );
}

export default App;
