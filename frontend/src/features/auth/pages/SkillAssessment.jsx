import { useState, useEffect } from "react";
import { Navigate, Link } from "react-router";
import { useAuth } from "../hooks/useAuth";
import { getAssessment, submitAssessment, getPersonalizeStatus } from "../services/personalization.api";
import PageLoader from "../../../components/PageLoader";
import ThemeToggle from "../../../components/ThemeToggle.jsx";
import "../style/SkillAssessment.scss";

export default function SkillAssessment() {
  const { user, isInitializing } = useAuth();
  const [assessmentId, setAssessmentId] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [alreadyDone, setAlreadyDone] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const statusRes = await getPersonalizeStatus();
        if (statusRes.data.hasAssessment) {
          setAlreadyDone(true);
          setResult({ overallScore: statusRes.data.overallScore });
          setLoading(false);
          return;
        }
      } catch {
        // Status check failed, proceed to load assessment
      }
      try {
        const data = await getAssessment();
        if (data.data.status === "completed") {
          setAlreadyDone(true);
          setResult({ overallScore: data.data.overallScore, strengths: data.data.strengths, weaknesses: data.data.weaknesses });
        } else {
          setAssessmentId(data.data.assessmentId);
          setQuestions(data.data.questions);
        }
      } catch (err) {
        setError(err?.message || "Failed to load assessment");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (isInitializing || loading) {
    return (
      <PageLoader
        eyebrow="Skill assessment"
        title="Loading your assessment"
        description="We’re preparing the questions and checking whether your profile is already complete."
      />
    );
  }
  if (!user) return <Navigate to="/login" replace />;

  if (alreadyDone && result) {
    const score = result.overallScore || 0;
    const circumference = 2 * Math.PI * 40;
    const strokeDashoffset = circumference - (score / 100) * circumference;

    return (
      <div className="skill-assessment">
        <a href="#assessment-content" className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-brand focus:text-white focus:rounded-lg">
          Skip to content
        </a>

        <div className="fixed top-4 right-4 z-50">
          <ThemeToggle />
        </div>

        <main id="assessment-content" className="skill-assessment__card skill-assessment__card--done">
          <div className="skill-assessment__done-icon">
            <div className="skill-assessment__score-ring">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--success, #1f7a5c)" strokeWidth="2">
                <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>

          <h1>Assessment completed</h1>

          <div className="skill-assessment__score-ring" aria-label={`Score: ${score} percent`}>
            <svg width="100" height="100" className="-rotate-90">
              <circle cx="50" cy="50" r="40" stroke="var(--line, #e5e7eb)" strokeWidth="8" fill="none" />
              <circle
                cx="50" cy="50" r="40"
                stroke="var(--success, #1f7a5c)"
                strokeWidth="8"
                fill="none"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-700"
              />
            </svg>
            <span className="absolute text-2xl font-bold text-ink light-theme:text-ink-light">
              {score || "--"}%
            </span>
          </div>

          <p className="text-muted mb-6 light-theme:text-gray-500">
            Your skill assessment is already done. View your personalized plan or readiness scores.
          </p>

          <div className="skill-assessment__actions">
            <Link to="/my-plan" className="skill-assessment__btn skill-assessment__btn--primary skill-assessment__btn--full">
              View my plan
            </Link>
            <Link to="/readiness" className="skill-assessment__btn skill-assessment__btn--secondary skill-assessment__btn--full">
              Company readiness
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const handleAnswer = (id, value) => setAnswers(prev => ({ ...prev, [id]: value }));

  const handleSubmit = async () => {
    const allAnswered = questions.every(q => answers[q.id]?.trim());
    if (!allAnswered) { setError("Please answer all 10 questions before submitting."); return; }
    setSubmitting(true); setError("");

    try {
      const formattedAnswers = questions.map(q => ({ answer: answers[q.id] }));
      const data = await submitAssessment({ assessmentId, answers: formattedAnswers });
      setResult(data.data.assessment);
      setAlreadyDone(true);
    } catch (err) {
      setError(err?.message || "Failed to submit assessment");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="skill-assessment">
      <a href="#assessment-content" className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-brand focus:text-white focus:rounded-lg">
        Skip to content
      </a>

      <div className="fixed top-4 right-4 z-50">
        <ThemeToggle />
      </div>

      <main id="assessment-content" className="skill-assessment__card">
        <div className="skill-assessment__header">
          <span className="skill-assessment__eyebrow">Skill assessment</span>
          <h1>Assess your current level</h1>
          <p>
            Answer 10 questions honestly — the AI will analyze your strengths and generate a personalized 30-day plan.
          </p>
        </div>

        <div className="skill-assessment__questions">
          {questions.map((q) => (
            <div key={q.id} className="skill-assessment__q">
              <div className="skill-assessment__q-header">
                <span className="skill-assessment__q-num">{q.id}</span>
                <span className="skill-assessment__q-cat">{q.category}</span>
              </div>
              <p className="skill-assessment__q-text">{q.question}</p>
              <label htmlFor={`q-${q.id}`} className="sr-only">Answer for question {q.id}</label>
              <textarea
                id={`q-${q.id}`}
                className="skill-assessment__q-input"
                rows={3}
                placeholder="Type your answer here..."
                value={answers[q.id] || ""}
                onChange={(e) => handleAnswer(q.id, e.target.value)}
              />
            </div>
          ))}
        </div>

        {error && (
          <div className="skill-assessment__error" role="alert">
            {error}
          </div>
        )}

        <div className="skill-assessment__actions">
          <button
            className="skill-assessment__btn skill-assessment__btn--primary skill-assessment__btn--full"
            disabled={submitting}
            onClick={handleSubmit}
          >
            {submitting ? "Analyzing your answers..." : "Submit & generate my plan"}
          </button>
        </div>
      </main>
    </div>
  );
}
