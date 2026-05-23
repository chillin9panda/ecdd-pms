import React, { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { organizationName } from "../../config/Constants"
import { ArrowLeft, MapPin, Users, Calendar, ClipboardList } from "lucide-react"
import { toast } from "sonner"

const ProjectDetails: React.FC = () => {
  const { projectId } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [project, setProject] = useState<{
    name: string
    status: string
    budget: string
    startDate: string
    endDate: string
    teamSize: number
    beneficiaries: number
    location: string
    progress: number
    description: string
  } | null>(null)

  useEffect(() => {
    document.title = `${organizationName} | Project Details`
    setProject({
      name: "Community Health Drive",
      status: "Active",
      budget: "$15,000",
      startDate: "2024-01-15",
      endDate: "2024-06-30",
      teamSize: 12,
      beneficiaries: 150,
      location: "River Valley District",
      progress: 68,
      description:
        "A community health awareness program that includes screening camps, education workshops, and direct support for underserved families.",
    })
    setLoading(false)
  }, [])

  const getStatusBadge = (status: string) => {
    if (status === "Active") return "bg-blue-100 text-blue-800"
    if (status === "Completed") return "bg-green-100 text-green-800"
    return "bg-yellow-100 text-yellow-800"
  }

  const getProgressWidthClass = (progress: number) => {
    if (progress <= 0) return "w-0"
    if (progress >= 100) return "w-full"
    if (progress <= 10) return "w-1/12"
    if (progress <= 20) return "w-2/12"
    if (progress <= 30) return "w-3/12"
    if (progress <= 40) return "w-4/12"
    if (progress <= 50) return "w-5/12"
    if (progress <= 60) return "w-6/12"
    if (progress <= 70) return "w-7/12"
    if (progress <= 80) return "w-8/12"
    if (progress <= 90) return "w-9/12"
    return "w-10/12"
  }

  if (loading || !project) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-800" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{project.name}</h1>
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

      <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
        <div className="space-y-6">
          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Project overview</h2>
                <p className="text-sm text-gray-600 mt-2">Detailed project metrics, milestones, and stakeholder summary.</p>
              </div>
              <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${getStatusBadge(project.status)}`}>
                {project.status}
              </span>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-gray-50 p-4">
                <p className="text-xs text-gray-500 uppercase tracking-wide">Budget</p>
                <p className="mt-2 text-lg font-semibold text-gray-900">{project.budget}</p>
              </div>
              <div className="rounded-2xl bg-gray-50 p-4">
                <p className="text-xs text-gray-500 uppercase tracking-wide">Team size</p>
                <p className="mt-2 text-lg font-semibold text-gray-900">{project.teamSize}</p>
              </div>
            </div>

            <div className="mt-6 space-y-4">
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wide">Description</p>
                <p className="mt-2 text-sm text-gray-700">{project.description}</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl bg-gray-50 p-4">
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Start date</p>
                  <p className="mt-2 text-sm font-semibold text-gray-900">{new Date(project.startDate).toLocaleDateString()}</p>
                </div>
                <div className="rounded-2xl bg-gray-50 p-4">
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Deadline</p>
                  <p className="mt-2 text-sm font-semibold text-gray-900">{new Date(project.endDate).toLocaleDateString()}</p>
                </div>
                <div className="rounded-2xl bg-gray-50 p-4">
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Beneficiaries</p>
                  <p className="mt-2 text-sm font-semibold text-gray-900">{project.beneficiaries}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-3 text-gray-900">
              <ClipboardList className="h-5 w-5 text-green-700" />
              <h3 className="text-lg font-semibold">Progress</h3>
            </div>
            <div className="mt-6 space-y-3">
              <div className="flex items-center justify-between text-sm text-gray-600">
                <span>Project completion</span>
                <span className="font-semibold text-gray-900">{project.progress}%</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
                <div className={`h-3 rounded-full bg-green-600 ${getProgressWidthClass(project.progress)}`} />
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wide">Location</p>
                <p className="mt-2 text-sm font-semibold text-gray-900">{project.location}</p>
              </div>
            </div>
          </div>

          <div className="grid gap-4">
            <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
              <div className="flex items-start gap-3">
                <Calendar className="h-5 w-5 text-purple-600" />
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Milestone</p>
                  <p className="mt-2 text-sm text-gray-700">Finalize community engagement plan and secure partner clinics.</p>
                </div>
              </div>
            </div>
            <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
              <div className="flex items-start gap-3">
                <Users className="h-5 w-5 text-emerald-600" />
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Stakeholders</p>
                  <p className="mt-2 text-sm text-gray-700">Local clinic teams, volunteers, and beneficiary representatives.</p>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                toast.success("Project timeline refreshed")
              }}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-green-800 px-4 py-3 text-sm font-medium text-white hover:bg-green-900 transition"
            >
              Refresh Metrics
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProjectDetails
