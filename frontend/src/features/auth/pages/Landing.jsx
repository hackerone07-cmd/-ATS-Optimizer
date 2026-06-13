import { Navigate } from "react-router"
import { useAuth } from "../hooks/useAuth"
import PageLoader from "../../../components/PageLoader"
import LandingExperience from "./landing/LandingExperience"
import "../style/Landing.scss"

export default function Landing() {
  const { user, isInitializing } = useAuth()

  if (isInitializing) {
    return (
      <PageLoader
        eyebrow="Opening briefing room"
        title="Preparing your first brief"
        description="We are checking your session and loading the redesigned landing experience."
      />
    )
  }

  if (user) {
    return <Navigate to="/workspace" replace />
  }

  return <LandingExperience />
}
