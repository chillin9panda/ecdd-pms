import React, { useState } from "react"
import { useNavigate } from "react-router-dom"
import { API_BASE_URL } from "../../config/api"
import { Eye, EyeOff, User, Lock, LogIn, ShieldCheck } from "lucide-react"
import { toast } from "sonner"

interface LoginPageProps {
  onLoginSuccess: (
    roles: string[],
    sucess: boolean,
    isDefaultPassword: boolean,
  ) => void
}

const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [usernameError, setUsernameError] = useState<string | null>(null)
  const [passwordError, setPasswordError] = useState<string | null>(null)
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    setUsernameError(null)
    setPasswordError(null)

    const formData = new FormData(e.currentTarget)
    const username = formData.get("username")?.toString().trim() || ""
    const password = formData.get("password")?.toString() || ""

    // Client-side validation
    let hasError = false
    if (username.length < 3) {
      setUsernameError("Username must be at least 3 characters")
      hasError = true
    }
    if (password.length < 6) {
      setPasswordError("Password must be at least 6 characters")
      hasError = true
    }

    if (hasError) return

    setIsSubmitting(true)
    try {
      const response = await fetch(`${API_BASE_URL}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        credentials: "include",
        body: new URLSearchParams({ username, password }),
      })

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        // provide more detailed feedback when available
        const msg = (data && (data.message || data.error)) || "Login failed. Check username/password."
        toast.error(msg)
        setIsSubmitting(false)
        return
      }


      if (!data.roles || data.roles.length === 0) {
        toast.error("No active role found for user")
        return
      }

      localStorage.setItem("username", username)
      localStorage.setItem("roles", JSON.stringify(data.roles || []))

      onLoginSuccess(data.roles || [], data.success ?? true, data.isDefaultPassword ?? false)
    } catch (err) {
      console.error(err)
      const message =
        err instanceof Error && err.message
          ? err.message
          : "Unable to reach server."
      toast.error(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col md:flex-row">
        <section className="relative flex-1 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-800 px-8 py-12 md:px-16 md:py-16">
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -left-24 top-8 h-72 w-72 rounded-full bg-emerald-600/20 blur-3xl" />
            <div className="absolute -right-20 bottom-16 h-72 w-72 rounded-full bg-cyan-500/20 blur-3xl" />
          </div>

          <div className="relative z-10 flex h-full flex-col justify-center text-center md:text-left">
            <div className="mx-auto w-full max-w-lg md:mx-0">
              <div className="mb-8 inline-flex h-20 w-20 items-center justify-center rounded-3xl bg-white/10 text-emerald-300 shadow-2xl shadow-slate-950/30">
                <ShieldCheck className="h-10 w-10" />
              </div>
              <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
                ECDD Project Management
              </h1>
              <p className="mt-6 max-w-xl text-base leading-8 text-slate-300 sm:text-lg">
                One place to manage projects, teams, budgets, and roles. Sign in to access your personalized dashboard.
              </p>
              <div className="mt-10 grid gap-6 sm:grid-cols-2">
                <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                  <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Secure</p>
                  <p className="mt-3 font-semibold text-white">Encrypted sessions</p>
                </div>
                <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                  <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Responsive</p>
                  <p className="mt-3 font-semibold text-white">Works on desktop and mobile</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="flex-1 bg-slate-50 px-6 py-10 text-slate-900 sm:px-10 sm:py-16">
          <div className="mx-auto max-w-md rounded-[2rem] border border-slate-200 bg-white p-8 shadow-2xl shadow-slate-900/10">
            <div className="mb-8 text-center">
              <p className="text-sm uppercase tracking-[0.35em] text-emerald-700">Welcome back</p>
              <h2 className="mt-4 text-3xl font-bold">Sign in to your account</h2>
              <p className="mt-3 text-sm text-slate-500">
                Enter your credentials to continue. If you forgot your password, we can help you recover access.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 transition focus-within:border-emerald-700 focus-within:ring-2 focus-within:ring-emerald-100">
                <label className="sr-only" htmlFor="username">Username</label>
                <div className="flex items-center gap-3 text-slate-400">
                  <User size={18} />
                  <input
                    id="username"
                    name="username"
                    type="text"
                    placeholder="Username"
                    required
                    aria-invalid={usernameError ? "true" : "false"}
                    aria-describedby="username-error"
                    className={`w-full bg-transparent text-base text-slate-900 outline-none placeholder:text-slate-400 ${usernameError ? 'ring-2 ring-rose-500/40' : ''}`}
                  />
                </div>
                {usernameError ? (
                  <p id="username-error" className="mt-1 text-xs text-rose-400" role="alert">
                    {usernameError}
                  </p>
                ) : (
                  <div className="h-4" />
                )}
              </div>

              <div className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 transition focus-within:border-emerald-700 focus-within:ring-2 focus-within:ring-emerald-100">
                <label className="sr-only" htmlFor="password">Password</label>
                <div className="flex items-center gap-3 text-slate-400">
                  <Lock size={18} />
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Password"
                    required
                    aria-invalid={passwordError ? "true" : "false"}
                    aria-describedby="password-error"
                    className={`w-full bg-transparent text-base text-slate-900 outline-none placeholder:text-slate-400 ${passwordError ? 'ring-2 ring-rose-500/40' : ''}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-slate-500"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {passwordError ? (
                  <p id="password-error" className="mt-1 text-xs text-rose-400" role="alert">
                    {passwordError}
                  </p>
                ) : (
                  <div className="h-4" />
                )}
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-3xl bg-emerald-800 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
                >
                  <LogIn size={18} /> {isSubmitting ? "Signing in..." : "Login"}
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/forgot-password")}
                  className="text-sm font-medium text-slate-600 hover:text-emerald-700"
                >
                  Forgot password?
                </button>
              </div>
            </form>
          </div>
        </section>
      </div>
    </div>
  )
}

export default LoginPage
