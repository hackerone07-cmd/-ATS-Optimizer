import { useState, useRef } from "react";
import { useNavigate, Link } from "react-router";
import { startInterview, startResumeInterview } from "../services/mockInterview.api";
import WorkspaceShell from "../../../components/layout/WorkspaceShell.jsx";
import { useAuth } from "../hooks/useAuth";
import "../style/MockStart.scss";

const COMPANIES = [
  { id: "tcs-nqt", name: "TCS NQT", desc: "Aptitude, coding, verbal" },
  { id: "infosys-infytq", name: "Infosys InfyTQ", desc: "Java, Python, DBMS" },
  { id: "wipro-wilp", name: "Wipro WILP", desc: "Full stack, problem solving" },
  { id: "amazon", name: "Amazon SDE", desc: "DSA, system design, leadership" },
  { id: "flipkart", name: "Flipkart SDE", desc: "DSA, product sense, scalability" },
  { id: "general", name: "General", desc: "Mixed technical and behavioral" },
];

const TABS = [
  { id: "resume", label: "Resume Mode" },
  { id: "targeted", label: "Targeted Mode" },
];

export default function MockStart() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("resume");
  const [selected, setSelected] = useState("general");
  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [resumeFile, setResumeFile] = useState(null);
  const [resumeFileName, setResumeFileName] = useState("");
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileSelect = (file) => {
    if (!file) return;
    if (file.type !== "application/pdf") {
      setError("Please upload a PDF file");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("File size must be under 5MB");
      return;
    }
    setResumeFile(file);
    setResumeFileName(file.name);
    setError("");
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    handleFileSelect(file);
  };

  const handleResumeStart = async () => {
    if (!resumeFile) {
      setError("Please upload your resume first");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const data = await startResumeInterview({ file: resumeFile, role: role.trim() || "Software Developer" });
      navigate(`/mock-interview/${data.data.sessionId}`);
    } catch (err) {
      setError(err?.message || "Failed to start interview");
    } finally {
      setLoading(false);
    }
  };

  const handleCompanyStart = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await startInterview({ company: selected, role: role.trim() || "General" });
      navigate(`/mock-interview/${data.data.sessionId}`);
    } catch (err) {
      setError(err?.message || "Failed to start interview");
    } finally {
      setLoading(false);
    }
  };

  const rail = (
    <div className="mock-start__rail-stack">
      <article className="mock-start__rail-card">
        <span className="mock-start__rail-label">Why this split</span>
        <ul className="mock-start__rail-list">
          <li>Resume mode pulls questions from your experience.</li>
          <li>Targeted mode narrows the session to a specific company pack.</li>
          <li>Both routes keep the same scoring and review loop.</li>
        </ul>
      </article>

      <article className="mock-start__rail-card">
        <span className="mock-start__rail-label">Next step</span>
        <Link to="/mock-progress" className="mock-start__rail-link">
          Review previous sessions
        </Link>
      </article>
    </div>
  );

  return (
    <WorkspaceShell
      userName={user?.username || "Member"}
      eyebrow="Mock interview"
      title="Choose the right rehearsal mode."
      description="Run the session from your resume or bias it toward a company pack. The rest of the scoring loop stays the same."
      actions={<Link to="/workspace" className="mock-start__back-link">Dashboard</Link>}
      sidebar={rail}
      compact={false}
    >
      <main id="mock-start-content" className="mock-start__main">
        <div className="mock-start__tabs" role="tablist" aria-label="Interview mode">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              className={`mock-start__tab${activeTab === tab.id ? " mock-start__tab--active" : ""}`}
              onClick={() => { setActiveTab(tab.id); setError(""); }}
              role="tab"
              aria-selected={activeTab === tab.id}
              aria-controls={`panel-${tab.id}`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === "resume" && (
          <div id="panel-resume" role="tabpanel" className="mock-start__panel">
            <div className="mock-start__panel-header">
              <h2>Resume mode</h2>
              <span className="mock-start__badge">Beta</span>
            </div>
            <p className="mock-start__panel-desc">
              Upload your resume and get interview questions based on your actual experience, projects, and skills.
            </p>

            <div
              className={`mock-start__upload${isDragOver ? " mock-start__upload--drag" : ""}${resumeFile ? " mock-start__upload--has-file" : ""}`}
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
              onDragLeave={() => setIsDragOver(false)}
              onDrop={handleDrop}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf"
                className="sr-only"
                onChange={(e) => handleFileSelect(e.target.files?.[0])}
              />
              <div className={`mock-start__upload-icon${resumeFile ? " mock-start__upload-icon--done" : ""}`}>
                {resumeFile ? (
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : (
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </div>
              {resumeFile ? (
                <>
                  <span className="mock-start__upload-name">{resumeFileName}</span>
                  <span className="mock-start__upload-change">Click to change file</span>
                </>
              ) : (
                <>
                  <span className="mock-start__upload-label">Upload resume</span>
                  <span className="mock-start__upload-hint">PDF files only (max 5MB)</span>
                </>
              )}
            </div>

            <div className="mock-start__role">
              <label htmlFor="resume-role">Target role (optional)</label>
              <input
                id="resume-role"
                type="text"
                placeholder="e.g. Software Developer, Data Analyst"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              />
            </div>

            {error && (
              <div className="mock-start__error" role="alert">
                {error}
              </div>
            )}

            <button
              className="mock-start__btn"
              disabled={loading || !resumeFile}
              onClick={handleResumeStart}
            >
              {loading ? "Generating questions..." : "Start resume-based interview"}
            </button>
          </div>
        )}

        {activeTab === "targeted" && (
          <div id="panel-targeted" role="tabpanel" className="mock-start__panel">
            <div className="mock-start__panel-header">
              <h2>Company-based mock</h2>
            </div>
            <p className="mock-start__panel-desc">
              Choose a company to tailor your mock interview. Each pack focuses on the skills that company values most.
            </p>

            <div className="mock-start__grid" role="radiogroup" aria-label="Company selection">
              {COMPANIES.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setSelected(c.id)}
                  role="radio"
                  aria-checked={selected === c.id}
                  aria-label={`${c.name}: ${c.desc}`}
                  className={`mock-start__card${selected === c.id ? " mock-start__card--selected" : ""}`}
                >
                  <span className="mock-start__card-name">{c.name}</span>
                  <span className="mock-start__card-desc">{c.desc}</span>
                </button>
              ))}
            </div>

            <div className="mock-start__role">
              <label htmlFor="targeted-role">Role (optional)</label>
              <input
                id="targeted-role"
                type="text"
                placeholder="e.g. Software Developer, Data Analyst"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              />
            </div>

            {error && (
              <div className="mock-start__error" role="alert">
                {error}
              </div>
            )}

            <button
              className="mock-start__btn"
              disabled={loading}
              onClick={handleCompanyStart}
            >
              {loading ? "Starting..." : "Start interview"}
            </button>
          </div>
        )}
      </main>
    </WorkspaceShell>
  );
}
