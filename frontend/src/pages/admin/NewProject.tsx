import React, { useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { organizationName } from "../../config/Constants"
import { ArrowLeft, PlusCircle } from "lucide-react"

const NewProject: React.FC = () => {
  const navigate = useNavigate()

  useEffect(() => {
    document.title = `${organizationName} | New Project`
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">New Project</h1>
          <p className="text-sm text-gray-600 mt-1">
            Create a new project, or connect this page to your backend project creation flow.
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
          <PlusCircle className="h-5 w-5 text-blue-600" />
          <span className="text-lg font-semibold">Project setup</span>
        </div>
        <div className="mt-5 space-y-4 text-sm text-gray-600">
          <p>Use this screen to add project name, scope, budget, beneficiaries, timeline, and location.</p>
          <p>The button above returns you to the dashboard or project list. Replace this placeholder with your real form when ready.</p>
        </div>
      </div>
    </div>
  )
}

export default NewProject
