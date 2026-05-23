import React, { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { organizationName } from "../../config/Constants"
import { ArrowLeft, Settings as SettingsIcon, Bell, Shield, Users, Clock } from "lucide-react"
import { toast } from "sonner"

interface SystemSettings {
  maintenanceMode: boolean
  maxLoginAttempts: number
  sessionTimeoutMinutes: number
  enableNotifications: boolean
  enableAuditLog: boolean
}

const Settings: React.FC = () => {
  const navigate = useNavigate()
  const [isSaving, setIsSaving] = useState(false)
  const [settings, setSettings] = useState<SystemSettings>({
    maintenanceMode: false,
    maxLoginAttempts: 5,
    sessionTimeoutMinutes: 30,
    enableNotifications: true,
    enableAuditLog: true,
  })

  useEffect(() => {
    document.title = `${organizationName} | Settings`
  }, [])

  const handleToggle = (key: keyof SystemSettings) => {
    setSettings(prev => ({
      ...prev,
      [key]: typeof prev[key] === "boolean" ? !prev[key] : prev[key]
    }))
  }

  const handleNumberChange = (key: keyof SystemSettings, value: number) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }))
  }

  const handleSaveSettings = async () => {
    setIsSaving(true)
    try {
      // Mock save - in production would call API
      setTimeout(() => {
        toast.success("Settings saved successfully")
        setIsSaving(false)
      }, 1000)
    } catch {
      toast.error("Failed to save settings")
      setIsSaving(false)
    }
  }

  const settingsList = [
    {
      icon: <Shield className="h-5 w-5 text-red-600" />,
      title: "Maintenance Mode",
      description: "Temporarily disable access for maintenance",
      value: settings.maintenanceMode,
      toggle: true,
      key: "maintenanceMode" as const,
    },
    {
      icon: <Clock className="h-5 w-5 text-blue-600" />,
      title: "Session Timeout",
      description: "Auto-logout time (minutes)",
      value: settings.sessionTimeoutMinutes,
      type: "number",
      key: "sessionTimeoutMinutes" as const,
    },
    {
      icon: <Users className="h-5 w-5 text-green-600" />,
      title: "Max Login Attempts",
      description: "Failed attempts before account lock",
      value: settings.maxLoginAttempts,
      type: "number",
      key: "maxLoginAttempts" as const,
    },
    {
      icon: <Bell className="h-5 w-5 text-orange-600" />,
      title: "Notifications",
      description: "Enable system notifications",
      value: settings.enableNotifications,
      toggle: true,
      key: "enableNotifications" as const,
    },
    {
      icon: <SettingsIcon className="h-5 w-5 text-purple-600" />,
      title: "Audit Logging",
      description: "Track all system activities",
      value: settings.enableAuditLog,
      toggle: true,
      key: "enableAuditLog" as const,
    },
  ]

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">System Settings</h1>
          <p className="text-sm text-gray-600 mt-1">
            Configure application preferences and security settings.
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

      <div className="space-y-4">
        {settingsList.map((setting) => (
          <div key={setting.key} className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-4 flex-1">
                <div className="mt-1">{setting.icon}</div>
                <div>
                  <h3 className="font-semibold text-gray-900">{setting.title}</h3>
                  <p className="text-sm text-gray-600 mt-1">{setting.description}</p>
                </div>
              </div>

              <div className="ml-4">
                {setting.toggle ? (
                  <button
                    onClick={() => handleToggle(setting.key)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${setting.value ? "bg-green-600" : "bg-gray-300"
                      }`}
                    aria-label={`Toggle ${setting.title}`}
                    title={`Toggle ${setting.title}`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${setting.value ? "translate-x-6" : "translate-x-1"
                        }`}
                    />
                  </button>
                ) : (
                  <input
                    type="number"
                    min="1"
                    max="60"
                    value={String(setting.value)}
                    onChange={(e) => handleNumberChange(setting.key, parseInt(e.target.value))}
                    className="w-20 px-3 py-2 border border-gray-200 rounded-lg text-center text-sm font-medium focus:outline-none focus:ring-2 focus:ring-green-800/20"
                    aria-label={setting.title}
                    title={setting.description}
                  />
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-3">
        <button
          onClick={handleSaveSettings}
          disabled={isSaving}
          className="px-6 py-2.5 bg-green-800 text-white rounded-lg hover:bg-green-900 disabled:opacity-60 font-medium"
        >
          {isSaving ? "Saving..." : "Save Settings"}
        </button>
        <button
          onClick={() => navigate(-1)}
          className="px-6 py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-medium"
        >
          Cancel
        </button>
      </div>
    </div>
  )
}

export default Settings
