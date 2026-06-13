import { Link } from "react-router"
import {
  ArrowRight,
  CheckCircle2,
  LockKeyhole,
  ShieldCheck,
  Sparkles,
  Target,
  UserRound,
  WandSparkles,
} from "lucide-react"
import ThemeToggle from "../../../../components/ThemeToggle.jsx"
import { authModeTabs } from "./authContent"

const iconMap = {
  arrow: ArrowRight,
  check: CheckCircle2,
  lock: LockKeyhole,
  sparkles: Sparkles,
  shield: ShieldCheck,
  target: Target,
  user: UserRound,
  wand: WandSparkles,
}

function Icon({ name }) {
  const Component = iconMap[name] ?? Sparkles
  return <Component aria-hidden="true" />
}

function MetricCard({ value, label, note }) {
  return (
    <article className="auth-page__metric-card">
      <strong>{value}</strong>
      <span>{label}</span>
      <p>{note}</p>
    </article>
  )
}

function JourneyStep({ number, icon, title, description }) {
  return (
    <li className="auth-page__journey-step">
      <div className="auth-page__journey-step-index">
        <span>{number}</span>
        <Icon name={icon} />
      </div>
      <div className="auth-page__journey-step-copy">
        <strong>{title}</strong>
        <p>{description}</p>
      </div>
    </li>
  )
}

export default function AuthShell({
  mode,
  story,
  panelEyebrow,
  panelTitle,
  panelDescription,
  children,
}) {
  const activeTab = authModeTabs.find((tab) => tab.key === mode)

  return (
    <div className="auth-page">
      <div className="auth-page__ambient auth-page__ambient--one" aria-hidden="true" />
      <div className="auth-page__ambient auth-page__ambient--two" aria-hidden="true" />

      <div className="auth-page__shell">
        <a className="auth-page__skip-link" href="#auth-panel">
          Skip to form
        </a>

        <header className="auth-page__header">
          <Link to="/" className="auth-page__brand" aria-label="Interview Copilot home">
            <span className="auth-page__brand-mark" aria-hidden="true">
              IC
            </span>
            <span className="auth-page__brand-copy">
              <strong>Interview Copilot</strong>
              <small>Briefing-led interview prep</small>
            </span>
          </Link>

          <nav className="auth-page__mode-switch" aria-label="Authentication modes">
            {authModeTabs.map((tab) => {
              const isActive = tab.key === mode

              return (
                <Link
                  key={tab.key}
                  to={tab.to}
                  className={`auth-page__mode-link${isActive ? " auth-page__mode-link--active" : ""}`}
                  aria-current={isActive ? "page" : undefined}
                >
                  {tab.label}
                </Link>
              )
            })}
          </nav>

          <div className="auth-page__utility">
            <ThemeToggle className="auth-page__theme-toggle" />
            <Link to="/" className="auth-page__home-link">
              Back home
            </Link>
          </div>
        </header>

        <main className="auth-page__grid">
          <section className="auth-page__story">
            <span className="auth-page__eyebrow">
              <Sparkles aria-hidden="true" />
              {story.eyebrow}
            </span>

            <h1 className="auth-page__headline">{story.title}</h1>
            <p className="auth-page__lede">{story.description}</p>

            <div className="auth-page__metric-grid">
              {story.metrics.map((metric) => (
                <MetricCard key={metric.label} {...metric} />
              ))}
            </div>

            <section className="auth-page__journey-card" aria-labelledby="auth-journey-title">
              <div className="auth-page__journey-head">
                <span className="auth-page__panel-kicker" id="auth-journey-title">
                  {story.journeyLabel}
                </span>
                <p>Design the page around the next decision, not the whole product.</p>
              </div>

              <ol className="auth-page__journey-list">
                {story.journey.map((step) => (
                  <JourneyStep key={step.number} {...step} />
                ))}
              </ol>
            </section>

            <ul className="auth-page__value-list">
              {story.bullets.map((bullet) => (
                <li key={bullet}>
                  <CheckCircle2 aria-hidden="true" />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="auth-page__panel" id="auth-panel" aria-labelledby="auth-panel-title">
            <div className="auth-page__panel-head">
              <span className="auth-page__panel-kicker">{panelEyebrow ?? activeTab?.label}</span>
              <h2 id="auth-panel-title" className="auth-page__panel-title">
                {panelTitle}
              </h2>
              <p className="auth-page__panel-description">{panelDescription}</p>
            </div>

            {children}
          </section>
        </main>
      </div>
    </div>
  )
}
