import { Link } from "react-router"
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  Clock3,
  Compass,
  ShieldCheck,
  Sparkles,
  Target,
  WandSparkles,
} from "lucide-react"
import ThemeToggle from "../../../../components/ThemeToggle.jsx"
import {
  ctaHighlights,
  evidenceCards,
  heroStats,
  landingNavItems,
  operatingSteps,
  signalRows,
  valuePoints,
} from "./landingContent.js"

const iconMap = {
  arrowUp: ArrowUpRight,
  chart: BarChart3,
  clock: Clock3,
  compass: Compass,
  shield: ShieldCheck,
  sparkles: Sparkles,
  target: Target,
  wand: WandSparkles,
}

function Icon({ name }) {
  const Component = iconMap[name] ?? Sparkles
  return <Component aria-hidden="true" />
}

function SectionHeading({ eyebrow, title, description }) {
  return (
    <div className="landing-page__section-head">
      <span className="landing-page__section-eyebrow">{eyebrow}</span>
      <h2 className="landing-page__section-title">{title}</h2>
      <p className="landing-page__section-description">{description}</p>
    </div>
  )
}

function StatCard({ value, label, note }) {
  return (
    <article className="landing-page__stat-card">
      <strong>{value}</strong>
      <span>{label}</span>
      <p>{note}</p>
    </article>
  )
}

function StepCard({ number, icon, title, description, highlight }) {
  return (
    <article className="landing-page__step-card">
      <div className="landing-page__step-card-top">
        <span className="landing-page__step-number">{number}</span>
        <span className="landing-page__step-icon">
          <Icon name={icon} />
        </span>
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      <div className="landing-page__step-highlight">{highlight}</div>
    </article>
  )
}

function ProofCard({ icon, title, value, note }) {
  return (
    <article className="landing-page__proof-card">
      <span className="landing-page__proof-icon">
        <Icon name={icon} />
      </span>
      <strong className="landing-page__proof-value">{value}</strong>
      <h3 className="landing-page__proof-title">{title}</h3>
      <p className="landing-page__proof-note">{note}</p>
    </article>
  )
}

