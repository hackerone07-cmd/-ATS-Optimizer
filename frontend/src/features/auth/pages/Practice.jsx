import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router";
import { useAuth } from "../hooks/useAuth";
import { generatePracticeTest, getPracticeUsage } from "../services/practice.api";
import WorkspaceShell from "../../../components/layout/WorkspaceShell.jsx";
import "../style/Practice.scss";

const TABS = [
  { id: "company", label: "Company Tests", icon: "🏢" },
  { id: "system_design", label: "System Design", icon: "⚡" },
  { id: "frontend", label: "Frontend", icon: "🎨" },
  { id: "backend", label: "Backend", icon: "⚙️" },
  { id: "core", label: "Core Subjects", icon: "📚" },
];

const COMPANIES = [
  { id: "google", name: "Google", category: "BIG TECH", icon: "🔍" },
  { id: "microsoft", name: "Microsoft", category: "BIG TECH", icon: "🪟" },
  { id: "amazon", name: "Amazon", category: "BIG TECH", icon: "📦" },
  { id: "meta", name: "Meta", category: "BIG TECH", icon: "🌐" },
  { id: "mckinsey", name: "McKinsey", category: "CONSULTING", icon: "📊" },
  { id: "bcg", name: "BCG", category: "CONSULTING", icon: "🏛" },
  { id: "accenture", name: "Accenture", category: "CONSULTING", icon: "⚡" },
  { id: "goldman", name: "Goldman Sachs", category: "FINANCE", icon: "💰" },
  { id: "jpmorgan", name: "JPMorgan", category: "FINANCE", icon: "🏦" },
  { id: "citi", name: "Citi", category: "FINANCE", icon: "🔵" },
  { id: "unilever", name: "Unilever", category: "FMCG", icon: "🧴" },
  { id: "pg", name: "P&G", category: "FMCG", icon: "🏭" },
];

const ROLES = [
  {
    id: "swe",
    name: "Software Engineering",
    description: "Core CS: DSA, algorithms, system design, OOP, and problem-solving.",
    tags: ["DSA", "OS", "DBMS", "System Design", "Algorithms"],
  },
  {
    id: "fsd",
    name: "Full Stack Development",
    description: "Frontend + backend: React, Node.js, REST APIs, SQL/NoSQL, MERN stack.",
    tags: ["React", "Node.js", "REST APIs", "SQL/NoSQL", "MERN"],
  },
  {
    id: "data_scientist",
    name: "Data Science / ML",
    description: "Statistics, ML algorithms, data pipelines, model evaluation, Python/R.",
    tags: ["Python", "ML", "Statistics", "TensorFlow", "SQL"],
  },
  {
    id: "devops",
    name: "DevOps / SRE",
    description: "CI/CD, cloud infrastructure, monitoring, containerization, IaC.",
    tags: ["Docker", "K8s", "AWS", "Terraform", "CI/CD"],
  },
];

const SYSTEM_DESIGN_TOPICS = [
  {
    id: "scalability",
    name: "Scalability & Load Balancing",
    description: "Design systems that scale horizontally and vertically. Load balancers, CDN, rate limiting, auto-scaling.",
    tags: ["Load Balancers", "CDN", "Rate Limiting", "Auto-scaling", "HAProxy"],
    icon: "⚖️",
  },
  {
    id: "caching",
    name: "Caching & Storage Architecture",
    description: "In-memory caching (Redis, Memcached), cache invalidation, write-through vs write-back, read replicas.",
    tags: ["Redis", "Memcached", "Cache Invalidation", "Write-Through", "Read Replicas"],
    icon: "⚡",
  },
  {
    id: "distributed",
    name: "Distributed Systems & Microservices",
    description: "CAP theorem, eventual consistency, service mesh, gRPC, Kafka, event-driven architecture.",
    tags: ["CAP Theorem", "Kafka", "gRPC", "Docker/K8s", "Event-Driven"],
    icon: "🌐",
  },
  {
    id: "database",
    name: "Database Design & Sharding",
    description: "Horizontal sharding, consistent hashing, database replication, CQRS pattern, polyglot persistence.",
    tags: ["Sharding", "Consistent Hashing", "Replication", "CQRS", "Polyglot"],
    icon: "🗄️",
  },
  {
    id: "api",
    name: "API Design & Communication",
    description: "RESTful API design, GraphQL vs REST, API versioning, rate limiting, gateway patterns.",
    tags: ["REST", "GraphQL", "API Gateway", "Versioning", "gRPC"],
    icon: "🔌",
  },
  {
    id: "full_system",
    name: "Full System Design Interview",
    description: "End-to-end scenario design: Twitter, YouTube, Uber, WhatsApp, URL shortener, ride sharing.",
    tags: ["URL Shortener", "Chat System", "News Feed", "Video Streaming", "Maps"],
    icon: "🏗️",
  },
];

