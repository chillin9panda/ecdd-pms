import React, { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import {
  Users,
  FolderOpen,
  DollarSign,
  TrendingUp,
  MapPin,
  Target,
  BarChart3,
  Plus,
  Eye,
  Settings,
  FileText,
} from "lucide-react"
import { organizationName } from "../../config/Constants"

interface Project {
  id: string
  name: string
  status: "planning" | "active" | "completed"
  beneficiaries: number
  budget: number
  location: string
  startDate: string
}

interface DashboardStats {
  totalProjects: number
  activeProjects: number
  completedProjects: number
  totalBeneficiaries: number
  totalBudget: number
  monthlyGrowth: number
}

// Mock data - replace with API calls
const mockStats: DashboardStats = {
  totalProjects: 24,
  activeProjects: 8,
  completedProjects: 16,
  totalBeneficiaries: 1250,
  totalBudget: 450000,
  monthlyGrowth: 12.5,
}

const mockRecentProjects: Project[] = [
  {
    id: "1",
    name: "Community Health Initiative",
    status: "active",
    beneficiaries: 150,
    budget: 25000,
    location: "Downtown District",
    startDate: "2026-03-15",
  },
  {
    id: "2",
    name: "Education Support Program",
    status: "completed",
    beneficiaries: 200,
    budget: 35000,
    location: "North Suburb",
    startDate: "2026-02-01",
  },
  {
    id: "3",
    name: "Environmental Cleanup",
    status: "planning",
    beneficiaries: 300,
    budget: 18000,
    location: "River Valley",
    startDate: "2026-04-20",
  },
]

const Dashboard: React.FC = () => {
  const [stats] = useState<DashboardStats>(mockStats)
  const [recentProjects] = useState<Project[]>(mockRecentProjects)
  const navigate = useNavigate()

  const handleNavigateToProjects = (path: string) => {
    navigate(path)
  }

  useEffect(() => {
    document.title = `${organizationName} | Dashboard`
  }, [])

  const getStatusColor = (status: Project["status"]) => {
    switch (status) {
      case "planning":
        return "bg-yellow-100 text-yellow-800"
      case "active":
        return "bg-green-100 text-green-800"
      case "completed":
        return "bg-blue-100 text-blue-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount)
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col space-y-2 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 truncate">Admin Dashboard</h1>
          <p className="text-sm sm:text-base text-gray-600 mt-1">
            Welcome back! Here's what's happening with your NGO projects.
          </p>
        </div>
        <div className="flex-shrink-0">
          <p className="text-xs sm:text-sm text-gray-500">
            Last updated: {new Date().toLocaleDateString()}
          </p>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <button
          type="button"
          onClick={() => handleNavigateToProjects("/admin/projects")}
          className="text-left bg-white rounded-xl border border-gray-200 p-4 sm:p-6 shadow-sm hover:shadow-md transition-all duration-200 hover:scale-[1.02]"
        >
          <div className="flex items-center justify-between">
            <div className="flex-1 min-w-0">
              <p className="text-xs sm:text-sm font-medium text-gray-600 truncate">Total Projects</p>
              <p className="text-2xl sm:text-3xl font-bold text-gray-900 mt-1">
                {stats.totalProjects}
              </p>
            </div>
            <div className="bg-blue-100 p-2 sm:p-3 rounded-lg ml-2 sm:ml-0 flex-shrink-0">
              <FolderOpen className="h-5 w-5 sm:h-6 sm:w-6 text-blue-600" />
            </div>
          </div>
          <div className="mt-3 sm:mt-4 flex items-center text-xs sm:text-sm">
            <TrendingUp className="h-3 w-3 sm:h-4 sm:w-4 text-green-500 mr-1 flex-shrink-0" />
            <span className="text-green-600 font-medium truncate">
              +{stats.monthlyGrowth}% this month
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => handleNavigateToProjects("/admin/projects?status=active")}
          className="text-left bg-white rounded-xl border border-gray-200 p-4 sm:p-6 shadow-sm hover:shadow-md transition-all duration-200 hover:scale-[1.02]"
        >
          <div className="flex items-center justify-between">
            <div className="flex-1 min-w-0">
              <p className="text-xs sm:text-sm font-medium text-gray-600 truncate">Active Projects</p>
              <p className="text-2xl sm:text-3xl font-bold text-gray-900 mt-1">
                {stats.activeProjects}
              </p>
            </div>
            <div className="bg-green-100 p-2 sm:p-3 rounded-lg ml-2 sm:ml-0 flex-shrink-0">
              <Target className="h-5 w-5 sm:h-6 sm:w-6 text-green-600" />
            </div>
          </div>
          <div className="mt-3 sm:mt-4 flex items-center text-xs sm:text-sm">
            <span className="text-gray-600 truncate">Currently running</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => handleNavigateToProjects("/admin/projects?filter=beneficiaries")}
          className="text-left bg-white rounded-xl border border-gray-200 p-4 sm:p-6 shadow-sm hover:shadow-md transition-all duration-200 hover:scale-[1.02]"
        >
          <div className="flex items-center justify-between">
            <div className="flex-1 min-w-0">
              <p className="text-xs sm:text-sm font-medium text-gray-600 truncate">Total Beneficiaries</p>
              <p className="text-2xl sm:text-3xl font-bold text-gray-900 mt-1">
                {stats.totalBeneficiaries.toLocaleString()}
              </p>
            </div>
            <div className="bg-purple-100 p-2 sm:p-3 rounded-lg ml-2 sm:ml-0 flex-shrink-0">
              <Users className="h-5 w-5 sm:h-6 sm:w-6 text-purple-600" />
            </div>
          </div>
          <div className="mt-3 sm:mt-4 flex items-center text-xs sm:text-sm">
            <span className="text-gray-600 truncate">People impacted</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => handleNavigateToProjects("/admin/projects?filter=budget")}
          className="text-left bg-white rounded-xl border border-gray-200 p-4 sm:p-6 shadow-sm hover:shadow-md transition-all duration-200 hover:scale-[1.02]"
        >
          <div className="flex items-center justify-between">
            <div className="flex-1 min-w-0">
              <p className="text-xs sm:text-sm font-medium text-gray-600 truncate">Total Budget</p>
              <p className="text-2xl sm:text-3xl font-bold text-gray-900 mt-1 text-sm sm:text-base">
                {formatCurrency(stats.totalBudget)}
              </p>
            </div>
            <div className="bg-emerald-100 p-2 sm:p-3 rounded-lg ml-2 sm:ml-0 flex-shrink-0">
              <DollarSign className="h-5 w-5 sm:h-6 sm:w-6 text-emerald-600" />
            </div>
          </div>
          <div className="mt-3 sm:mt-4 flex items-center text-xs sm:text-sm">
            <span className="text-gray-600 truncate">Allocated funds</span>
          </div>
        </button>
      </div>

      {/* Charts and Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
        {/* Project Status Overview */}
        <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            <h2 className="text-lg sm:text-xl font-semibold text-gray-900">Project Status</h2>
            <BarChart3 className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
          </div>
          <div className="space-y-3 sm:space-y-4">
            <button
              type="button"
              onClick={() => handleNavigateToProjects("/admin/projects?status=active")}
              className="w-full flex items-center justify-between rounded-lg px-2 py-3 sm:px-3 sm:py-4 text-left hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center min-w-0 flex-1">
                <div className="w-3 h-3 bg-green-500 rounded-full mr-2 sm:mr-3 flex-shrink-0"></div>
                <span className="text-xs sm:text-sm font-medium text-gray-700 truncate">Active</span>
              </div>
              <div className="flex items-center ml-2">
                <div className="w-16 sm:w-20 bg-gray-200 rounded-full h-2 mr-2 sm:mr-3">
                  <div
                    className="bg-green-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${(stats.activeProjects / stats.totalProjects) * 100}%` }}
                  ></div>
                </div>
                <span className="text-xs sm:text-sm text-gray-600 font-medium">{stats.activeProjects}</span>
              </div>
            </button>
            <div className="flex items-center justify-between">
              <div className="flex items-center min-w-0 flex-1">
                <div className="w-3 h-3 bg-blue-500 rounded-full mr-2 sm:mr-3 flex-shrink-0"></div>
                <span className="text-xs sm:text-sm font-medium text-gray-700 truncate">Completed</span>
              </div>
              <div className="flex items-center ml-2">
                <div className="w-16 sm:w-20 bg-gray-200 rounded-full h-2 mr-2 sm:mr-3">
                  <div
                    className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${(stats.completedProjects / stats.totalProjects) * 100}%` }}
                  ></div>
                </div>
                <span className="text-xs sm:text-sm text-gray-600 font-medium">{stats.completedProjects}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleNavigateToProjects("/admin/projects?status=planning")}
              className="w-full flex items-center justify-between rounded-lg px-2 py-3 sm:px-3 sm:py-4 text-left hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center min-w-0 flex-1">
                <div className="w-3 h-3 bg-yellow-500 rounded-full mr-2 sm:mr-3 flex-shrink-0"></div>
                <span className="text-xs sm:text-sm font-medium text-gray-700 truncate">Planning</span>
              </div>
              <div className="flex items-center ml-2">
                <div className="w-16 sm:w-20 bg-gray-200 rounded-full h-2 mr-2 sm:mr-3">
                  <div
                    className="bg-yellow-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${((stats.totalProjects - stats.activeProjects - stats.completedProjects) / stats.totalProjects) * 100}%` }}
                  ></div>
                </div>
                <span className="text-xs sm:text-sm text-gray-600 font-medium">
                  {stats.totalProjects - stats.activeProjects - stats.completedProjects}
                </span>
              </div>
            </button>
          </div>
        </div>

        {/* Recent Projects */}
        <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            <h2 className="text-lg sm:text-xl font-semibold text-gray-900">Recent Projects</h2>
            <Eye className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
          </div>
          <div className="space-y-3 sm:space-y-4">
            {recentProjects.map((project) => (
              <button
                key={project.id}
                type="button"
                onClick={() => handleNavigateToProjects(`/admin/projects/${project.id}`)}
                className="w-full flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 sm:p-4 border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors text-left"
              >
                <div className="flex-1 min-w-0 mb-2 sm:mb-0">
                  <h3 className="font-medium text-gray-900 text-sm sm:text-base truncate">{project.name}</h3>
                  <div className="flex flex-wrap items-center mt-1 space-x-2 sm:space-x-4 text-xs sm:text-sm text-gray-600">
                    <div className="flex items-center">
                      <MapPin className="h-3 w-3 sm:h-4 sm:w-4 mr-1 flex-shrink-0" />
                      <span className="truncate">{project.location}</span>
                    </div>
                    <div className="flex items-center">
                      <Users className="h-3 w-3 sm:h-4 sm:w-4 mr-1 flex-shrink-0" />
                      <span>{project.beneficiaries}</span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-end space-y-1 sm:space-y-2 sm:space-x-0 space-x-2">
                  <span
                    className={`px-2 py-1 text-xs font-medium rounded-full whitespace-nowrap ${getStatusColor(
                      project.status
                    )}`}
                  >
                    {project.status.charAt(0).toUpperCase() + project.status.slice(1)}
                  </span>
                  <span className="text-xs sm:text-sm text-gray-500 font-medium">
                    {formatCurrency(project.budget)}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-6 shadow-sm">
        <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-4 sm:mb-6">Quick Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <button
            onClick={() => navigate('/admin/projects/new')}
            className="group flex flex-col items-center justify-center p-3 sm:p-4 border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-green-300 transition-all duration-200 hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-opacity-50"
          >
            <div className="text-center">
              <Plus className="h-6 w-6 sm:h-8 sm:w-8 text-blue-600 mx-auto mb-2 group-hover:scale-110 transition-transform duration-200" />
              <span className="text-xs sm:text-sm font-medium text-gray-900">New Project</span>
            </div>
          </button>
          <button
            onClick={() => navigate('/admin/users')}
            className="group flex flex-col items-center justify-center p-3 sm:p-4 border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-green-300 transition-all duration-200 hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-opacity-50"
          >
            <div className="text-center">
              <Users className="h-6 w-6 sm:h-8 sm:w-8 text-green-600 mx-auto mb-2 group-hover:scale-110 transition-transform duration-200" />
              <span className="text-xs sm:text-sm font-medium text-gray-900">Manage Users</span>
            </div>
          </button>
          <button
            onClick={() => navigate('/admin/reports')}
            className="group flex flex-col items-center justify-center p-3 sm:p-4 border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-green-300 transition-all duration-200 hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-opacity-50"
          >
            <div className="text-center">
              <FileText className="h-6 w-6 sm:h-8 sm:w-8 text-purple-600 mx-auto mb-2 group-hover:scale-110 transition-transform duration-200" />
              <span className="text-xs sm:text-sm font-medium text-gray-900">View Reports</span>
            </div>
          </button>
          <button
            onClick={() => navigate('/admin/settings')}
            className="group flex flex-col items-center justify-center p-3 sm:p-4 border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-green-300 transition-all duration-200 hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-opacity-50"
          >
            <div className="text-center">
              <Settings className="h-6 w-6 sm:h-8 sm:w-8 text-gray-600 mx-auto mb-2 group-hover:scale-110 transition-transform duration-200" />
              <span className="text-xs sm:text-sm font-medium text-gray-900">Settings</span>
            </div>
          </button>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
