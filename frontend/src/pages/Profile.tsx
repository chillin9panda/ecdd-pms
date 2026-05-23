import React, { useEffect, useState } from "react"
import { API_BASE_URL } from "./../config/api"

const Profile: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true)
  const [profile, setProfile] = useState<{ username: string; roles: string[]; isDefaultPassword: boolean } | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    document.title = "ECDD PMS | Profile"

    const fetchProfile = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/session`, {
          credentials: "include",
        })

        if (!res.ok) {
          throw new Error("Unable to load profile data.")
        }

        const data = await res.json()
        setProfile({
          username: data.username || localStorage.getItem("username") || "Unknown user",
          roles: data.roles || [],
          isDefaultPassword: !!data.isDefaultPassword,
        })
      } catch (err) {
        console.error(err)
        const message = err instanceof Error ? err.message : "Unable to retrieve profile"
        setError(message)
      } finally {
        setIsLoading(false)
      }
    }

    fetchProfile()
  }, [])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full py-20">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-green-800" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-white shadow rounded-3xl p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Profile</h1>
        <p className="text-sm text-red-600">{error}</p>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="bg-white shadow rounded-3xl p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Profile</h1>
        <p className="text-sm text-gray-500">No profile data available.</p>
      </div>
    )
  }

  return (
    <div className="bg-white shadow rounded-3xl p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Profile</h1>
        <p className="text-sm text-gray-500 mt-1">Your current session information.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-3xl border border-gray-200 p-6 bg-gray-50">
          <p className="text-xs text-gray-500 uppercase tracking-wide">Username</p>
          <p className="mt-3 text-lg font-semibold text-gray-900">{profile.username}</p>
        </div>

        <div className="rounded-3xl border border-gray-200 p-6 bg-gray-50">
          <p className="text-xs text-gray-500 uppercase tracking-wide">Roles</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {profile.roles.length > 0 ? (
              profile.roles.map((role) => (
                <span key={role} className="rounded-full bg-green-100 text-green-800 px-3 py-1 text-xs font-semibold">
                  {role}
                </span>
              ))
            ) : (
              <span className="text-sm text-gray-500">No roles assigned</span>
            )}
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-gray-200 p-6 bg-gray-50">
        <p className="text-xs text-gray-500 uppercase tracking-wide">Security</p>
        <p className="mt-3 text-sm text-gray-700">
          {profile.isDefaultPassword
            ? "You are still using the default password. Please change it immediately."
            : "Your password has been updated from the default."}
        </p>
      </div>
    </div>
  )
}

export default Profile