export default function LandingExperience() {
  return (
    <div className="landing-page">
      <div className="landing-page__ambient landing-page__ambient--one" aria-hidden="true" />
      <div className="landing-page__ambient landing-page__ambient--two" aria-hidden="true" />

      <div className="landing-page__shell">
        <a className="landing-page__skip-link" href="#brief">
          Skip to content
        </a>

        <header className="landing-page__header">
          <Link to="/" className="landing-page__brand" aria-label="Interview Copilot home">
            <span className="landing-page__brand-mark" aria-hidden="true">
              IC
            </span>
            <span className="landing-page__brand-copy">
              <strong>Interview Copilot</strong>
              <small>Briefing-led interview prep</small>
            </span>
          </Link>

          <nav className="landing-page__nav" aria-label="Primary">
            <ul className="landing-page__nav-list">
              {landingNavItems.map((item) => (
                <li key={item.href}>
                  <a className="landing-page__nav-link" href={item.href}>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="landing-page__header-actions">
            <ThemeToggle className="landing-page__theme-toggle" />
            <Link className="landing-page__button landing-page__button--ghost" to="/login">
              Sign in
            </Link>
            <Link className="landing-page__button landing-page__button--primary" to="/register">
              Create workspace
              <ArrowRight aria-hidden="true" />
            </Link>
          </div>
        </header>

        <main className="landing-page__main">
          <section className="landing-page__hero" id="brief">
            <div className="landing-page__hero-copy">
              <span className="landing-page__eyebrow">
                <Sparkles aria-hidden="true" />
                Briefing room
              </span>

              <h1 className="landing-page__headline">
                Interview prep should tell you what to do next,
                <span>not just what to read.</span>
              </h1>

              <p className="landing-page__lede">
                We start with the role signal, collapse the noise, and turn every session into a clear prep route
                instead of another dashboard full of features.
              </p>

              <div className="landing-page__hero-actions">
                <Link className="landing-page__button landing-page__button--primary" to="/register">
                  Create workspace
                  <ArrowRight aria-hidden="true" />
                </Link>
                <Link className="landing-page__button landing-page__button--secondary" to="/login">
                  Sign in
                </Link>
                <a className="landing-page__button landing-page__button--ghost" href="#system">
                  Explore the system
                </a>
              </div>

              <div className="landing-page__stat-grid" aria-label="Product outcomes">
                {heroStats.map((stat) => (
                  <StatCard key={stat.label} {...stat} />
                ))}
              </div>

              <ul className="landing-page__value-list" aria-label="Why this layout works">
                {valuePoints.map((point) => (
                  <li key={point}>
                    <CheckCircle2 aria-hidden="true" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="landing-page__visual">
              <article className="landing-page__signal-board">
                <div className="landing-page__signal-board-head">
                  <div>
                    <span className="landing-page__panel-kicker">Live brief</span>
                    <h2>What the first scan surfaces</h2>
                  </div>
                  <span className="landing-page__signal-badge">
                    <ShieldCheck aria-hidden="true" />
                    Decision-ready
                  </span>
                </div>

                <div className="landing-page__signal-stack">
                  {signalRows.map((row) => (
                    <div className="landing-page__signal-row" key={row.title}>
                      <span className="landing-page__signal-icon">
                        <Icon name={row.icon} />
                      </span>
                      <div className="landing-page__signal-copy">
                        <strong>{row.title}</strong>
                        <p>{row.note}</p>
                      </div>
                      <span className="landing-page__signal-value">{row.value}</span>
                    </div>
                  ))}
                </div>
              </article>

              <article className="landing-page__flow-card">
                <span className="landing-page__panel-kicker">Operating model</span>
                <h2>Three moves, one focused path.</h2>

                <ol className="landing-page__flow-list">
                  <li>
                    <span>01</span>
                    <div>
                      <strong>Read the role</strong>
                      <p>Gather the job, the company, and your resume into a single brief.</p>
                    </div>
                  </li>
                  <li>
                    <span>02</span>
                    <div>
                      <strong>Prioritize the gaps</strong>
                      <p>See what needs proof now and what can safely stay in the background.</p>
                    </div>
                  </li>
                  <li>
                    <span>03</span>
                    <div>
                      <strong>Practice the answers</strong>
                      <p>Rehearse with role-specific prompts and evidence-based story framing.</p>
                    </div>
                  </li>
                </ol>
              </article>
            </div>
          </section>

          <section className="landing-page__section" id="system">
            <SectionHeading
              eyebrow="Operating system"
              title="Replace overwhelm with a three-step loop."
              description="The page is built around the one question the user has at each stage: what is the role, what matters, and what should I practice now?"
            />

            <div className="landing-page__step-grid">
              {operatingSteps.map((step) => (
                <StepCard key={step.number} {...step} />
              ))}
            </div>
          </section>

          <section className="landing-page__section landing-page__section--evidence" id="evidence">
            <div className="landing-page__evidence-copy">
              <SectionHeading
                eyebrow="Evidence"
                title="Outputs that make the next hour easier."
                description="This design challenges the usual landing-page assumption that users want a feature tour first. They usually want a path, proof, and a way in."
              />

              <ul className="landing-page__value-list landing-page__value-list--stacked">
                {ctaHighlights.map((highlight) => (
                  <li key={highlight}>
                    <ArrowUpRight aria-hidden="true" />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="landing-page__proof-grid">
              {evidenceCards.map((card) => (
                <ProofCard key={card.title} {...card} />
              ))}
            </div>
          </section>

          <section className="landing-page__cta" id="start">
            <div className="landing-page__cta-copy">
              <span className="landing-page__section-eyebrow">Start here</span>
              <h2>Open a workspace built around your next interview.</h2>
              <p>
                Sign in if you already have an account, or create one to generate a brief, map the gaps, and
                start practicing with a cleaner direction.
              </p>
            </div>

            <div className="landing-page__cta-actions">
              <Link className="landing-page__button landing-page__button--primary" to="/register">
                Create workspace
                <ArrowRight aria-hidden="true" />
              </Link>
              <Link className="landing-page__button landing-page__button--secondary" to="/login">
                Sign in
              </Link>
            </div>
          </section>
        </main>
      </div>
    </div>
  )
}