const FRONTEND_TOPICS = [
  {
    id: "react",
    name: "React & Component Architecture",
    description: "Hooks, context, rendering optimization, component patterns, React 19+ features.",
    tags: ["Hooks", "Context", "RSC", "Suspense", "Concurrent"],
    icon: "⚛️",
  },
  {
    id: "javascript",
    name: "JavaScript Fundamentals",
    description: "Closures, prototypes, event loop, async/await, ES modules, weak references.",
    tags: ["Closures", "Prototypes", "Event Loop", "ES2024", "Modules"],
    icon: "📜",
  },
  {
    id: "css",
    name: "CSS & Layout Systems",
    description: "Flexbox, Grid, container queries, cascade layers, custom properties, animations.",
    tags: ["Flexbox", "Grid", "Container Queries", "Animations", "Tailwind"],
    icon: "🎨",
  },
  {
    id: "testing_fe",
    name: "Frontend Testing",
    description: "Unit testing, integration testing, E2E testing, visual regression, performance testing.",
    tags: ["Jest", "Vitest", "Cypress", "Playwright", "MSW"],
    icon: "🧪",
  },
  {
    id: "perf",
    name: "Performance Optimization",
    description: "Core Web Vitals, lazy loading, code splitting, bundle analysis, caching strategies.",
    tags: ["LCP", "FID", "CLS", "Tree Shaking", "CDN"],
    icon: "🚀",
  },
  {
    id: "ts",
    name: "TypeScript & Type Systems",
    description: "Generics, conditional types, mapped types, type narrowing, declaration files.",
    tags: ["Generics", "Utility Types", "Discriminated Unions", "Zod", "Infer"],
    icon: "🔷",
  },
];

const BACKEND_TOPICS = [
  {
    id: "api_design",
    name: "REST API Design & Patterns",
    description: "Resource modeling, pagination, versioning, HATEOAS, OpenAPI spec, rate limiting.",
    tags: ["REST", "Pagination", "HATEOAS", "OpenAPI", "Rate Limiting"],
    icon: "🔌",
  },
  {
    id: "auth",
    name: "Authentication & Authorization",
    description: "JWT, OAuth 2.0, RBAC, session management, SSO, MFA, OIDC.",
    tags: ["JWT", "OAuth", "RBAC", "MFA", "Session"],
    icon: "🔐",
  },
  {
    id: "db_backend",
    name: "Database Design & Optimization",
    description: "Normalization, indexing, query optimization, migrations, connection pooling.",
    tags: ["Indexing", "Joins", "Migrations", "Pooling", "N+1"],
    icon: "🗄️",
  },
  {
    id: "queues",
    name: "Message Queues & Async Processing",
    description: "RabbitMQ, Kafka, pub/sub, job scheduling, dead letter queues, retry logic.",
    tags: ["Kafka", "RabbitMQ", "Pub/Sub", "Workers", "Retry"],
    icon: "📬",
  },
  {
    id: "security",
    name: "Security & OWASP Top 10",
    description: "SQL injection, XSS, CSRF, SSRF, dependency scanning, secrets management.",
    tags: ["SQLi", "XSS", "CSRF", "SSRF", "OWASP"],
    icon: "🛡️",
  },
  {
    id: "microservices_be",
    name: "Microservices Architecture",
    description: "Service decomposition, inter-service communication, data consistency, observability.",
    tags: ["gRPC", "Saga", "Circuit Breaker", "Tracing", "CORS"],
    icon: "🏗️",
  },
];

