import { useState, useCallback, useEffect } from "react";
import { useNavigate, useLocation, Link } from "react-router";
import { useAuth } from "../hooks/useAuth";
import { evaluatePracticeTest } from "../services/practice.api";
import ThemeToggle from "../../../components/ThemeToggle.jsx";
import "../style/PracticeTest.scss";

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

const ArrowLeftIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="19" y1="12" x2="5" y2="12" />
    <polyline points="12 19 5 12 12 5" />
  </svg>
);

const CheckIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const XIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const OPTION_LETTERS = ["A", "B", "C", "D"];

export default function PracticeTest() {
  const navigate = useNavigate();
  const location = useLocation();
  useAuth();

  const test = location.state?.test;
  const category = location.state?.category || "core";
  const topic = location.state?.topic || "";

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState("");
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!test) {
      navigate("/practice");
    }
  }, [test, navigate]);

  useEffect(() => {
    if (results) return;
    const timer = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(timer);
  }, [results]);

  const questions = test?.questions || [];
  const currentQuestion = questions[currentIndex];

  const answeredCount = Object.keys(answers).length;
  const totalQuestions = questions.length;

  const handleAnswer = useCallback((questionId, value) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  }, []);

  const handleSubmit = async () => {
    if (submitting) return;
    setSubmitting(true);
    setError("");

    try {
      const result = await evaluatePracticeTest({
        category,
        topic,
        questions,
        answers,
      });
      setResults(result.data || result);
    } catch (err) {
      setError(err?.message || err?.userMessage || "Failed to evaluate answers. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!test) return null;

  if (!results) {
    return (
      <div className="practice-test">
        <div className="practice-test__glow" />

        <div className="practice-test__topbar">
          <Link to="/practice" className="practice-test__back">
            <ArrowLeftIcon />
            Exit Test
          </Link>
          <div className="practice-test__topbar-center">
            <span className="practice-test__test-title">{test.title}</span>
            <span className="practice-test__test-meta">{totalQuestions} questions</span>
          </div>
          <div className="practice-test__topbar-actions">
            <span className={`practice-test__timer${elapsed > 1800 ? " practice-test__timer--danger" : elapsed > 1200 ? " practice-test__timer--warning" : ""}`}>
              {formatTime(elapsed)}
            </span>
            <div className="practice-test__progress-pill">
              {answeredCount}/{totalQuestions}
            </div>
            <ThemeToggle />
          </div>
        </div>

        <div className="practice-test__main">
          <div className="practice-test__question-nav">
            {questions.map((q, i) => (
              <button
                key={q.id}
                className={`practice-test__question-dot${i === currentIndex ? " practice-test__question-dot--current" : ""}${answers[q.id] !== undefined ? " practice-test__question-dot--answered" : ""}`}
                onClick={() => setCurrentIndex(i)}
              >
                {i + 1}
              </button>
            ))}
          </div>

          {currentQuestion && (
            <div className="practice-test__card">
              <div className="practice-test__q-header">
                <span className="practice-test__q-number">Question {currentIndex + 1} of {totalQuestions}</span>
                <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                  <span className={`practice-test__q-difficulty practice-test__q-difficulty--${currentQuestion.difficulty}`}>
                    {currentQuestion.difficulty}
                  </span>
                  <span className="practice-test__q-type">{currentQuestion.type.replace("_", " ")}</span>
                </div>
              </div>

              <div className="practice-test__q-question">
                {currentQuestion.question}
              </div>

              {currentQuestion.type === "mcq" && currentQuestion.options && (
                <div className="practice-test__options">
                  {currentQuestion.options.map((option, idx) => (
                    <div
                      key={idx}
                      className={`practice-test__option${answers[currentQuestion.id] === OPTION_LETTERS[idx] ? " practice-test__option--selected" : ""}`}
                      onClick={() => handleAnswer(currentQuestion.id, OPTION_LETTERS[idx])}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => e.key === "Enter" && handleAnswer(currentQuestion.id, OPTION_LETTERS[idx])}
                    >
                      <span className="practice-test__option-letter">{OPTION_LETTERS[idx]}</span>
                      <span className="practice-test__option-text">{option}</span>
                    </div>
                  ))}
                </div>
              )}

              {(currentQuestion.type === "short_answer" || currentQuestion.type === "coding" || currentQuestion.type === "system_design") && (
                <textarea
                  className="practice-test__textarea"
                  placeholder={
                    currentQuestion.type === "coding"
                      ? "Write your code solution here..."
                      : currentQuestion.type === "system_design"
                      ? "Describe your system design approach..."
                      : "Write your answer here..."
                  }
                  value={answers[currentQuestion.id] || ""}
                  onChange={(e) => handleAnswer(currentQuestion.id, e.target.value)}
                  rows={currentQuestion.type === "coding" ? 12 : 6}
                />
              )}
            </div>
          )}

          {error && <div className="practice-test__error">{error}</div>}

          <div className="practice-test__nav-buttons">
            <button
              className="practice-test__btn"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            >
              Previous
            </button>

            <div style={{ display: "flex", gap: "0.5rem" }}>
              {currentIndex < totalQuestions - 1 ? (
                <button
                  className="practice-test__btn practice-test__btn--primary"
                  onClick={() => setCurrentIndex((i) => Math.min(totalQuestions - 1, i + 1))}
                >
                  Next
                </button>
              ) : (
                <button
                  className="practice-test__btn practice-test__btn--submit"
                  disabled={submitting || answeredCount === 0}
                  onClick={handleSubmit}
                >
                  {submitting && <span className="practice-test__spinner" />}
                  {submitting ? "Evaluating..." : "Submit Test"}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const resultResults = results.results || [];
  const correctCount = results.correctCount || resultResults.filter((r) => r.correct).length;

  return (
    <div className="practice-test">
      <div className="practice-test__glow" />

      <div className="practice-test__topbar">
        <Link to="/practice" className="practice-test__back">
          <ArrowLeftIcon />
          Back to Practice
        </Link>
        <div className="practice-test__topbar-center">
          <span className="practice-test__test-title">Results</span>
          <span className="practice-test__test-meta">{test.title}</span>
        </div>
        <ThemeToggle />
      </div>

      <div className="practice-test__main">
        <div className="practice-test__results">
          <div className="practice-test__results-header">
            <div className="practice-test__results-score">{results.score}%</div>
            <div className="practice-test__results-score-label">Overall Score</div>
            <p className="practice-test__results-summary">{results.summary}</p>
            <div className="practice-test__results-stats">
              <div className="practice-test__results-stat">
                <strong style={{ color: "#22c55e" }}>{correctCount}</strong>
                <span>Correct</span>
              </div>
              <div className="practice-test__results-stat">
                <strong style={{ color: "#ef4444" }}>{totalQuestions - correctCount}</strong>
                <span>Incorrect</span>
              </div>
              <div className="practice-test__results-stat">
                <strong style={{ color: "var(--accent, #6366f1)" }}>{formatTime(elapsed)}</strong>
                <span>Time Taken</span>
              </div>
            </div>
          </div>

          {results.strengths?.length > 0 && results.improvements?.length > 0 && (
            <div className="practice-test__results-lists">
              <div className="practice-test__results-list practice-test__results-list--strengths">
                <h4>Strengths</h4>
                {results.strengths.map((s, i) => (
                  <div key={i} className="practice-test__results-list-item">{s}</div>
                ))}
              </div>
              <div className="practice-test__results-list practice-test__results-list--improvements">
                <h4>Areas for Improvement</h4>
                {results.improvements.map((s, i) => (
                  <div key={i} className="practice-test__results-list-item">{s}</div>
                ))}
              </div>
            </div>
          )}

          <h3 style={{ fontSize: "1.1rem", fontWeight: 600, marginBottom: "1rem" }}>Question Review</h3>

          {questions.map((q, i) => {
            const result = resultResults.find((r) => r.questionId === q.id);
            const userAnswer = answers[q.id] || "No answer";
            const isCorrect = result?.correct;

            return (
              <div key={q.id} className="practice-test__review-card">
                <div className="practice-test__review-header">
                  <span className="practice-test__q-number">Q{i + 1}</span>
                  <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                    <span className={`practice-test__q-difficulty practice-test__q-difficulty--${q.difficulty}`}>
                      {q.difficulty}
                    </span>
                    <span className={`practice-test__review-status practice-test__review-status--${isCorrect ? "correct" : "incorrect"}`}>
                      {isCorrect ? <CheckIcon /> : <XIcon />}
                      {isCorrect ? "Correct" : "Incorrect"}
                    </span>
                  </div>
                </div>

                <div className="practice-test__review-question">{q.question}</div>

                <div className="practice-test__review-answer">
                  <strong>Your answer: </strong>
                  {q.type === "mcq" && q.options
                    ? `${userAnswer}. ${q.options[OPTION_LETTERS.indexOf(userAnswer)] || "Not selected"}`
                    : userAnswer}
                </div>

                {result?.modelAnswer && (
                  <div className="practice-test__review-answer">
                    <strong>Model answer: </strong>
                    {result.modelAnswer}
                  </div>
                )}

                {result?.feedback && (
                  <div className="practice-test__review-feedback">{result.feedback}</div>
                )}
              </div>
            );
          })}

          <div className="practice-test__results-actions">
            <Link to="/practice" className="practice-test__btn practice-test__btn--primary" style={{ textDecoration: "none" }}>
              Take Another Test
            </Link>
            <button
              className="practice-test__btn"
              onClick={() => { setResults(null); setAnswers({}); setCurrentIndex(0); setElapsed(0); }}
            >
              Retake This Test
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
