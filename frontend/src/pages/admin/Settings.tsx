import React, { useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { organizationName } from "../../config/Constants"
import { ArrowLeft, Settings as SettingsIcon } from "lucide-react"

const Settings: React.FC = () => {
  const navigate = useNavigate()

  useEffect(() => {
    document.title = `${organizationName} | Settings`
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
          <p className="text-sm text-gray-600 mt-1">
            Configure dashboard preferences and admin controls.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:border-gray-300 hover:bg-gray-50"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </button>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3 text-gray-900">
          <SettingsIcon className="h-5 w-5 text-gray-600" />
          <span className="text-lg font-semibold">Admin settings</span>
        </div>
        <div className="mt-5 space-y-4 text-sm text-gray-600">
          <p>Use this page to configure notification preferences, security options, and account access.</p>
          <p>It is a placeholder until you connect the page to your backend settings API.</p>
        </div>
      </div>
    </div>
  )
}

export default Settings
