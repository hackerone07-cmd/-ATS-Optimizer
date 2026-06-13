import { useState } from "react"
import { Link, Navigate, useNavigate } from "react-router"
import { useAuth } from "../hooks/useAuth"
import PageLoader from "../../../components/PageLoader"
import AuthShell from "./auth/AuthShell"
import AuthField from "./auth/AuthField"
import { authStories } from "./auth/authContent"
import "../style/Auth.scss"

export default function Register() {
  const navigate = useNavigate()
  const { user, isInitializing, isAuthenticating, handleRegister } = useAuth()
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
  })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState("")

  const validate = () => {
    const validationErrors = {}

    if (!formData.username.trim()) validationErrors.username = "Username is required"
    if (!formData.email) validationErrors.email = "Email is required"
    else if (!/\S+@\S+\.\S+/.test(formData.email)) validationErrors.email = "Invalid email format"
    if (!formData.password) validationErrors.password = "Password is required"
    else if (formData.password.length < 6) validationErrors.password = "Password must be at least 6 characters"

    return validationErrors
  }

  const handleChange = (event) => {
    setFormData({ ...formData, [event.target.name]: event.target.value })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setErrors({})
    setServerError("")

    const result = await handleRegister({
      username: formData.username,
      email: formData.email,
      password: formData.password,
    })

    if (result.success) {
      navigate("/workspace")
      return
    }

    setServerError(result.message || "Registration failed")
  }

  if (isInitializing) {
    return (
      <PageLoader
        eyebrow="Session check"
        title="Setting up registration"
        description="We are making sure your workspace is ready for a new account."
      />
    )
  }

  if (user) {
    return <Navigate to="/workspace" replace />
  }

  const story = authStories.register

  return (
    <AuthShell
      mode="register"
      story={story}
      panelEyebrow="Create account"
      panelTitle="Build your workspace"
      panelDescription="Get instant access to role-fit analysis, interview prep, and progress tracking."
    >
      <form onSubmit={handleSubmit} className="auth-form" noValidate>
        {serverError && (
          <p className="auth-form__error" role="alert">
            {serverError}
          </p>
        )}

        <div className="auth-form__fields">
          <AuthField
            id="register-name"
            label="Name"
            name="username"
            type="text"
            placeholder="Your name"
            value={formData.username}
            onChange={handleChange}
            autoComplete="name"
            error={errors.username}
          />

          <AuthField
            id="register-email"
            label="Email"
            name="email"
            type="email"
            placeholder="name@company.com"
            value={formData.email}
            onChange={handleChange}
            autoComplete="email"
            error={errors.email}
          />

          <AuthField
            id="register-password"
            label="Password"
            name="password"
            type="password"
            placeholder="Create a password"
            value={formData.password}
            onChange={handleChange}
            autoComplete="new-password"
            error={errors.password}
          />
        </div>

        <button className="auth-form__submit" type="submit" disabled={isAuthenticating}>
          {isAuthenticating ? "Creating account..." : "Create workspace"}
        </button>

        <p className="auth-form__footer">
          Already have an account? <Link className="auth-form__link" to="/login">Sign in</Link>
        </p>

        <p className="auth-form__microcopy">
          By creating an account, you can save reports and return to them anytime.
        </p>
      </form>
    </AuthShell>
  )
}
