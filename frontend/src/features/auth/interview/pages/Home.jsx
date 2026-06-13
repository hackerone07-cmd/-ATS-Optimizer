import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import {
  ArrowRight,
  BarChart3,
  BrainCircuit,
  CalendarClock,
  CheckCircle2,
  Eye,
  FileText,
  FileUp,
  LayoutDashboard,
  Sparkles,
  Target,
  Trash2,
  Upload,
  UserRound,
  WandSparkles,
} from "lucide-react";
import WorkspaceShell from "../../../../components/layout/WorkspaceShell.jsx";
import { useInterview } from "../hooks/useInterview.js";
import { useAuth } from "../../hooks/useAuth.js";
import { getAllUsage } from "../../services/subscription.api.js";
import "../../interview/style/home.scss";

const parseJsonError = (value) => {
  if (typeof value !== "string") return null;

  const trimmed = value.trim();
  if (!trimmed.startsWith("{") && !trimmed.startsWith("[")) return null;

  try {
    return JSON.parse(trimmed);
  } catch {
    return null;
  }
};

const getFriendlyErrorMessage = (error, fallback) => {
  const parsedMessage = parseJsonError(error?.message);
  const providerError = parsedMessage?.error ?? error?.error;
  const message = providerError?.message || error?.userMessage || error?.message || fallback;
  const statusCode = providerError?.code || error?.statusCode || error?.code;
  const status = `${providerError?.status || error?.status || ""}`.toLowerCase();
  const normalizedMessage = `${message}`.trim();
  const combined = `${status} ${normalizedMessage}`.toLowerCase();

  if (
    statusCode === 429 ||
    statusCode === 503 ||
    combined.includes("high demand") ||
    combined.includes("unavailable") ||
    combined.includes("busy")
  ) {
    return "The AI assistant is a little busy right now. Please wait a moment and try again.";
  }

  return normalizedMessage || fallback;
};

