import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, Link } from "react-router";
import Editor from "@monaco-editor/react";
import { getQuestion, submitAnswer } from "../services/mockInterview.api";
import ThemeToggle from "../../../components/ThemeToggle.jsx";
import "../style/MockSession.scss";

const TIMER_SECONDS = {
  technical: 120,
  behavioral: 90,
  coding: 180,
};

const TYPING_RESUME_DELAY = 2000;

function formatSeconds(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function getTimerColor(ratio) {
  if (ratio > 0.5) return "text-emerald-500";
  if (ratio > 0.25) return "text-amber-500";
  return "text-red-500";
}

function getTimerStrokeColor(ratio) {
  if (ratio > 0.5) return "#10b981";
  if (ratio > 0.25) return "#f59e0b";
  return "#ef4444";
}

export default function MockSession() {
  const { sessionId } = useParams();
  const [question, setQuestion] = useState(null);
  const [answer, setAnswer] = useState("");
  const [code, setCode] = useState("// Write your solution here\n\n");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [evaluation, setEvaluation] = useState(null);
  const [isComplete, setIsComplete] = useState(false);
  const [summary, setSummary] = useState(null);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [error, setError] = useState("");
  const [scores, setScores] = useState([]);

  const [timeLeft, setTimeLeft] = useState(0);
  const [timerDuration, setTimerDuration] = useState(0);
  const [isTyping, setIsTyping] = useState(false);
  const [timerExpired, setTimerExpired] = useState(false);

  const [inputMode, setInputMode] = useState("text");
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState("");

  const timerRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const lastInputRef = useRef(Date.now());
  const autoSubmittedRef = useRef(false);
  const scoresRef = useRef([]);
  const recognitionRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    scoresRef.current = scores;
  }, [scores]);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    setSpeechSupported(!!SpeechRecognition);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (error) {
          console.warn("Speech recognition stop failed:", error);
        }
      }
    };
  }, []);

  const handleSubmit = useCallback(async (isAuto = false) => {
    const hasAnswer = (answer.trim() && answer !== "Type your answer here...") || code.trim();

    if (!hasAnswer && !isAuto) {
      setError("Please provide an answer or write code before submitting.");
      return;
    }

    setSubmitting(true);
    setError("");
    stopListening();
    if (timerRef.current) clearInterval(timerRef.current);

    try {
      const data = await submitAnswer({
        sessionId,
        answer: answer.trim() || (isAuto ? "(Time expired - no answer provided)" : ""),
        code: question?.type === "coding" ? code : "",
      });

      const result = data.data;
      const scoreEntry = {
        score: result.score,
        question: question.question,
        type: question.type,
      };
      const newScores = [...scoresRef.current, scoreEntry];
      setScores(newScores);
      scoresRef.current = newScores;

      setEvaluation({
        score: result.score,
        feedback: result.feedback,
        modelAnswer: result.modelAnswer,
        timedOut: isAuto,
      });

      if (result.isComplete) {
        const allScores = newScores.map((s) => s.score);
        const avg = allScores.length > 0 ? allScores.reduce((a, b) => a + b, 0) / allScores.length : 0;
        setIsComplete(true);
        setSummary({
          overallScore: avg,
          summary: result.summary,
          questionScores: newScores,
          insights: result.insights,
          strengths: result.strengths,
          improvements: result.improvements,
        });
      }
    } catch (err) {
      setError(err?.message || "Failed to submit answer");
    } finally {
      setSubmitting(false);
    }
  }, [answer, code, question, sessionId, stopListening]);

  useEffect(() => {
    if (!question || evaluation || submitting) return;

    const duration = TIMER_SECONDS[question.type] || 120;
    setTimerDuration(duration);
    setTimeLeft(duration);
    setTimerExpired(false);
    autoSubmittedRef.current = false;
    setIsTyping(false);
    lastInputRef.current = Date.now();

    if (timerRef.current) clearInterval(timerRef.current);

    timerRef.current = setInterval(() => {
      const timeSinceInput = Date.now() - lastInputRef.current;
      if (timeSinceInput < TYPING_RESUME_DELAY) return;

      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          setTimerExpired(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [question, evaluation, submitting]);

  useEffect(() => {
    if (timerExpired && !autoSubmittedRef.current && !evaluation && !submitting) {
      autoSubmittedRef.current = true;
      handleSubmit(true);
    }
  }, [timerExpired, evaluation, submitting, handleSubmit]);

  const handleTypingActivity = useCallback(() => {
    lastInputRef.current = Date.now();
    setIsTyping(true);
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => setIsTyping(false), TYPING_RESUME_DELAY);
  }, []);

  const startListening = useCallback(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (error) {
        console.warn("Speech recognition stop failed:", error);
      }
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event) => {
      let finalTranscript = "";
      let interimTranscript = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          interimTranscript += transcript;
        }
      }
      if (finalTranscript) {
        setAnswer((prev) => {
          const base = prev && prev !== "Type your answer here..." ? prev + " " : "";
          return base + finalTranscript;
        });
        handleTypingActivity();
      }
      setVoiceTranscript(interimTranscript);
    };

    recognition.onerror = (event) => {
      if (event.error !== "aborted") {
        setIsListening(false);
      }
    };

    recognition.onend = () => {
      setIsListening(false);
      setVoiceTranscript("");
    };

    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
  }, [handleTypingActivity]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (error) {
        console.warn("Speech recognition stop failed:", error);
      }
    }
    setIsListening(false);
    setVoiceTranscript("");
  }, []);

  const toggleVoice = useCallback(() => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, startListening, stopListening]);

  useEffect(() => {
    if (submitting || evaluation) {
      stopListening();
    }
  }, [submitting, evaluation, stopListening]);

  const loadQuestion = useCallback(async () => {
    try {
      const data = await getQuestion(sessionId);
      const q = data.data;
      setQuestion(q.question);
      setProgress({ current: q.currentIndex, total: q.totalQuestions });
      setAnswer("");
      setCode("// Write your solution here\n\n");
      setEvaluation(null);
      setError("");
      setInputMode("text");
      stopListening();
    } catch (err) {
      setError(err?.message || "Failed to load question");
    } finally {
      setLoading(false);
    }
  }, [sessionId, stopListening]);

  useEffect(() => {
    loadQuestion();
  }, [loadQuestion]);

  const handleNextQuestion = () => {
    setLoading(true);
    setIsComplete(false);
    setSummary(null);
    loadQuestion();
  };

  if (loading) {
    return (
      <div className="mock-session" role="status" aria-live="polite">
        <div className="mock-session__loading">
          <div className="mock-session__spinner" aria-hidden="true" />
          <p>Loading your interview question...</p>
        </div>
      </div>
    );
  }

  if (isComplete && summary) {
    const avgScore = Math.round(summary.overallScore * 10) / 10;
    const getMarkClass = (score) => {
      if (score >= 7) return "mock-session__score-row-mark--good";
      if (score >= 4) return "mock-session__score-row-mark--ok";
      return "mock-session__score-row-mark--low";
    };

    return (
      <div className="mock-session mock-session--complete">
        <div className="mock-session__complete-card">
          <div className="mock-session__complete-icon">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="1.5">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M22 4 12 14.01l-3-3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <h1>Interview Complete!</h1>
          <div className="mock-session__final-score">
            <span className="mock-session__score-num">{avgScore}/10</span>
            <span className="mock-session__score-label">Average Score</span>
          </div>

          {summary.insights && (
            <div className="mock-session__insights">
              {summary.insights.insight && (
                <p className="mock-session__insight-text">{summary.insights.insight}</p>
              )}
              {summary.insights.recommendation && (
                <div className="mock-session__recommendation">
                  <span className="mock-session__recommendation-label">Focus next</span>
                  <p>{summary.insights.recommendation}</p>
                </div>
              )}
            </div>
          )}

          <div className="mock-session__two-col">
            {summary.strengths && summary.strengths.length > 0 && (
              <div className="mock-session__col">
                <span className="mock-session__col-label mock-session__col-label--green">Strengths</span>
                <ul>
                  {summary.strengths.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
            )}
            {summary.improvements && summary.improvements.length > 0 && (
              <div className="mock-session__col">
                <span className="mock-session__col-label mock-session__col-label--amber">Areas to improve</span>
                <ul>
                  {summary.improvements.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="mock-session__score-breakdown">
            <h3>Score Breakdown</h3>
            {summary.questionScores.map((qs, i) => (
              <div key={i} className="mock-session__score-row">
                <span className="mock-session__score-row-type">{qs.type}</span>
                <span className="mock-session__score-row-question">Q{i + 1}: {qs.question.substring(0, 50)}...</span>
                <span className={`mock-session__score-row-mark ${getMarkClass(qs.score)}`}>
                  {qs.score}/10
                </span>
              </div>
            ))}
          </div>

          {summary.summary && (
            <p className="mock-session__summary">{summary.summary}</p>
          )}

          <div className="mock-session__complete-actions">
            <Link to="/mock-start" className="mock-session__btn mock-session__btn--primary">
              Practice again
            </Link>
            <Link to="/mock-progress" className="mock-session__btn mock-session__btn--secondary">
              View progress
            </Link>
            <Link to="/workspace" className="mock-session__btn mock-session__btn--secondary">
              Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!question) {
    return (
      <div className="mock-session">
        <div className="mock-session__loading">
          <p>No question available.</p>
          <Link to="/mock-start" style={{ color: "#a78bfa", fontSize: "0.875rem" }}>Start a new interview</Link>
        </div>
      </div>
    );
  }

  const isCoding = question?.type === "coding";
  const timerRatio = timerDuration > 0 ? timeLeft / timerDuration : 1;
  const timerColorClass = getTimerColor(timerRatio);
  const timerStroke = getTimerStrokeColor(timerRatio);
  const circumference = 2 * Math.PI * 36;
  const dashOffset = circumference * (1 - timerRatio);

  const typeLabel = isCoding ? "Coding" : question.type === "technical" ? "Technical" : "Behavioral";

  const getScoreModifier = (score) => {
    if (score >= 7) return "mock-session__eval-score--good";
    if (score >= 4) return "mock-session__eval-score--ok";
    return "mock-session__eval-score--low";
  };

  return (
    <div className="mock-session">
      <div className="mock-session__topbar">
        <Link to="/mock-start" className="mock-session__back">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 12H5M12 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Exit
        </Link>

        <div className="mock-session__progress">
          <div className="mock-session__progress-bar">
            <div
              className="mock-session__progress-fill"
              style={{ width: `${progress.total > 0 ? ((progress.current + 1) / progress.total) * 100 : 0}%` }}
            />
          </div>
          <span>Question {progress.current + 1} of {progress.total}</span>
        </div>

        <span className="mock-session__badge">{typeLabel}</span>
        <ThemeToggle />
      </div>

      <main id="mock-content" className="mock-session__main">
        <div className="mock-session__controls-row">
          <div className="mock-session__timer-container">
            <div className="mock-session__timer-ring" aria-label={`Time remaining: ${formatSeconds(timeLeft)}`}>
              <svg viewBox="0 0 80 80" className="mock-session__timer-svg">
                <circle cx="40" cy="40" r="36" className="mock-session__timer-track" strokeWidth="5" />
                <circle
                  cx="40" cy="40" r="36"
                  className="mock-session__timer-progress"
                  strokeWidth="5"
                  stroke={timerStroke}
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                />
              </svg>
              <div className="mock-session__timer-text">
                <span className={`mock-session__timer-time ${timerColorClass}`}>{formatSeconds(timeLeft)}</span>
                <span className="mock-session__timer-label">
                  {isTyping ? "Paused" : timerExpired ? "Up!" : "Remaining"}
                </span>
              </div>
            </div>
            <div className="mock-session__timer-info">
              <span className="mock-session__timer-type">{question.type} question</span>
              <span className="mock-session__timer-duration">{timerDuration}s allotted</span>
            </div>
          </div>

          {!isCoding && speechSupported && (
            <div className="mock-session__input-toggle" role="radiogroup" aria-label="Input method">
              <button
                className={`mock-session__input-btn ${inputMode === "text" ? "mock-session__input-btn--active" : ""}`}
                onClick={() => { setInputMode("text"); stopListening(); }}
                role="radio"
                aria-checked={inputMode === "text"}
              >
                Text Input
              </button>
              <button
                className={`mock-session__input-btn ${inputMode === "voice" ? "mock-session__input-btn--active" : ""}`}
                onClick={() => setInputMode("voice")}
                role="radio"
                aria-checked={inputMode === "voice"}
              >
                Voice Input
              </button>
            </div>
          )}
        </div>

        <div className="mock-session__question-card">
          <h2>{question.question}</h2>
        </div>

        {isCoding ? (
          <div className="mock-session__editor-wrapper">
            <Editor
              height="400px"
              defaultLanguage="javascript"
              theme="vs-dark"
              value={code}
              onChange={(val) => { setCode(val || ""); handleTypingActivity(); }}
              options={{ minimap: { enabled: false }, fontSize: 14, padding: { top: 12 } }}
            />
          </div>
        ) : inputMode === "voice" ? (
          <div className="mock-session__voice-area">
            <label htmlFor="mock-answer-voice" className="sr-only">Your answer</label>
            <textarea
              id="mock-answer-voice"
              ref={textareaRef}
              className="mock-session__textarea"
              placeholder={isListening ? "Listening... speak now" : "Click the microphone to start speaking"}
              value={answer}
              onChange={(e) => { setAnswer(e.target.value); handleTypingActivity(); }}
              onKeyDown={handleTypingActivity}
              rows={8}
            />
            {voiceTranscript && (
              <div className="mock-session__voice-transcript" aria-live="polite">
                <span className="mock-session__voice-dot" aria-hidden="true" />
                {voiceTranscript}
              </div>
            )}
            <div className="mock-session__voice-controls">
              <button
                className={`mock-session__mic-btn ${isListening ? "mock-session__mic-btn--active" : ""}`}
                onClick={toggleVoice}
                aria-label={isListening ? "Stop recording" : "Start voice input"}
              >
                {isListening ? (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M19 10v2a7 7 0 0 1-14 0v-2" strokeLinecap="round" strokeLinejoin="round" />
                    <line x1="12" y1="19" x2="12" y2="22" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M19 10v2a7 7 0 0 1-14 0v-2" strokeLinecap="round" strokeLinejoin="round" />
                    <line x1="12" y1="19" x2="12" y2="22" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
                {isListening ? "Stop" : "Start speaking"}
              </button>
              {isListening && <span className="mock-session__voice-status">Recording...</span>}
            </div>
          </div>
        ) : (
          <div>
            <label htmlFor="mock-answer" className="sr-only">Your answer</label>
            <textarea
              id="mock-answer"
              className="mock-session__textarea"
              placeholder="Type your answer here..."
              value={answer}
              onChange={(e) => { setAnswer(e.target.value); handleTypingActivity(); }}
              onKeyDown={handleTypingActivity}
              rows={8}
            />
          </div>
        )}

        {evaluation && (
          <div className={`mock-session__evaluation ${evaluation.timedOut ? "mock-session__evaluation--timed-out" : ""}`}>
            {evaluation.timedOut && (
              <div className="mock-session__timed-out-banner">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" />
                </svg>
                Time expired — answer auto-submitted
              </div>
            )}
            <div className="mock-session__eval-header">
              <span className={`mock-session__eval-score ${getScoreModifier(evaluation.score)}`}>
                Score: {evaluation.score}/10
              </span>
            </div>
            <div className="mock-session__eval-section">
              <label>Feedback</label>
              <p>{evaluation.feedback}</p>
            </div>
            <details className="mock-session__model-answer" open>
              <summary>View model answer</summary>
              <p>{evaluation.modelAnswer}</p>
            </details>
          </div>
        )}

        {error && (
          <div className="mock-session__error" role="alert">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" />
            </svg>
            {error}
          </div>
        )}

        <div className="mock-session__actions">
          {!evaluation ? (
            <button
              className="mock-session__btn mock-session__btn--primary"
              onClick={() => handleSubmit(false)}
              disabled={submitting}
            >
              {submitting ? "Evaluating..." : "Submit Answer"}
            </button>
          ) : (
            <button className="mock-session__btn mock-session__btn--primary" onClick={handleNextQuestion}>
              {progress.current + 1 >= progress.total ? "View results" : "Next question →"}
            </button>
          )}
        </div>

        {scores.length > 0 && (
          <div className="mock-session__score-tally">
            <span className="mock-session__score-tally-label">Running average:</span>
            <span className="mock-session__score-tally-value">
              {Math.round(scores.reduce((a, s) => a + s.score, 0) / scores.length * 10) / 10}/10
              <span className="mock-session__score-tally-count">({scores.length} answered)</span>
            </span>
          </div>
        )}
      </main>
    </div>
  );
}