const CORE_SUBJECTS = [
  {
    id: "os",
    name: "Operating Systems",
    description: "Processes, threads, memory management, scheduling, deadlocks, virtual memory.",
    tags: ["Process Management", "Thread Concurrency", "Deadlock", "Memory Management", "CPU Scheduling", "Virtual Memory"],
    icon: "⚙️",
    badge: "CSE CORE",
  },
  {
    id: "dbms",
    name: "Database Management",
    description: "SQL, transactions, normalization, indexing, ACID properties, query optimization.",
    tags: ["SQL Queries", "Normalization", "Indexing", "ACID Properties", "Transaction Isolation", "Joins"],
    icon: "🗄️",
    badge: "CSE CORE",
  },
  {
    id: "oop",
    name: "Object-Oriented Programming",
    description: "Principles, patterns & design. SOLID, design patterns, abstraction layers.",
    tags: ["Encapsulation", "Inheritance", "Polymorphism", "Abstraction", "Design Patterns", "SOLID Principles"],
    icon: "🧩",
    badge: "CSE CORE",
  },
  {
    id: "cn",
    name: "Computer Networks",
    description: "Protocols, routing & security. OSI model, TCP/IP, HTTP, DNS.",
    tags: ["OSI Model", "TCP/IP", "HTTP/HTTPS", "TCP vs UDP", "DNS & DHCP", "Routing"],
    icon: "🌐",
    badge: "CSE CORE",
  },
  {
    id: "dsa",
    name: "Data Structures & Algorithms",
    description: "Arrays, trees, graphs, dynamic programming, sorting, searching, complexity analysis.",
    tags: ["Arrays", "Trees", "Graphs", "DP", "Sorting", "Recursion"],
    icon: "📊",
    badge: "CSE CORE",
  },
  {
    id: "compiler",
    name: "Compiler Design",
    description: "Lexical analysis, parsing, syntax trees, code optimization, code generation.",
    tags: ["Lexical Analysis", "Parsing", "AST", "Type Checking", "Optimization"],
    icon: "🔧",
    badge: "CSE CORE",
  },
];

const ArrowIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
);

const LockIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

function UsageBanner({ usage }) {
  if (!usage || usage.isPaid) return null;

  const remaining = typeof usage.remaining === "number" ? usage.remaining : 0;
  const used = usage.used || 0;
  const limit = typeof usage.limit === "number" ? usage.limit : 3;
  const exhausted = remaining <= 0;

  return (
    <div className={`practice-page__usage${exhausted ? " practice-page__usage--exhausted" : ""}`}>
      <div className="practice-page__usage-left">
        <div className="practice-page__usage-icon">
          {exhausted ? <LockIcon /> : (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          )}
        </div>
        <div className="practice-page__usage-text">
          {exhausted ? (
            <>
              <strong>0 free tests remaining</strong>
              <span>You've used all 3 free practice tests this month.</span>
            </>
          ) : (
            <>
              <strong>{remaining} free test{remaining !== 1 ? "s" : ""} remaining</strong>
              <span>{used} of {limit} free tests used this month</span>
            </>
          )}
        </div>
      </div>
      {exhausted && (
        <Link to="/pricing" className="practice-page__usage-upgrade">
          Upgrade to Pro
          <ArrowIcon />
        </Link>
      )}
      {!exhausted && (
        <div className="practice-page__usage-bar">
          <div
            className="practice-page__usage-fill"
            style={{ width: `${(used / limit) * 100}%` }}
          />
        </div>
      )}
    </div>
  );
}

