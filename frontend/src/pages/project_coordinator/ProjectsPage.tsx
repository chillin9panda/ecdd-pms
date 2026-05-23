import React, { useEffect, useState } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { organizationName } from "../../config/Constants"
import { ArrowLeft, Search, Clock, CheckCircle2, AlertCircle } from "lucide-react"

const ProjectsPage: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const searchParams = new URLSearchParams(location.search)
  const [searchTerm, setSearchTerm] = useState("")
  const statusFilter = searchParams.get("status") || "all"
  const detailFilter = searchParams.get("filter") || ""
  const [projects] = useState([
    {
      id: "A1",
      name: "Community Clean Water",
      description: "Provide filtered water points for rural communities.",
      startDate: "2024-03-01",
      endDate: "2024-11-30",
      status: "active",
      progress: 54,
      teamSize: 10,
    },
    {
      id: "B2",
      name: "Youth Education Access",
      description: "Improve school retention rates through scholarships.",
      startDate: "2024-01-15",
      endDate: "2024-12-15",
      status: "planning",
      progress: 22,
      teamSize: 8,
    },
    {
      id: "C3",
      name: "Women Empowerment",
      description: "Mentorship and livelihood training for women groups.",
      startDate: "2023-07-01",
      endDate: "2024-05-31",
      status: "completed",
      progress: 100,
      teamSize: 14,
    },
  ])
  const filteredProjects = projects.filter((project) => {
    const matchesSearch = searchTerm.length === 0 ||
      project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === "all" || project.status === statusFilter
    return matchesSearch && matchesStatus
  })

  useEffect(() => {
    document.title = `${organizationName} | Projects`
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Projects</h1>
          <p className="text-sm text-gray-600 mt-1">
            Browse and manage project initiatives for your coordination team.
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

      <div className="grid gap-4 sm:grid-cols-[1fr_auto] items-end">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search projects..."
            className="w-full rounded-2xl border border-gray-200 bg-white px-12 py-3 text-sm text-gray-900 focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-700/20"
          />
        </div>
        <div className="rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm font-medium text-gray-700">
          {detailFilter ? `Filtered by ${detailFilter}` : "Showing latest projects"}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">Current view</p>
            <h2 className="text-lg font-semibold text-gray-900">{statusFilter === "all" ? "All Projects" : `${statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1)} Projects`}</h2>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700">
            <Search className="h-4 w-4 text-gray-500" />
            {detailFilter ? `Filtered by ${detailFilter}` : "Project list"}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project) => (
            <button
              key={project.id}
              type="button"
              onClick={() => navigate(`/project-coordinator/projects/${project.id}`)}
              className="group rounded-3xl border border-gray-200 bg-white p-6 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">{project.status}</p>
                  <h3 className="mt-2 text-lg font-semibold text-gray-900">{project.name}</h3>
                </div>
                <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${project.status === "active" ? "bg-blue-50 text-blue-700" : project.status === "completed" ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-700"}`}>
                  {project.status === "active" ? <Clock className="h-3.5 w-3.5" /> : project.status === "completed" ? <CheckCircle2 className="h-3.5 w-3.5" /> : <AlertCircle className="h-3.5 w-3.5" />}
                  {project.status}
                </span>
              </div>
              <p className="mt-4 text-sm text-gray-600">{project.description}</p>
              <div className="mt-6 grid gap-3 sm:grid-cols-2 text-sm text-gray-600">
                <div>
                  <p className="font-semibold text-gray-900">Team</p>
                  <p>{project.teamSize}</p>
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Deadline</p>
                  <p>{new Date(project.endDate).toLocaleDateString()}</p>
                </div>
              </div>
            </button>
          ))}
        </div>

        {filteredProjects.length === 0 && (
          <div className="mt-8 rounded-2xl border border-dashed border-gray-200 bg-gray-50 p-8 text-center text-gray-600">
            No projects match this search or filter. Clear the search term or choose a different status.
          </div>
        )}
      </div>
    </div>
  )
}

export default ProjectsPage
