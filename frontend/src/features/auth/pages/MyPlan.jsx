import { useState, useEffect } from "react";
import { Link, Navigate } from "react-router";
import { useAuth } from "../hooks/useAuth";
import {
  getPlan,
  updateDay,
  getPersonalizeStatus,
} from "../services/personalization.api";
import PageLoader from "../../../components/PageLoader";
import ThemeToggle from "../../../components/ThemeToggle.jsx";
import "../style/MyPlan.scss";

export default function MyPlan() {
  const { user, isInitializing } = useAuth();
  const [plan, setPlan] = useState(null);
  const [progress, setProgress] = useState(null);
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
        const data = await getPlan();
        setPlan(data.data.plan);
        setProgress(data.data.progress);
      } catch (err) {
        setError(err?.message || "Failed to load plan");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (isInitializing || loading) {
    return (
      <PageLoader
        eyebrow="Your plan"
        title="Loading your roadmap"
        description="We’re pulling in your 30-day plan and progress markers."
      />
    );
  }
  if (!user) return <Navigate to="/login" replace />;

  if (noAssessment) {
    return (
      <div className="my-plan">
        <main className="my-plan__empty">
          <h2>No plan yet</h2>
          <p>
            Take the 10-question skill assessment to get a personalized 30-day
            preparation plan.
          </p>
          <Link to="/skill-assessment" className="my-plan__btn my-plan__btn--primary">
            Start assessment
          </Link>
        </main>
      </div>
    );
  }

  const handleToggleDay = async (dayNum) => {
    try {
      const data = await updateDay({ planId: plan._id, day: dayNum });
      setPlan(data.data.plan);
      setProgress((prev) => ({
        ...prev,
        currentDay: data.data.currentDay,
        completedDays: data.data.plan.days.filter((d) => d.completed).length,
        completionRate: Math.round(
          (data.data.plan.days.filter((d) => d.completed).length /
            data.data.plan.totalDays) *
            100
        ),
      }));
    } catch (err) {
      setError(err?.message || "Failed to update day");
    }
  };

  const weeks = [];
  if (plan?.days) {
    for (let i = 0; i < plan.days.length; i += 7) {
      weeks.push(plan.days.slice(i, i + 7));
    }
  }

  return (
    <div className="my-plan">
      <header className="my-plan__topbar">
        <Link to="/workspace" className="my-plan__back">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path
              d="M19 12H5M12 19l-7-7 7-7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Dashboard
        </Link>
        <ThemeToggle />
      </header>

      <main className="my-plan__main">
        <div className="my-plan__header">
          <span className="my-plan__eyebrow">Your plan</span>
          <h1>30-day preparation plan</h1>
        </div>

        {progress && (
          <div className="my-plan__stats">
            <div className="my-plan__stat">
              <strong>{progress.completionRate}%</strong>
              <span>Complete</span>
            </div>
            <div className="my-plan__stat">
              <strong>
                {progress.completedDays}/{progress.totalDays}
              </strong>
              <span>Days done</span>
            </div>
            <div className="my-plan__stat">
              <strong>Day {progress.currentDay}</strong>
              <span>Current</span>
            </div>
          </div>
        )}

        {progress && (
          <div className="my-plan__bar">
            <div
              className="my-plan__bar-fill"
              style={{ width: `${progress.completionRate}%` }}
            />
          </div>
        )}

        {error && (
          <div className="my-plan__error" role="alert">
            {error}
          </div>
        )}

        <div className="my-plan__weeks">
          {weeks.map((week, wi) => (
            <div key={wi}>
              <div className="my-plan__week-title">Week {wi + 1}</div>
              <div className="my-plan__days">
                {week.map((day) => (
                  <div
                    key={day.day}
                    className={`my-plan__day${day.completed ? " my-plan__day--done" : ""}`}
                  >
                    <button
                      onClick={() => handleToggleDay(day.day)}
                      aria-label={
                        day.completed
                          ? `Mark day ${day.day} incomplete`
                          : `Mark day ${day.day} complete`
                      }
                      aria-pressed={day.completed}
                      className="my-plan__day-check"
                    >
                      {day.completed && (
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="3"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      )}
                    </button>
                    <div className="my-plan__day-content">
                      <div className="my-plan__day-header">
                        <span className="my-plan__day-num">Day {day.day}</span>
                        <span className="my-plan__day-focus">{day.focus}</span>
                      </div>
                      <ul className="my-plan__tasks">
                        {day.tasks.map((t, ti) => (
                          <li key={ti}>
                            <span>{t.task}</span>
                            {t.duration && (
                              <span className="my-plan__duration">
                                {t.duration}
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