const UploadZone = ({ file, onFile }) => {
  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = (nextFile) => {
    if (nextFile?.type === "application/pdf") {
      onFile(nextFile);
    }
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    handleFile(event.dataTransfer.files[0]);
  };

  return (
    <button
      type="button"
      className={`workspace-dashboard__upload-zone${isDragging ? " workspace-dashboard__upload-zone--dragging" : ""}${file ? " workspace-dashboard__upload-zone--has-file" : ""}`}
      onClick={() => fileInputRef.current?.click()}
      onDragOver={(event) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
    >
      <span className="workspace-dashboard__upload-icon" aria-hidden="true">
        {file ? <FileUp size={22} /> : <Upload size={22} />}
      </span>
      <strong>{file ? file.name : "Drop a PDF resume or browse"}</strong>
      <span>
        {file
          ? "Click to replace the uploaded file"
          : "Resume uploads stay optional if you want to type your background instead."}
      </span>
      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf"
        className="workspace-dashboard__file-input"
        onChange={(event) => handleFile(event.target.files[0])}
      />
    </button>
  );
};

const SectionCard = ({ eyebrow, title, description, children, action }) => (
  <section className="workspace-dashboard__section">
    <div className="workspace-dashboard__section-head">
      <div>
        <span className="workspace-dashboard__eyebrow">{eyebrow}</span>
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {action && <div className="workspace-dashboard__section-action">{action}</div>}
    </div>
    {children}
  </section>
);

const MetricCard = ({ icon: Icon, label, value, note }) => (
  <article className="workspace-dashboard__metric-card">
    <span className="workspace-dashboard__metric-icon" aria-hidden="true">
      <Icon size={16} />
    </span>
    <strong>{value}</strong>
    <span>{label}</span>
    <p>{note}</p>
  </article>
);

const UsageCard = ({ icon: Icon, label, usage, to, tone }) => {
  const limit = usage?.limit === Infinity ? null : usage?.limit || 0;
  const used = usage?.used || 0;
  const remaining = usage?.remaining;
  const progress = limit ? Math.min(100, (used / limit) * 100) : 0;
  const isExhausted = typeof remaining === "number" && remaining <= 0;

  return (
    <Link className="workspace-dashboard__usage-card" to={to}>
      <div className="workspace-dashboard__usage-head">
        <span className={`workspace-dashboard__usage-icon workspace-dashboard__usage-icon--${tone}`}>
          <Icon size={16} />
        </span>
        <span className={`workspace-dashboard__usage-pill${isExhausted ? " workspace-dashboard__usage-pill--empty" : ""}`}>
          {usage?.remaining === "Unlimited" ? "Pro" : `${remaining} left`}
        </span>
      </div>
      <h3>{label}</h3>
      <div className="workspace-dashboard__usage-bar">
        <span style={{ width: `${progress}%` }} />
      </div>
      <div className="workspace-dashboard__usage-meta">
        <span>{used}</span>
        <span>{limit === null ? "Unlimited" : `${limit} cap`}</span>
      </div>
    </Link>
  );
};

const ReportCard = ({ report, onView, onDeleteClick, isDeleting }) => {
  const formatDate = (dateString) =>
    new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

  const getScoreTone = (score) => {
    if (score >= 85) {
      return { label: "Strong fit", tone: "success" };
    }

    if (score >= 70) {
      return { label: "Promising", tone: "warning" };
    }

    return { label: "Needs work", tone: "danger" };
  };

  const scoreTone = getScoreTone(report.matchScore);

  return (
    <article className="workspace-dashboard__report-card">
      <div className="workspace-dashboard__report-topline">
        <span className="workspace-dashboard__report-date">
          <CalendarClock size={14} />
          {formatDate(report.createdAt)}
        </span>
        <span className={`workspace-dashboard__report-chip workspace-dashboard__report-chip--${scoreTone.tone}`}>
          {scoreTone.label}
        </span>
      </div>

      <div className="workspace-dashboard__report-header">
        <div>
          <h3>{report.jobTitle}</h3>
          <p>
            {report.jobDescription?.substring(0, 130) || "No description preview available."}
            {(report.jobDescription?.length || 0) > 130 ? "..." : ""}
          </p>
        </div>
        <div className="workspace-dashboard__report-score">{report.matchScore}%</div>
      </div>

      <div className="workspace-dashboard__report-actions">
        <button type="button" className="workspace-dashboard__icon-btn" onClick={() => onView(report._id)}>
          <Eye size={16} />
          Open
        </button>
        <button
          type="button"
          className="workspace-dashboard__icon-btn workspace-dashboard__icon-btn--danger"
          onClick={() => onDeleteClick(report)}
          disabled={isDeleting}
        >
          <Trash2 size={16} />
          Delete
        </button>
      </div>
    </article>
  );
};

const ReportSkeleton = () => (
  <article className="workspace-dashboard__report-card workspace-dashboard__report-card--skeleton" aria-hidden="true">
    <span className="workspace-dashboard__skeleton workspace-dashboard__skeleton--pill" />
    <span className="workspace-dashboard__skeleton workspace-dashboard__skeleton--title" />
    <span className="workspace-dashboard__skeleton workspace-dashboard__skeleton--line" />
    <span className="workspace-dashboard__skeleton workspace-dashboard__skeleton--line workspace-dashboard__skeleton--line-short" />
    <span className="workspace-dashboard__skeleton workspace-dashboard__skeleton--button" />
  </article>
);

export default function Home() {
  const navigate = useNavigate();
  const workspaceRef = useRef(null);
  const formRef = useRef(null);

  const { user, handleLogout } = useAuth();
  const { isGenerating, isReportsLoading, generateReport, reports, getAllReports, removeReport } = useInterview();

  const [pdfFile, setPdfFile] = useState(null);
  const [jobTitle, setJobTitle] = useState("");
  const [selfDesc, setSelfDesc] = useState("");
  const [jobDesc, setJobDesc] = useState("");
  const [error, setError] = useState("");
  const [reportPendingDelete, setReportPendingDelete] = useState(null);
  const [deletingReportId, setDeletingReportId] = useState("");
  const [allUsage, setAllUsage] = useState(null);

  const loadReports = useEffectEvent(async () => {
    try {
      await getAllReports();
    } catch (err) {
      console.error("Failed to load reports:", err);
    }
  });

  const loadUsage = useEffectEvent(async () => {
    try {
      const res = await getAllUsage();
      setAllUsage(res.data || res);
    } catch (err) {
      console.error("Failed to load usage:", err);
    }
  });

  useEffect(() => {
    loadReports();
    loadUsage();
  }, []);

  const firstName = user?.username?.trim()?.split(" ")[0] || "there";
  const reportsCount = reports?.length || 0;
  const averageMatchScore = reportsCount
    ? Math.round(reports.reduce((total, report) => total + (Number(report.matchScore) || 0), 0) / reportsCount)
    : 0;
  const strongestMatches = reports.filter((report) => Number(report.matchScore) >= 85).length;

  const validate = () => {
    if (!jobTitle.trim()) {
      setError("Please enter the job title.");
      return false;
    }

    if (!selfDesc.trim() && !pdfFile) {
      setError("Please upload your resume or fill in the About you field.");
      return false;
    }

    if (!jobDesc.trim()) {
      setError("Please paste the job description.");
      return false;
    }

    setError("");
    return true;
  };

  const handleGenerate = async () => {
    if (!validate()) return;

    try {
      const data = await generateReport({
        jobTitle: jobTitle.trim(),
        jobDescription: jobDesc.trim(),
        selfDescription: selfDesc.trim(),
        resumeFile: pdfFile,
      });

      if (data && data._id) {
        navigate(`/interview/${data._id}`);
        return;
      }

      setError("Failed to generate the interview plan. Please try again.");
    } catch (err) {
      setError(getFriendlyErrorMessage(err, "Failed to generate the interview plan. Please try again."));
    }
  };

  const handleViewReport = (reportId) => {
    navigate(`/interview/${reportId}`);
  };

  const handleLogoutClick = async () => {
    const result = await handleLogout();

    if (result?.success === false) {
      setError(result.message || "Unable to sign out right now.");
      return;
    }

    navigate("/");
  };

  const jumpToWorkspace = () => {
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleDeleteRequest = (report) => {
    setError("");
    setReportPendingDelete(report);
  };

  const handleDeleteCancel = () => {
    if (deletingReportId) return;
    setReportPendingDelete(null);
  };

  const handleDeleteConfirm = async () => {
    if (!reportPendingDelete?._id) return;

    setDeletingReportId(reportPendingDelete._id);
    setError("");

    try {
      await removeReport(reportPendingDelete._id);
      setReportPendingDelete(null);
    } catch (err) {
      setError(getFriendlyErrorMessage(err, "Failed to delete the report. Please try again."));
    } finally {
      setDeletingReportId("");
    }
  };

  const rightRail = useMemo(() => {
    return (
      <div className="workspace-dashboard__rail-stack">
        <article className="workspace-dashboard__rail-card">
          <span className="workspace-dashboard__rail-label">Workspace signal</span>
          <div className="workspace-dashboard__rail-metrics">
            <MetricCard icon={LayoutDashboard} label="Saved briefs" value={reportsCount} note="Reports saved in this workspace" />
            <MetricCard icon={BarChart3} label="Average score" value={averageMatchScore || "--"} note="Average role-fit across briefs" />
            <MetricCard icon={Sparkles} label="Strong matches" value={strongestMatches} note="Reports scoring 85 or above" />
          </div>
        </article>

        {allUsage && !allUsage.isPaid && (
          <article className="workspace-dashboard__rail-card">
            <span className="workspace-dashboard__rail-label">Free usage</span>
            <div className="workspace-dashboard__usage-grid">
              <UsageCard icon={FileText} label="Resume analyses" usage={allUsage.resume} to="/pricing" tone="blue" />
              <UsageCard icon={BrainCircuit} label="Mock interviews" usage={allUsage.mock} to="/mock-start" tone="purple" />
              <UsageCard icon={WandSparkles} label="Practice tests" usage={allUsage.practice} to="/practice" tone="green" />
            </div>
          </article>
        )}

        <article className="workspace-dashboard__rail-card">
          <span className="workspace-dashboard__rail-label">Prep lens</span>
          <ul className="workspace-dashboard__rail-list">
            <li>
              <CheckCircle2 size={14} />
              Use the actual title from the role you want.
            </li>
            <li>
              <CheckCircle2 size={14} />
              Add evidence that matches the job description.
            </li>
            <li>
              <CheckCircle2 size={14} />
              Treat the output as a prep roadmap, not a summary.
            </li>
          </ul>
        </article>
      </div>
    );
  }, [allUsage, averageMatchScore, reportsCount, strongestMatches]);

  return (
    <WorkspaceShell
      userName={firstName}
      eyebrow="Workspace"
      title="Build sharper interview plans."
      description="Turn a role brief into a signal-rich prep package: score the fit, expose the gaps, and generate the next steps without forcing the user through a maze of screens."
      actions={
        <>
          <button type="button" className="workspace-dashboard__hero-btn workspace-dashboard__hero-btn--primary" onClick={jumpToWorkspace}>
            Start a new brief
            <ArrowRight size={16} />
          </button>
          <Link to="/practice" className="workspace-dashboard__hero-btn workspace-dashboard__hero-btn--secondary">
            Open practice hub
          </Link>
        </>
      }
      sidebar={rightRail}
      onSignOut={handleLogoutClick}
    >
      <div className="workspace-dashboard" ref={workspaceRef}>
        <SectionCard
          eyebrow="Build the brief"
          title="Tell the app the same things a great hiring manager would want to know."
          description="Use a resume, a written summary, or both. The more concrete the role context, the better the resulting questions, scores, and roadmap."
        >
          <div className="workspace-dashboard__form-grid" ref={formRef}>
            <article className="workspace-dashboard__card workspace-dashboard__card--wide">
              <label className="workspace-dashboard__label">
                <FileText size={16} />
                Job title
                <span className="workspace-dashboard__required">*</span>
              </label>

              <input
                type="text"
                className="workspace-dashboard__input"
                placeholder="Senior React Developer, Product Designer, Backend Engineer..."
                value={jobTitle}
                onChange={(event) => setJobTitle(event.target.value)}
                maxLength={200}
              />

              <div className="workspace-dashboard__hint">{jobTitle.length} / 200</div>
            </article>

            <article className="workspace-dashboard__card">
              <label className="workspace-dashboard__label">
                <Upload size={16} />
                Resume upload
              </label>

              <UploadZone file={pdfFile} onFile={setPdfFile} />
            </article>

            <article className="workspace-dashboard__card">
              <label className="workspace-dashboard__label">
                <UserRound size={16} />
                About you
              </label>

              <textarea
                className="workspace-dashboard__textarea"
                rows={7}
                placeholder="Summarize your background, strengths, wins, and what makes you credible for this role."
                value={selfDesc}
                onChange={(event) => setSelfDesc(event.target.value)}
                maxLength={1000}
              />

              <div className="workspace-dashboard__hint">{selfDesc.length} / 1000</div>
            </article>

            <article className="workspace-dashboard__card workspace-dashboard__card--wide">
              <label className="workspace-dashboard__label">
                <BrainCircuit size={16} />
                Job description
                <span className="workspace-dashboard__required">*</span>
              </label>

              <textarea
                className="workspace-dashboard__textarea workspace-dashboard__textarea--large"
                rows={10}
                placeholder="Paste the real job description here, including responsibilities, seniority, required tools, and any company-specific context."
                value={jobDesc}
                onChange={(event) => setJobDesc(event.target.value)}
                maxLength={3000}
              />

              <div className="workspace-dashboard__hint">{jobDesc.length} / 3000</div>
            </article>
          </div>

          {error && (
            <div className="workspace-dashboard__error" role="alert">
              {error}
            </div>
          )}

          <div className="workspace-dashboard__actions">
            <button className="workspace-dashboard__hero-btn workspace-dashboard__hero-btn--primary" onClick={handleGenerate} disabled={isGenerating}>
              {isGenerating && <span className="workspace-dashboard__spinner" />}
              {isGenerating ? "Building your interview plan" : "Generate interview plan"}
              {!isGenerating && <ArrowRight size={16} />}
            </button>
            <p className="workspace-dashboard__caption">
              We&apos;ll score alignment, spot skill gaps, and generate role-specific practice material.
            </p>
          </div>
        </SectionCard>

        <SectionCard
          eyebrow="Saved briefs"
          title="Recent interview plans"
          description="Open previous work, compare role fit, or pick up where you left off."
          action={
            isReportsLoading ? (
              <span className="workspace-dashboard__status-chip">
                <span className="workspace-dashboard__spinner workspace-dashboard__spinner--dark" />
                Syncing reports
              </span>
            ) : (
              <span className="workspace-dashboard__status-chip">{reportsCount} saved</span>
            )
          }
        >
          {isReportsLoading ? (
            <div className="workspace-dashboard__reports-grid">
              {Array.from({ length: 3 }).map((_, index) => (
                <ReportSkeleton key={index} />
              ))}
            </div>
          ) : reportsCount > 0 ? (
            <div className="workspace-dashboard__reports-grid">
              {reports.map((report) => (
                <ReportCard
                  key={report._id}
                  report={report}
                  onView={handleViewReport}
                  onDeleteClick={handleDeleteRequest}
                  isDeleting={deletingReportId === report._id}
                />
              ))}
            </div>
          ) : (
            <div className="workspace-dashboard__empty-state">
              <LayoutDashboard size={22} />
              <h3>No interview plans yet</h3>
              <p>Your saved reports will appear here once you generate your first brief.</p>
            </div>
          )}
        </SectionCard>
      </div>

      {reportPendingDelete && (
        <div className="workspace-dashboard__modal-backdrop" role="presentation">
          <div className="workspace-dashboard__modal" role="dialog" aria-modal="true" aria-labelledby="delete-report-title">
            <div className="workspace-dashboard__modal-icon" aria-hidden="true">
              <Trash2 size={22} />
            </div>
            <h3 id="delete-report-title">Delete this report?</h3>
            <p>
              This will permanently remove <strong>{reportPendingDelete.jobTitle}</strong> from your saved reports.
            </p>
            <div className="workspace-dashboard__modal-actions">
              <button
                type="button"
                className="workspace-dashboard__hero-btn workspace-dashboard__hero-btn--secondary"
                onClick={handleDeleteCancel}
                disabled={Boolean(deletingReportId)}
              >
                No, keep it
              </button>
              <button
                type="button"
                className="workspace-dashboard__hero-btn workspace-dashboard__hero-btn--danger"
                onClick={handleDeleteConfirm}
                disabled={Boolean(deletingReportId)}
              >
                {deletingReportId ? "Deleting..." : "Yes, delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </WorkspaceShell>
  );
}