function CompanyTestsTab({ selectedCompany, setSelectedCompany, selectedRole, setSelectedRole }) {
  return (
    <>
      <span className="practice-page__section-label">Select Company</span>
      <div className="practice-page__company-grid">
        {COMPANIES.map((company) => (
          <div
            key={company.id}
            className={`practice-page__company-card${selectedCompany === company.id ? " practice-page__company-card--selected" : ""}`}
            onClick={() => setSelectedCompany(company.id)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === "Enter" && setSelectedCompany(company.id)}
          >
            <div className="practice-page__company-icon">{company.icon}</div>
            <div className="practice-page__company-info">
              <span className="practice-page__company-name">{company.name}</span>
              <span className="practice-page__company-category">{company.category}</span>
            </div>
          </div>
        ))}
      </div>

      <span className="practice-page__section-label">Select Role</span>
      <div className="practice-page__role-grid">
        {ROLES.map((role) => (
          <div
            key={role.id}
            className={`practice-page__role-card${selectedRole === role.id ? " practice-page__role-card--selected" : ""}`}
            onClick={() => setSelectedRole(role.id)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === "Enter" && setSelectedRole(role.id)}
          >
            <div className="practice-page__role-name">{role.name}</div>
            <div className="practice-page__role-desc">{role.description}</div>
            <div className="practice-page__role-tags">
              {role.tags.map((tag) => (
                <span key={tag} className="practice-page__role-tag">{tag}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

function TopicGridTab({ topics, selectedTopic, setSelectedTopic }) {
  return (
    <div className="practice-page__topic-grid">
      {topics.map((topic) => (
        <div
          key={topic.id}
          className={`practice-page__topic-card${selectedTopic === topic.id ? " practice-page__topic-card--selected" : ""}`}
          onClick={() => setSelectedTopic(topic.id)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === "Enter" && setSelectedTopic(topic.id)}
        >
          <div className="practice-page__topic-header">
            <span className="practice-page__topic-icon">{topic.icon}</span>
            {topic.badge && <span className="practice-page__topic-badge">{topic.badge}</span>}
          </div>
          <div className="practice-page__topic-name">{topic.name}</div>
          <div className="practice-page__topic-desc">{topic.description}</div>
          <div className="practice-page__topic-tags">
            {topic.tags.map((tag) => (
              <span key={tag} className="practice-page__topic-tag">{tag}</span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Practice() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("company");
  const [selectedCompany, setSelectedCompany] = useState("");
  const [selectedRole, setSelectedRole] = useState("");
  const [selectedTopic, setSelectedTopic] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [usage, setUsage] = useState(null);

  useEffect(() => {
    if (!user) return;
    getPracticeUsage()
      .then((res) => setUsage(res.data || res))
      .catch(() => {});
  }, [user]);

  const canGenerate = () => {
    if (loading) return false;
    if (usage && !usage.isPaid && usage.remaining <= 0) return false;
    if (activeTab === "company") return selectedCompany && selectedRole;
    return selectedTopic;
  };

  const getSelectedInfo = () => {
    if (activeTab === "company") {
      const company = COMPANIES.find((c) => c.id === selectedCompany);
      const role = ROLES.find((r) => r.id === selectedRole);
      return { topic: `${company?.name || ""} ${role?.name || ""}`.trim(), role: role?.name || "General" };
    }

    const topicMap = {
      system_design: SYSTEM_DESIGN_TOPICS,
      frontend: FRONTEND_TOPICS,
      backend: BACKEND_TOPICS,
      core: CORE_SUBJECTS,
    };
    const topic = (topicMap[activeTab] || []).find((t) => t.id === selectedTopic);
    return { topic: topic?.name || "", role: "" };
  };

  const handleGenerate = async () => {
    if (!canGenerate()) return;

    if (!user) {
      navigate("/login");
      return;
    }

    if (usage && !usage.isPaid && usage.remaining <= 0) {
      navigate("/pricing");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const info = getSelectedInfo();
      const result = await generatePracticeTest({
        category: activeTab,
        topic: info.topic,
        role: info.role || "General",
        numQuestions: 15,
      });

      const data = result.data || result;
      navigate("/practice/test", {
        state: {
          test: data,
          category: activeTab,
          topic: info.topic,
        },
      });
    } catch (err) {
      const msg = err?.message || err?.userMessage || "Failed to generate test. Please try again.";
      if (msg.toLowerCase().includes("all 3 free") || err?.statusCode === 403) {
        navigate("/pricing");
        return;
      }
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const getTabIcon = (tabId) => {
    const icons = {
      company: (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
          <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
        </svg>
      ),
      system_design: (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
        </svg>
      ),
      frontend: (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <circle cx="12" cy="12" r="4" />
          <line x1="21.17" y1="8" x2="12" y2="8" />
          <line x1="3.95" y1="6.06" x2="8.54" y2="14" />
          <line x1="10.88" y1="21.94" x2="15.46" y2="14" />
        </svg>
      ),
      backend: (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
      ),
      core: (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        </svg>
      ),
    };
    return icons[tabId] || null;
  };

  const rail = (
    <div className="practice-page__rail-stack">
      <UsageBanner usage={usage} />

      <article className="practice-page__rail-card">
        <span className="practice-page__rail-label">How it works</span>
        <ul className="practice-page__rail-list">
          <li>
            <ArrowIcon />
            Pick the shape of interview you want to rehearse.
          </li>
          <li>
            <ArrowIcon />
            Select the company or topic that should drive the questions.
          </li>
          <li>
            <ArrowIcon />
            Generate the test and move straight into review mode.
          </li>
        </ul>
      </article>
    </div>
  );

  return (
    <WorkspaceShell
      userName={user?.username || "Member"}
      eyebrow="Practice hub"
      title="Generate focused tests for the interview you’re actually preparing for."
      description="Choose the shape of the challenge, then let the app generate a test that reflects the company, topic, or role you care about most."
      actions={
        <Link to="/mock-progress" className="practice-page__top-link">
          View progress
          <ArrowIcon />
        </Link>
      }
      sidebar={rail}
    >
      <div className="practice-page">
        <div className="practice-page__tabs">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              className={`practice-page__tab${activeTab === tab.id ? " practice-page__tab--active" : ""}`}
              onClick={() => {
                setActiveTab(tab.id);
                setSelectedCompany("");
                setSelectedRole("");
                setSelectedTopic("");
                setError("");
              }}
            >
              {getTabIcon(tab.id)}
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === "company" && (
          <CompanyTestsTab
            selectedCompany={selectedCompany}
            setSelectedCompany={setSelectedCompany}
            selectedRole={selectedRole}
            setSelectedRole={setSelectedRole}
          />
        )}

        {activeTab === "system_design" && (
          <TopicGridTab
            topics={SYSTEM_DESIGN_TOPICS}
            selectedTopic={selectedTopic}
            setSelectedTopic={setSelectedTopic}
          />
        )}

        {activeTab === "frontend" && (
          <TopicGridTab
            topics={FRONTEND_TOPICS}
            selectedTopic={selectedTopic}
            setSelectedTopic={setSelectedTopic}
          />
        )}

        {activeTab === "backend" && (
          <TopicGridTab
            topics={BACKEND_TOPICS}
            selectedTopic={selectedTopic}
            setSelectedTopic={setSelectedTopic}
          />
        )}

        {activeTab === "core" && (
          <TopicGridTab
            topics={CORE_SUBJECTS}
            selectedTopic={selectedTopic}
            setSelectedTopic={setSelectedTopic}
          />
        )}

        {error && <div className="practice-page__error">{error}</div>}

        <div className="practice-page__actions">
          {usage && !usage.isPaid && usage.remaining <= 0 ? (
            <Link
              to="/pricing"
              className="practice-page__btn-generate"
              style={{ textDecoration: "none", textAlign: "center" }}
            >
              Upgrade to Pro for Unlimited Tests
              <ArrowIcon />
            </Link>
          ) : (
            <button
              className="practice-page__btn-generate"
              disabled={!canGenerate()}
              onClick={handleGenerate}
            >
              {loading && <span className="practice-page__spinner" />}
              {loading ? "Generating Test..." : "Generate Practice Test"}
              {!loading && <ArrowIcon />}
            </button>
          )}
        </div>
      </div>
    </WorkspaceShell>
  );
}
