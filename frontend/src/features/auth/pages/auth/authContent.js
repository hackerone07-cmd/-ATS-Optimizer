export const authModeTabs = [
  { key: "login", label: "Sign in", to: "/login" },
  { key: "register", label: "Create account", to: "/register" },
]

export const authStories = {
  login: {
    eyebrow: "Return path",
    title: "Open the workspace you already started.",
    description:
      "Sign in to resume saved briefs, role-fit notes, and mock sessions without rebuilding the setup.",
    metrics: [
      {
        value: "1 step",
        label: "back in",
        note: "Enter the account tied to your saved preparation.",
      },
      {
        value: "3 surfaces",
        label: "what you keep",
        note: "Reports, plans, and practice sessions stay connected.",
      },
      {
        value: "0 rebuild",
        label: "re-entry cost",
        note: "Continue from the exact context you left behind.",
      },
    ],
    journeyLabel: "What happens after sign in",
    journey: [
      {
        number: "01",
        icon: "lock",
        title: "Confirm identity",
        description: "Enter the email tied to your workspace.",
      },
      {
        number: "02",
        icon: "sparkles",
        title: "Restore context",
        description: "Reload your saved reports, plans, and sessions.",
      },
      {
        number: "03",
        icon: "arrow",
        title: "Continue the next step",
        description: "Jump straight to the most useful action.",
      },
    ],
    bullets: [
      "No new setup",
      "All saved context intact",
      "Resume with one clear next action",
    ],
  },
  register: {
    eyebrow: "Start clean",
    title: "Create a workspace that remembers the role, not just the login.",
    description:
      "Make an account to save briefs, track progress, and return to the exact context behind every session.",
    metrics: [
      {
        value: "2 min",
        label: "setup time",
        note: "A short account flow with no extra steps.",
      },
      {
        value: "Saved",
        label: "everything",
        note: "Briefs, plans, and mock results stay in one place.",
      },
      {
        value: "Ready",
        label: "on return",
        note: "Come back later without rebuilding your context.",
      },
    ],
    journeyLabel: "What you unlock",
    journey: [
      {
        number: "01",
        icon: "user",
        title: "Create identity",
        description: "Choose a name, email, and password to start.",
      },
      {
        number: "02",
        icon: "target",
        title: "Build your workspace",
        description: "Turn job searches into stored briefs and plans.",
      },
      {
        number: "03",
        icon: "shield",
        title: "Keep momentum",
        description: "Return later with the same prep state and history.",
      },
    ],
    bullets: [
      "One place for every role",
      "Saved history from day one",
      "Ready for mock sessions later",
    ],
  },
}
