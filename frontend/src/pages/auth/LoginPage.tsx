import React, { useState } from "react"
import { API_BASE_URL } from "../../config/api"
import { Eye, EyeOff, Loader2, Lock, User } from "lucide-react"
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
    <div className="min-h-screen w-full bg-white flex items-center justify-center p-6 sm:p-12 antialiased font-sans">
      <div className="w-full max-w-md space-y-8 flex flex-col justify-center rounded-none">

        {/* Header Block Section */}
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-slate-950 rounded-none">
            Welcome Back
          </h1>
          <p className="text-sm text-slate-500">
            Please enter your credentials to sign in
          </p>
        </div>

        {/* Input Interactive Form Area */}
        <form onSubmit={handleSubmit} className="space-y-5 rounded-none">

          {/* Input Field: Username */}
          <div className="space-y-1.5 rounded-none">
            <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block" htmlFor="username">
              Username
            </label>
            <div className={`flex items-center gap-3 bg-slate-100/70 border px-3 py-2.5 focus-within:bg-white focus-within:border-emerald-600 focus-within:ring-1 focus-within:ring-emerald-600 rounded-none ${usernameError ? 'border-rose-300 bg-rose-50/30' : 'border-slate-200/80'
              }`}>
              <User size={16} className={usernameError ? 'text-rose-500' : 'text-slate-400'} />
              <input
                id="username"
                name="username"
                type="text"
                required
                placeholder="username"
                aria-invalid={usernameError ? "true" : "false"}
                aria-describedby={usernameError ? "username-error" : undefined}
                className="w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400 font-medium rounded-none"
              />
            </div>
            {usernameError && (
              <p id="username-error" className="text-xs text-rose-600 font-medium mt-1" role="alert">
                {usernameError}
              </p>
            )}
          </div>

          {/* Input Field: Password */}
          <div className="space-y-1.5 rounded-none">
            <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block" htmlFor="password">
              Password
            </label>
            <div className={`flex items-center gap-3 bg-slate-100/70 border px-3 py-2.5 focus-within:bg-white focus-within:border-emerald-600 focus-within:ring-1 focus-within:ring-emerald-600 rounded-none ${passwordError ? 'border-rose-300 bg-rose-50/30' : 'border-slate-200/80'
              }`}>
              <Lock size={16} className={passwordError ? 'text-rose-500' : 'text-slate-400'} />
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                required
                placeholder="••••••••"
                aria-invalid={passwordError ? "true" : "false"}
                aria-describedby={passwordError ? "password-error" : undefined}
                className="w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-300 font-mono tracking-widest rounded-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-slate-400 hover:text-slate-600 transition-colors p-0.5 rounded-none"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {passwordError && (
              <p id="password-error" className="text-xs text-rose-600 font-medium mt-1" role="alert">
                {passwordError}
              </p>
            )}
          </div>

          {/* Action Button Section */}
          <div className="pt-2 rounded-none">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full flex items-center justify-center gap-2 bg-emerald-800 hover:bg-emerald-900 text-white font-semibold text-sm p-3.5 shadow-sm transition-all duration-150 disabled:opacity-50 rounded-none"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  <span>Logging In...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <span className="inline-block">→</span>
                </>
              )}
            </button>
          </div>
        </form>

      </div>
    </div>
  )
}

export default LoginPage
