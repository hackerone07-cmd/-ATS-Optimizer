import { useState } from "react"
import { Link, Navigate, useNavigate } from "react-router"
import { useAuth } from "../hooks/useAuth"
import PageLoader from "../../../components/PageLoader"
import AuthShell from "./auth/AuthShell"
import AuthField from "./auth/AuthField"
import { authStories } from "./auth/authContent"
import "../style/Auth.scss"

export default function Login() {
  const { user, isInitializing, isAuthenticating, handleLogin } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState("")

  const validate = () => {
    const validationErrors = {}

    if (!email) validationErrors.email = "Email is required"
    else if (!/\S+@\S+\.\S+/.test(email)) validationErrors.email = "Invalid email format"

    if (!password) validationErrors.password = "Password is required"
    else if (password.length < 6) validationErrors.password = "Password must be at least 6 characters"

    return validationErrors
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setServerError("")

    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setErrors({})

    const result = await handleLogin({
      email: email.trim(),
      password: password.trim(),
    })

    if (result.success) {
      navigate("/workspace")
      return
    }

    setServerError(result.message || "Login failed")
  }

  if (isInitializing) {
    return (
      <PageLoader
        eyebrow="Session check"
        title="Opening sign in"
        description="We are checking whether you already have an active session."
      />
    )
  }

  if (user) {
    return <Navigate to="/workspace" replace />
  }

  const story = authStories.login

  return (
    <AuthShell
      mode="login"
      story={story}
      panelEyebrow="Sign in"
      panelTitle="Continue to your workspace"
      panelDescription="Use the same account you already rely on for reports, practice sessions, and plans."
    >
      <form onSubmit={handleSubmit} className="auth-form" noValidate>
        {serverError && (
          <p className="auth-form__error" role="alert">
            {serverError}
          </p>
        )}

        <div className="auth-form__fields">
          <AuthField
            id="login-email"
            label="Email"
            type="email"
            placeholder="name@company.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            error={errors.email}
          />

          <AuthField
            id="login-password"
            label="Password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            error={errors.password}
          />
        </div>

        <button className="auth-form__submit" type="submit" disabled={isAuthenticating}>
          {isAuthenticating ? "Signing in..." : "Continue to workspace"}
        </button>

        <p className="auth-form__footer">
          Don't have an account? <Link className="auth-form__link" to="/register">Create one</Link>
        </p>
      </form>
    </AuthShell>
  )
}
