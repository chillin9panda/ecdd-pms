import { Eye, EyeOff, Lock, RefreshCw } from "lucide-react"
import { useState } from "react"
import { API_BASE_URL } from "../../config/api"
import { toast } from "sonner"
import { handleLogout } from "../../components/auth/Logout"

export default function ChangeDefaultPassword() {
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    newPassword: "",
    confirmPassword: "",
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsSubmitting(true)

    if (formData.newPassword !== formData.confirmPassword) {
      toast.error("Passwords don't match.")
      setIsSubmitting(false)
      return
    }

    try {
      const response = await fetch(
        `${API_BASE_URL}/user/ChangeDefaultPassword`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            newPassword: formData.newPassword,
            confirmPassword: formData.confirmPassword,
          }),
        },
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || "Password change failed!")
      }

      toast.success(data.message)

      setFormData({
        newPassword: "",
        confirmPassword: "",
      })

      //TODO: call logout
    } catch (error) {
      const msg = error instanceof Error ? error.message : "An error occurred"
      toast.error(msg)
    } finally {
      setIsSubmitting(false)
      setTimeout(() => {
        handleLogout()
      }, 1500)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-white font-[Times_New_Roman]">
      <div className="w-96">
        <form onSubmit={handleSubmit} className="flex flex-col gap-6 text-lg">
          <h2 className="text-2xl text-gray-800 mb-2">Change Password</h2>

          {/* New Password field */}
          <div className="relative flex items-center border-b border-gray-400 focus-within:border-green-800">
            <Lock className="absolute left-0 ml-2 text-gray-500" size={20} />
            <input
              name="newPassword"
              type={showNewPassword ? "text" : "password"}
              placeholder="New password"
              value={formData.newPassword}
              onChange={handleChange}
              required
              className="pl-10 pb-1 pt-1 w-full outline-none border-none text-gray-800 text-lg tracking-wide"
            />
            <button
              type="button"
              onClick={() => setShowNewPassword(!showNewPassword)}
              className="absolute right-0 mr-2 text-gray-500"
            >
              {showNewPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          {/* Confirm Password field */}
          <div className="relative flex items-center border-b border-gray-400 focus-within:border-green-800">
            <Lock className="absolute left-0 ml-2 text-gray-500" size={20} />
            <input
              name="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Confirm password"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
              className="pl-10 pb-1 pt-1 w-full outline-none border-none text-gray-800 text-lg tracking-wide"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-0 mr-2 text-gray-500"
            >
              {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          {/* Submit button */}
          <button
            type="submit"
            className="bg-green-800 hover:bg-green-700 transition-colors text-white p-3 rounded flex items-center justify-center gap-2 mt-4"
            disabled={isSubmitting}
          >
            <RefreshCw size={18} />
            {isSubmitting ? "Updating..." : "Change Password"}
          </button>
        </form>
      </div>
    </div>
  )
}

// export default function ChangePassword() {}
