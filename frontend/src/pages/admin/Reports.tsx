import React, { useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { organizationName } from "../../config/Constants"
import { ArrowLeft, BarChart3 } from "lucide-react"

const Reports: React.FC = () => {
  const navigate = useNavigate()

  useEffect(() => {
    document.title = `${organizationName} | Reports`
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Reports</h1>
          <p className="text-sm text-gray-600 mt-1">
            Access project reports and analytics for your NGO operations.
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
          <BarChart3 className="h-5 w-5 text-purple-600" />
          <span className="text-lg font-semibold">Reports hub</span>
        </div>
        <div className="mt-5 space-y-4 text-sm text-gray-600">
          <p>This page will host summary charts, export links, and report filters when you connect it to your backend.</p>
          <p>In the current dashboard, click this block to open the reports page.</p>
        </div>
      </div>
    </div>
  )
}

export default Reports
