import React, { useEffect } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { organizationName } from "../../config/Constants"
import { ArrowLeft, Search } from "lucide-react"

const ProjectsPage: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const searchParams = new URLSearchParams(location.search)
  const statusFilter = searchParams.get("status") || "all"
  const detailFilter = searchParams.get("filter") || ""

  useEffect(() => {
    document.title = `${organizationName} | Projects`
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Projects</h1>
          <p className="text-sm text-gray-600 mt-1">
            Browse projects and view details for active, completed, or planning initiatives.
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

      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-gray-600">Current view</p>
            <h2 className="text-lg font-semibold text-gray-900">{statusFilter === "all" ? "All Projects" : `${statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1)} Projects`}</h2>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700">
            <Search className="h-4 w-4 text-gray-500" />
            {detailFilter ? `Filtered by ${detailFilter}` : "Project list"}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-dashed border-gray-200 bg-gray-50 p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Project summary</p>
            <p className="mt-2 text-sm text-gray-700">
              This page is the project workspace. Select a project card to view the full project detail screen.
            </p>
          </div>
          <div className="rounded-2xl border border-dashed border-gray-200 bg-gray-50 p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Navigation</p>
            <p className="mt-2 text-sm text-gray-700">
              Use the dashboard metrics to return to this list, or open a specific project from the recent projects panel.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProjectsPage
