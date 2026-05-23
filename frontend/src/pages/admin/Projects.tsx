import React, { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { organizationName } from "../../config/Constants"
import { ArrowLeft, Search, Plus, Trash2, Eye, Clock, CheckCircle2, AlertCircle } from "lucide-react"
import { toast } from "sonner"

interface Project {
  id: string
  name: string
  description: string
  status: "active" | "completed" | "planning"
  startDate: string
  endDate: string
  progress: number
  teamSize: number
  budget: string
}

const Projects: React.FC = () => {
  const navigate = useNavigate()
  const [projects, setProjects] = useState<Project[]>([
    {
      id: "1",
      name: "Community Health Drive",
      description: "Healthcare awareness and free checkup camps",
      status: "active",
      startDate: "2024-01-15",
      endDate: "2024-06-30",
      progress: 65,
      teamSize: 12,
      budget: "$15,000",
    },
    {
      id: "2",
      name: "Education Program",
      description: "Scholarship distribution and mentoring",
      status: "active",
      startDate: "2024-02-01",
      endDate: "2024-12-31",
      progress: 48,
      teamSize: 8,
      budget: "$22,000",
    },
    {
      id: "3",
      name: "Clean Water Initiative",
      description: "Groundwater testing and purification",
      status: "completed",
      startDate: "2023-06-01",
      endDate: "2023-12-31",
      progress: 100,
      teamSize: 15,
      budget: "$18,000",
    },
    {
      id: "4",
      name: "Women Empowerment",
      description: "Skills training and employment support",
      status: "planning",
      startDate: "2024-07-01",
      endDate: "2025-06-30",
      progress: 10,
      teamSize: 6,
      budget: "$25,000",
    },
  ])
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "completed" | "planning">("all")

  useEffect(() => {
    document.title = `${organizationName} | Projects`
  }, [])

  const filteredProjects = projects.filter((project) => {
    const matchesSearch = project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === "all" || project.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "active":
        return <Clock className="h-4 w-4 text-blue-600" />
      case "completed":
        return <CheckCircle2 className="h-4 w-4 text-green-600" />
      case "planning":
        return <AlertCircle className="h-4 w-4 text-yellow-600" />
      default:
        return null
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-blue-50 text-blue-700 border-blue-200"
      case "completed":
        return "bg-green-50 text-green-700 border-green-200"
      case "planning":
        return "bg-yellow-50 text-yellow-700 border-yellow-200"
      default:
        return "bg-gray-50 text-gray-700"
    }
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

  const handleDeleteProject = (projectId: string) => {
    setProjects(projects.filter((p) => p.id !== projectId))
    toast.success("Project deleted successfully")
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Projects</h1>
          <p className="text-sm text-gray-600 mt-1">
            Manage and monitor all organizational projects and initiatives.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => navigate("/admin/projects/new")}
            className="inline-flex items-center gap-2 rounded-lg bg-green-700 px-4 py-2 text-sm font-medium text-white hover:bg-green-800"
          >
            <Plus className="h-4 w-4" /> New Project
          </button>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:border-gray-300 hover:bg-gray-50"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search projects..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-700"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="px-4 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-700"
            aria-label="Filter projects by status"
            title="Filter projects by status"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
            <option value="planning">Planning</option>
          </select>
        </div>
      </div>

      {filteredProjects.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-xl border border-gray-200">
          <p className="text-gray-600 font-medium">No projects found</p>
          <p className="text-sm text-gray-500 mt-1">Try adjusting your search or filters</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredProjects.map((project) => (
            <div key={project.id} className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-semibold text-gray-900 text-lg">{project.name}</h3>
                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(project.status)}`}>
                      {getStatusIcon(project.status)} {project.status.charAt(0).toUpperCase() + project.status.slice(1)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">{project.description}</p>
                </div>
              </div>

              <div className="space-y-3 mb-4">
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-medium text-gray-700">Progress</span>
                    <span className="text-xs font-semibold text-gray-900">{project.progress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className={`bg-green-600 h-2 rounded-full transition-all ${getProgressWidthClass(project.progress)}`} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-xs text-gray-600 uppercase font-semibold">Team Size</p>
                    <p className="text-lg font-bold text-gray-900">{project.teamSize}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 uppercase font-semibold">Budget</p>
                    <p className="text-lg font-bold text-gray-900">{project.budget}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-2 border-t border-gray-200 text-sm">
                  <div>
                    <p className="text-xs text-gray-600">Start Date</p>
                    <p className="font-medium text-gray-900">{new Date(project.startDate).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600">End Date</p>
                    <p className="font-medium text-gray-900">{new Date(project.endDate).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>

              <div className="flex gap-2 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => navigate(`/admin/projects/${project.id}`)}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-green-50 text-green-700 py-2 hover:bg-green-100 font-medium transition"
                  aria-label={`View details for ${project.name}`}
                  title={`View details for ${project.name}`}
                >
                  <Eye className="h-4 w-4" /> View Details
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteProject(project.id)}
                  className="px-3 py-2 rounded-lg border border-red-200 text-red-700 hover:bg-red-50 transition"
                  aria-label={`Delete project ${project.name}`}
                  title={`Delete project ${project.name}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Projects
