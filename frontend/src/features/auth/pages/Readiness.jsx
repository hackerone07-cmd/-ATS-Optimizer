import { useState, useEffect } from "react";
import { Link, Navigate } from "react-router";
import { useAuth } from "../hooks/useAuth";
import { getAllReadiness, getPersonalizeStatus } from "../services/personalization.api";
import PageLoader from "../../../components/PageLoader";
import ThemeToggle from "../../../components/ThemeToggle.jsx";
import "../style/Readiness.scss";

const COMPANY_LABELS = {
  "tcs-nqt": { name: "TCS NQT", icon: "🏢" },
  "infosys-infytq": { name: "Infosys InfyTQ", icon: "📊" },
  "wipro-wilp": { name: "Wipro WILP", icon: "💻" },
  amazon: { name: "Amazon SDE", icon: "📦" },
  flipkart: { name: "Flipkart SDE", icon: "🛒" },
};

export default function Readiness() {
  const { user, isInitializing } = useAuth();
  const [readiness, setReadiness] = useState([]);
  const [loading, setLoading] = useState(true);
  const [noAssessment, setNoAssessment] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const status = await getPersonalizeStatus();
        if (!status.data.hasAssessment) {
          setNoAssessment(true);
          setLoading(false);
          return;
        }
        const data = await getAllReadiness();
        setReadiness(data.data);
      } catch (err) {
        setError(err?.message || "Failed to load readiness");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (isInitializing || loading) {
    return (
      <PageLoader
        eyebrow="Readiness"
        title="Loading readiness scores"
        description="We’re checking your assessment and pulling the latest company readiness data."
      />
    );
  }
  if (!user) return <Navigate to="/login" replace />;

  if (noAssessment) {
    return (
      <div className="readiness">
        <main className="readiness__empty">
          <h2>Take the skill assessment first</h2>
          <p>
            Complete the 10-question assessment to see your readiness scores for top companies.
          </p>
          <Link to="/skill-assessment" className="readiness__btn readiness__btn--primary">
            Start assessment
          </Link>
        </main>
      </div>
    );
  }

  const getScoreColor = (score) => {
    if (score >= 80) return "readiness__score-num readiness__score-num--success";
    if (score >= 60) return "readiness__score-num readiness__score-num--warning";
    return "readiness__score-num readiness__score-num--error";
  };

  const getSeverityClass = (severity) => {
    if (severity === "high") return "readiness__gap-dot readiness__gap-dot--high";
    if (severity === "medium") return "readiness__gap-dot readiness__gap-dot--medium";
    return "readiness__gap-dot readiness__gap-dot--low";
  };

  return (
    <div className="readiness">
      <header className="readiness__topbar">
        <Link to="/workspace" className="readiness__back">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 12H5M12 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Dashboard
        </Link>
        <ThemeToggle />
      </header>

      <main id="readiness-content" className="readiness__main">
        <div className="readiness__header">
          <span className="readiness__eyebrow">
            Company readiness
          </span>
          <h1>How ready are you?</h1>
          <p>
            Your skill assessment mapped against top placement companies. Higher score = better prepared.
          </p>
        </div>

        {error && (
          <div className="readiness__error" role="alert">
            {error}
          </div>
        )}

        <div className="readiness__grid">
          {readiness.map((r) => {
            const label = COMPANY_LABELS[r.company] || { name: r.company, icon: "🎯" };
            return (
              <div key={r.company} className="readiness__card">
                <div className="readiness__card-header">
                  <span className="readiness__card-icon" aria-hidden="true">{label.icon}</span>
                  <h2>{label.name}</h2>
                </div>

                <div className="readiness__score">
                  <span className={getScoreColor(r.score)}>
                    {r.score}
                  </span>
                  <span className="readiness__score-pct">%</span>
                </div>

                <div className="readiness__bar">
                  <div
                    className="readiness__bar-fill"
                    style={{ width: `${r.score}%` }}
                  />
                </div>

                {r.gaps?.length > 0 && (
                  <div>
                    <span className="readiness__gaps-label">
                      Gaps to close
                    </span>
                    <ul>
                      {r.gaps.map((g, i) => (
                        <li key={i} className="readiness__gap-item">
                          <span className={getSeverityClass(g.severity)} />
                          {g.skill}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="readiness__cta">
          <Link to="/mock-start" className="readiness__btn readiness__btn--primary">
            Practice with mock interviews
          </Link>
        </div>
      </main>
    </div>
  );
}
