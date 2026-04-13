import React, { useEffect } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { organizationName } from "../../config/Constants"
import { ArrowLeft, FileText, MapPin, Users } from "lucide-react"

const ProjectDetails: React.FC = () => {
  const { projectId } = useParams()
  const navigate = useNavigate()

  useEffect(() => {
    document.title = `${organizationName} | Project Details`
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Project Details</h1>
          <p className="text-sm text-gray-600 mt-1">
            Viewing details for project <span className="font-semibold">#{projectId}</span>.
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
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <FileText className="h-5 w-5 text-blue-600" />
              <h2 className="text-lg font-semibold text-gray-900">Project Overview</h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-gray-50 p-4">
                <p className="text-xs text-gray-500 uppercase tracking-wide">Project ID</p>
                <p className="mt-2 text-sm font-medium text-gray-900">{projectId}</p>
              </div>
              <div className="rounded-2xl bg-gray-50 p-4">
                <p className="text-xs text-gray-500 uppercase tracking-wide">Status</p>
                <p className="mt-2 text-sm font-medium text-green-600">Active</p>
              </div>
            </div>
          </div>
          <div className="rounded-2xl border border-dashed border-gray-200 bg-gray-50 p-5 max-w-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Summary</p>
            <p className="mt-3 text-sm text-gray-700">
              This page is a placeholder for the full project details screen. Replace with actual data from your backend as needed.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <div className="rounded-2xl bg-gray-50 p-5">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <MapPin className="h-4 w-4" />
              <span>Location</span>
            </div>
            <p className="mt-3 text-gray-900">River Valley District</p>
          </div>
          <div className="rounded-2xl bg-gray-50 p-5">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Users className="h-4 w-4" />
              <span>Beneficiaries</span>
            </div>
            <p className="mt-3 text-gray-900">150</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProjectDetails
