import { useMemo } from "react";
import { Link, NavLink } from "react-router";
import {
  BarChart3,
  BookOpenText,
  CalendarRange,
  CreditCard,
  FileText,
  Gauge,
  LayoutDashboard,
  LogOut,
  PlayCircle,
  Sparkles,
  ShieldCheck,
  Target,
  WandSparkles,
} from "lucide-react";
import ThemeToggle from "../ThemeToggle.jsx";
import "../layout/workspace-shell.scss";

const navigationGroups = [
  {
    label: "Workspace",
    items: [
      { to: "/workspace", label: "Dashboard", hint: "Brief generator and saved reports", icon: LayoutDashboard, end: true },
      { to: "/interview", label: "Saved briefs", hint: "Detailed report views", icon: FileText, exact: false },
      { to: "/pricing", label: "Billing", hint: "Plans and usage", icon: CreditCard, exact: false },
    ],
  },
  {
    label: "Practice",
    items: [
      { to: "/practice", label: "Practice hub", hint: "Generate role-specific tests", icon: Sparkles, end: true },
      { to: "/mock-start", label: "Mock interview", hint: "Resume or company mode", icon: PlayCircle, exact: false },
      { to: "/mock-progress", label: "Progress", hint: "Session history and score trends", icon: BarChart3, exact: false },
    ],
  },
  {
    label: "Roadmap",
    items: [
      { to: "/skill-assessment", label: "Assessment", hint: "Baseline your current skill", icon: ShieldCheck, exact: false },
      { to: "/my-plan", label: "My plan", hint: "30-day preparation roadmap", icon: CalendarRange, exact: false },
      { to: "/readiness", label: "Readiness", hint: "Company-specific scorecard", icon: Gauge, exact: false },
    ],
  },
];

const quickLinks = [
  { to: "/workspace", label: "Workspace" },
  { to: "/practice", label: "Practice" },
  { to: "/mock-start", label: "Mock" },
  { to: "/skill-assessment", label: "Assessment" },
];

const iconMap = {
  LayoutDashboard,
  FileText,
  CreditCard,
  Sparkles,
  PlayCircle,
  BarChart3,
  ShieldCheck,
  CalendarRange,
  Gauge,
  BookOpenText,
  WandSparkles,
  Target,
};

function ShellIcon({ icon: Icon }) {
  return Icon ? <Icon aria-hidden="true" /> : <BookOpenText aria-hidden="true" />;
}

function NavigationLink({ item, compact = false }) {
  const { icon, label, hint, to, end, exact } = item;
  const linkEnd = typeof end === "boolean" ? end : Boolean(exact);

  return (
    <NavLink
      to={to}
      end={linkEnd}
      className={({ isActive }) =>
        `workspace-shell__nav-link${isActive ? " workspace-shell__nav-link--active" : ""}${compact ? " workspace-shell__nav-link--compact" : ""}`
      }
    >
      <span className="workspace-shell__nav-icon" aria-hidden="true">
        <ShellIcon icon={icon} />
      </span>
      <span className="workspace-shell__nav-copy">
        <strong>{label}</strong>
        <span>{hint}</span>
      </span>
    </NavLink>
  );
}

function SectionGroup({ label, items, compact = false }) {
  return (
    <section className="workspace-shell__nav-group" aria-label={label}>
      <span className="workspace-shell__nav-group-label">{label}</span>
      <div className="workspace-shell__nav-group-list">
        {items.map((item) => (
          <NavigationLink key={item.to} item={item} compact={compact} />
        ))}
      </div>
    </section>
  );
}

export default function WorkspaceShell({
  userName = "User",
  eyebrow,
  title,
  description,
  actions,
  sidebar,
  children,
  onSignOut,
  compact = false,
  pageHead = false,
  className = "",
}) {
  const initials = useMemo(() => {
    const parts = `${userName || "User"}`.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "IC";
    return parts
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  }, [userName]);

  return (
    <div className={`workspace-shell${compact ? " workspace-shell--compact" : ""} ${className}`.trim()}>
      <div className="workspace-shell__ambient workspace-shell__ambient--one" aria-hidden="true" />
      <div className="workspace-shell__ambient workspace-shell__ambient--two" aria-hidden="true" />

      <header className="workspace-shell__topbar">
        <Link to="/workspace" className="workspace-shell__brand" aria-label="Interview Copilot dashboard">
          <span className="workspace-shell__brand-mark" aria-hidden="true">
            IC
          </span>
          <span className="workspace-shell__brand-copy">
            <strong>Interview Copilot</strong>
            <small>Briefing-led interview prep</small>
          </span>
        </Link>

        <nav className="workspace-shell__quick-nav" aria-label="Quick links">
          {quickLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/workspace" || item.to === "/practice"}
              className={({ isActive }) =>
                `workspace-shell__quick-link${isActive ? " workspace-shell__quick-link--active" : ""}`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="workspace-shell__utility">
          <ThemeToggle className="workspace-shell__theme-toggle" />
          <div className="workspace-shell__profile">
            <span className="workspace-shell__profile-avatar">{initials}</span>
            <span className="workspace-shell__profile-copy">
              <strong>{userName}</strong>
              <small>Workspace member</small>
            </span>
          </div>
          {onSignOut && (
            <button type="button" className="workspace-shell__ghost-btn" onClick={onSignOut}>
              <LogOut size={16} aria-hidden="true" />
              Sign out
            </button>
          )}
        </div>
      </header>

      <div className="workspace-shell__body">
        {!compact && (
          <aside className="workspace-shell__sidebar">
            <div className="workspace-shell__hero-card">
              {eyebrow && <span className="workspace-shell__eyebrow">{eyebrow}</span>}
              {title && <h1>{title}</h1>}
              {description && <p>{description}</p>}
              {actions && <div className="workspace-shell__hero-actions">{actions}</div>}
            </div>

            <div className="workspace-shell__sidebar-stack">
              {navigationGroups.map((group) => (
                <SectionGroup key={group.label} label={group.label} items={group.items} />
              ))}
            </div>
          </aside>
        )}

        <main className={`workspace-shell__main${compact ? " workspace-shell__main--compact" : ""}`}>
          {(compact || !pageHead || !eyebrow || !title) ? null : (
            <section className="workspace-shell__page-head">
              <div className="workspace-shell__page-copy">
                <span className="workspace-shell__eyebrow">{eyebrow}</span>
                <h2>{title}</h2>
                {description && <p>{description}</p>}
              </div>
              {actions && <div className="workspace-shell__page-actions">{actions}</div>}
            </section>
          )}

          <div className={`workspace-shell__content ${className}`.trim()}>{children}</div>
        </main>

        {sidebar && (
          <aside className={`workspace-shell__rail${compact ? " workspace-shell__rail--compact" : ""}`}>
            {sidebar}
          </aside>
        )}
      </div>

      <nav className="workspace-shell__mobile-nav" aria-label="Primary">
        {navigationGroups.flatMap((group) => group.items).map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `workspace-shell__mobile-link${isActive ? " workspace-shell__mobile-link--active" : ""}`
            }
          >
            <ShellIcon icon={item.icon} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
