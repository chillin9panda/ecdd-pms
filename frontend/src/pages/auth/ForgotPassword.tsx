import React, { useState } from "react"
import { useNavigate } from "react-router-dom"
import { API_BASE_URL } from "../../config/api"
import { Mail, ArrowLeft, ShieldAlert } from "lucide-react"
import { toast } from "sonner"

const ForgotPassword: React.FC = () => {
  const [emailOrUsername, setEmailOrUsername] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [identifierError, setIdentifierError] = useState<string | null>(null)
  const navigate = useNavigate()

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIdentifierError(null)

    // client-side validation
    const identifier = emailOrUsername.trim()
    if (identifier.length < 3) {
      setIdentifierError("Enter an email or username (min 3 characters)")
      return
    }
    // basic email pattern when an @ is present
    if (identifier.includes("@")) {
      const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRe.test(identifier)) {
        setIdentifierError("Enter a valid email address")
        return
      }
    }

    setIsSubmitting(true)

    try {
      const response = await fetch(`${API_BASE_URL}/user/forgot-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ identifier: emailOrUsername.trim() }),
      })

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        const msg = (data && (data.message || data.error)) || "Could not process your request."
        toast.error(msg)
        setIsSubmitting(false)
        return
      }

      toast.success(
        data.message ||
          "If we found an account for that identifier, a recovery link has been sent.",
      )
      navigate("/login")
    } catch (error) {
      console.error(error)
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to contact the server. Please try again later.",
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl overflow-hidden rounded-[2rem] border border-white/10 bg-slate-900/80 p-8 shadow-2xl shadow-slate-950/30 backdrop-blur-xl sm:p-12">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-4">
            <div className="inline-flex h-16 w-16 items-center justify-center rounded-3xl bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-300/20">
              <ShieldAlert className="h-8 w-8" />
            </div>
            <div>
              <p className="text-sm uppercase tracking-[0.35em] text-emerald-400/90">Password recovery</p>
              <h1 className="mt-4 text-3xl font-semibold text-white sm:text-4xl">
                Forgot your password?
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300 sm:text-base">
                Enter the email or username associated with your account. If your account is found, you will receive instructions on how to reset your password.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate("/login")}
            className="inline-flex items-center justify-center gap-2 rounded-3xl border border-slate-700 bg-slate-950/80 px-5 py-3 text-sm font-medium text-slate-200 transition hover:border-slate-500 hover:text-white"
          >
            <ArrowLeft size={16} />
            Back to login
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-10 space-y-6">
          <div className="rounded-3xl border border-slate-700/80 bg-slate-950/80 p-4">
            <label htmlFor="identifier" className="mb-2 block text-sm font-medium text-slate-300">
              Email or username
            </label>
            <div className="flex items-center gap-3 rounded-3xl border border-slate-800 bg-slate-900 px-4 py-3 text-slate-100 focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/20">
              <Mail size={18} className="text-slate-400" />
              <input
                id="identifier"
                name="identifier"
                type="text"
                value={emailOrUsername}
                onChange={(e) => setEmailOrUsername(e.target.value)}
                placeholder="Email or username"
                required
                  aria-invalid={identifierError ? "true" : "false"}
                  aria-describedby="identifier-error"
                  className={`w-full bg-transparent text-sm text-slate-100 outline-none placeholder:text-slate-500 ${identifierError ? 'ring-2 ring-rose-500/40' : ''}`}
              />
            </div>
              {identifierError ? (
                <p id="identifier-error" className="mt-2 text-xs text-rose-400" role="alert">
                  {identifierError}
                </p>
              ) : (
                <div className="h-4" />
              )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-3xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSubmitting ? "Submitting..." : "Send recovery link"}
          </button>
        </form>
      </div>
    </div>
  )
}

export default ForgotPassword
