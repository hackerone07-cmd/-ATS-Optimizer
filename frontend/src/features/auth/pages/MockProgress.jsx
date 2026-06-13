import { useState, useEffect } from "react";
import { Link } from "react-router";
import { getProgress } from "../services/mockInterview.api";
import WorkspaceShell from "../../../components/layout/WorkspaceShell.jsx";
import { useAuth } from "../hooks/useAuth";
import "../style/MockProgress.scss";

const RingStat = ({ value, label, color, size = 80 }) => {
  const radius = (size - 12) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;

  return (
    <div className="mock-progress__stat">
      <div className="mock-progress__ring-wrap" style={{ width: size, height: size }}>
        <svg className="mock-progress__ring-svg" viewBox={`0 0 ${size} ${size}`}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="6"
            className="mock-progress__ring-track"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="mock-progress__ring-fill"
          />
        </svg>
        <div className="mock-progress__ring-value">
          <span>{value}</span>
        </div>
      </div>
      <span className="mock-progress__stat-label">{label}</span>
    </div>
  );
};

export default function MockProgress() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getProgress()
      .then((res) => setData(res.data))
      .catch((err) => setError(err?.message || "Failed to load progress"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="mock-progress">
        <div className="mock-progress__loading">
          <div className="mock-progress__spinner" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mock-progress">
        <div className="mock-progress__error">
          <p>{error}</p>
        </div>
      </div>
    );
  }

  const sessions = data?.sessions || [];
  const totalSessions = data?.totalSessions || 0;
  const avgScore = data?.avgScore || 0;
  const highestScore = data?.highestScore || 0;

  const scoreClass = (score) => {
    if (score >= 7) return "mock-progress__session-score mock-progress__session-score--good";
    if (score >= 4) return "mock-progress__session-score mock-progress__session-score--ok";
    return "mock-progress__session-score mock-progress__session-score--low";
  };

  const rail = (
    <div className="mock-progress__rail-stack">
      <article className="mock-progress__rail-card">
        <span className="mock-progress__rail-label">Quick view</span>
        <div className="mock-progress__rail-stats">
          <div>
            <strong>{totalSessions}</strong>
            <span>Interviews done</span>
          </div>
          <div>
            <strong>{avgScore}</strong>
            <span>Average score</span>
          </div>
          <div>
            <strong>{highestScore}</strong>
            <span>Best score</span>
          </div>
        </div>
      </article>

      {data?.mockUsage !== undefined && (
        <article className="mock-progress__rail-card">
          <span className="mock-progress__rail-label">Free usage</span>
          <p className="mock-progress__rail-copy">
            {data.mockUsage} / 3 free mock interviews used this month.
          </p>
          {data.mockUsage >= 3 && (
            <Link to="/pricing" className="mock-progress__upgrade">
              Upgrade
            </Link>
          )}
        </article>
      )}
    </div>
  );

  if (loading) {
    return (
      <WorkspaceShell
        userName={user?.username || "Member"}
        eyebrow="Progress"
        title="Tracking your interview sessions."
        description="We’re loading your mock interview history, scores, and the trends that matter most."
        sidebar={rail}
      >
        <div className="mock-progress__state">
          <div className="mock-progress__spinner" />
          <p>Loading your progress...</p>
        </div>
      </WorkspaceShell>
    );
  }

  if (error) {
    return (
      <WorkspaceShell
        userName={user?.username || "Member"}
        eyebrow="Progress"
        title="Couldn’t load progress."
        description="The session history did not load correctly. You can try again from the mock interview area."
        sidebar={rail}
      >
        <div className="mock-progress__state mock-progress__state--error">
          <p>{error}</p>
        </div>
      </WorkspaceShell>
    );
  }

  return (
    <WorkspaceShell
      userName={user?.username || "Member"}
      eyebrow="Progress"
      title="Track your interview performance over time."
      description="Compare sessions, see the average score trend, and return to the next highest-leverage practice loop."
      actions={<Link to="/mock-start" className="mock-progress__start-btn">Start an interview</Link>}
      sidebar={rail}
    >
      <main className="mock-progress__main">
        <div className="mock-progress__stats">
          <RingStat value={totalSessions} label="Interviews Done" color="#8b5cf6" />
          <RingStat value={avgScore} label="Average Score" color="#22c55e" />
          <RingStat value={highestScore} label="Best Score" color="#f59e0b" />
        </div>

        {sessions.length > 0 ? (
          <div className="mock-progress__list">
            <h2>Recent sessions</h2>
            {sessions.map((session, idx) => (
              <div key={session._id || idx} className="mock-progress__session">
                <div className="mock-progress__session-header">
                  <div className="mock-progress__session-info">
                    <span className={`mock-progress__session-mode${session.mode === "resume" ? " mock-progress__session-mode--resume" : ""}`}>
                      {session.mode === "resume" ? "Resume" : "Practice"}
                    </span>
                    <span className="mock-progress__session-company">
                      {session.company}
                    </span>
                    {session.role && (
                      <span className="mock-progress__session-role">
                        {session.role}
                      </span>
                    )}
                  </div>
                  <span className={scoreClass(session.avgScore)}>
                    {session.avgScore}/10
                  </span>
                </div>

                {session.strengths?.length > 0 && (
                  <div className="mock-progress__session-summary">
                    <div className="mock-progress__session-details">
                      <div className="mock-progress__session-section">
                        <span className="mock-progress__session-section-label">
                          Strengths
                        </span>
                        <ul>
                          {session.strengths.map((s, i) => (
                            <li key={i}>{s}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}

                {session.improvements?.length > 0 && (
                  <div className="mock-progress__session-summary">
                    <div className="mock-progress__session-details">
                      <div className="mock-progress__session-section">
                        <span className="mock-progress__session-section-label">
                          Improvements
                        </span>
                        <ul>
                          {session.improvements.map((s, i) => (
                            <li key={i}>{s}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}

                <div className="mock-progress__session-meta">
                  <span>
                    {new Date(session.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mock-progress__empty">
            <h3>No sessions yet</h3>
            <p>Complete your first mock interview to see your progress here.</p>
            <Link to="/mock-start" className="mock-progress__start-btn">
              Start an interview
            </Link>
          </div>
        )}
      </main>
    </WorkspaceShell>
  );
}
