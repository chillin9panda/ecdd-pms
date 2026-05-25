import React, { useState } from "react"
import { API_BASE_URL } from "../../config/api"
import { Eye, EyeOff, User, Lock, LogIn } from "lucide-react"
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

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsSubmitting(true)

    const formData = new FormData(e.currentTarget)
    const username = formData.get("username")?.toString() || ""
    const password = formData.get("password")?.toString() || ""

    try {
      const response = await fetch(`${API_BASE_URL}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        credentials: "include",
        body: new URLSearchParams({ username, password }),
      })

      const data = await response.json()

      if (!response.ok) throw new Error(data.message || "Login Failed.");


      if (!data.roles || data.roles.length === 0) {
        toast.error("No active role found for user")
        return
      }

      localStorage.setItem("username", username)
      localStorage.setItem("roles", JSON.stringify(data.roles))

      onLoginSuccess(data.roles, data.success, data.isDefaultPassword)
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
    <div className="min-h-screen flex font-[Times_New_Roman]">
      <div className="w-1/2 bg-[#003333] flex items-center justify-center"></div>

      <div className="w-1/2 bg-white flex items-center justify-center">
        <div className="w-96">
          <form onSubmit={handleSubmit} className="flex flex-col gap-6 text-lg">
            {/* Username field */}
            <div className="relative flex items-center border-b border-gray-400 focus-within:border-green-800">
              <User className="absolute left-0 ml-2 text-gray-500" size={20} />
              <input
                name="username"
                type="text"
                placeholder="Enter username"
                required
                className="pl-10 pb-1 pt-1 w-full outline-none border-none text-gray-800 text-lg tracking-wide"
              />
            </div>

            {/* Password field */}
            <div className="relative flex items-center border-b border-gray-400 focus-within:border-green-800">
              <Lock className="absolute left-0 ml-2 text-gray-500" size={20} />
              <input
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter password"
                required
                className="pl-10 pb-1 pt-1 w-full outline-none border-none text-gray-800 text-lg tracking-wide"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-0 mr-2 text-gray-500"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>

            {/* Submit button */}
            <button
              type="submit"
              className="bg-green-800 hover:bg-green-700 transition-colors text-white p-3 rounded flex items-center justify-center gap-2 mt-4"
              disabled={isSubmitting}
            >
              <LogIn size={18} /> {isSubmitting ? "Logging In..." : "Login"}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
