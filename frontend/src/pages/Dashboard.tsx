import React, { useEffect, useState, useCallback } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import {
  Users,
  FolderOpen,
  DollarSign,
  Calendar,
  Target,
  BarChart3,
  Eye,
  RefreshCw,
} from "lucide-react"
import { organizationName } from "./../config/Constants"
import { API_BASE_URL } from "./../config/api"
import { toast } from "sonner"

// Interfaces matching exact backend record structures
interface RecentProject {
  projectId: string
  projectName: string
  beneficiaryCount: number
  status: string // "Active" | "Planned" | "Completed" etc.
  fund: number
  deadline: string
}

interface DashboardStats {
  totalProjects: number
  activeProjects: number
  completedProjects: number
  plannedProjects: number
  totalBeneficiaries: number
  availableFunds: number
}

const Dashboard: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const rolePath = location.pathname.split("/")[1]

  // Component State
  const [stats, setStats] = useState<DashboardStats>({
    totalProjects: 0,
    activeProjects: 0,
    completedProjects: 0,
    plannedProjects: 0,
    totalBeneficiaries: 0,
    availableFunds: 0,
  })
  const [recentProjects, setRecentProjects] = useState<RecentProject[]>([])
  const [loading, setLoading] = useState<boolean>(true)

  // Combined fetch pipeline targeting your specific endpoint paths
  const fetchDashboardData = useCallback(async () => {
    setLoading(true)
    try {
      const fetchOptions = { credentials: "include" as const }

      const [
        resCompletedTrue,   // Count of completed projects
        resCompletedFalse,  // Count of non-completed projects (Active + Planned)
        resBeneficiaries,   // Total beneficiary population count
        resAvailableFunds,  // Total unallocated available wallet funds
        resPlannedCount,    // Explicit count matching "Planned" string
        resActiveCount,     // Explicit count matching "Active" string
        resRecent,          // Pageable list containing recent project arrays
      ] = await Promise.all([
        fetch(`${API_BASE_URL}/project/count/true`, fetchOptions),
        fetch(`${API_BASE_URL}/project/count/false`, fetchOptions),
        fetch(`${API_BASE_URL}/beneficiary/total-count`, fetchOptions),
        fetch(`${API_BASE_URL}/FundIncome/available`, fetchOptions),
        fetch(`${API_BASE_URL}/project/counts/Planned`, fetchOptions),
        fetch(`${API_BASE_URL}/project/counts/Active`, fetchOptions),
        fetch(`${API_BASE_URL}/project/recent?page=0&size=3&sort=createdDate,desc`, fetchOptions),
      ])

      // Parse payload values safely
      const completedCount = resCompletedTrue.ok ? await resCompletedTrue.json() : 0
      const activeAndPlannedCount = resCompletedFalse.ok ? await resCompletedFalse.json() : 0
      const totalBeneficiaries = resBeneficiaries.ok ? await resBeneficiaries.json() : 0
      const availableFunds = resAvailableFunds.ok ? await resAvailableFunds.json() : 0
      const plannedProjects = resPlannedCount.ok ? await resPlannedCount.json() : 0
      const activeProjects = resActiveCount.ok ? await resActiveCount.json() : 0

      let recentProjectsList: RecentProject[] = []
      if (resRecent.ok) {
        const recentData = await resRecent.json()
        recentProjectsList = recentData.projects || []
      }

      setStats({
        totalProjects: completedCount + activeAndPlannedCount,
        activeProjects: activeProjects, // Derived straight from explicit status call
        completedProjects: completedCount,
        plannedProjects: plannedProjects,
        totalBeneficiaries,
        availableFunds,
      })

      setRecentProjects(recentProjectsList.slice(0, 3)) // Safety crop to ensure exact top 3 entries
    } catch (error) {
      console.error("Dashboard metric resolution failure:", error)
      toast.error("Failed to load live dashboard statistics")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    document.title = `${organizationName} | Dashboard`
    fetchDashboardData()
  }, [fetchDashboardData])

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case "planned":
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
      currency: "ETB",
    }).format(amount)
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-gray-200 border-t-green-800" />
        <p className="text-sm font-medium text-gray-500">Compiling real-time registry insights...</p>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col space-y-2 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 truncate">Dashboard</h1>
          <p className="text-sm sm:text-base text-gray-600 mt-1">
            Welcome back! Here's what's happening across your project landscape.
          </p>
        </div>
        <div className="flex flex-shrink-0 items-center gap-3">
          <button
            onClick={fetchDashboardData}
            className="p-2 text-gray-400 hover:text-gray-600 border border-gray-200 bg-white rounded-lg hover:shadow-sm transition"
            title="Refresh Metrics"
          >
            <RefreshCw size={16} />
          </button>
          <p className="text-xs sm:text-sm text-gray-500 whitespace-nowrap">
            Last synced: {new Date().toLocaleTimeString()}
          </p>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {/* Metric Card 1: Total Projects */}
        <button
          type="button"
          onClick={() => navigate(`/${rolePath}/projects`)}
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
            <span className="text-gray-600 truncate">All registered programs</span>
          </div>
        </button>

        {/* Metric Card 2: Active Projects */}
        <button
          type="button"
          onClick={() => navigate(`/${rolePath}/projects`)}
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
            <span className="text-gray-600 truncate">Currently running in fields</span>
          </div>
        </button>

        {/* Metric Card 3: Total Beneficiaries */}
        <button
          type="button"
          onClick={() => navigate(`/${rolePath}/beneficiaries`)}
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
            <span className="text-gray-600 truncate">Total individuals impacted</span>
          </div>
        </button>

        {/* Metric Card 4: Available Funds */}
        <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex-1 min-w-0">
              <p className="text-xs sm:text-sm font-medium text-gray-600 truncate">Available Funds</p>
              <p className="text-xl sm:text-2xl font-bold text-emerald-700 mt-1 truncate">
                {formatCurrency(stats.availableFunds)}
              </p>
            </div>
            <div className="bg-emerald-100 p-2 sm:p-3 rounded-lg ml-2 sm:ml-0 flex-shrink-0">
              <DollarSign className="h-5 w-5 sm:h-6 sm:w-6 text-emerald-600" />
            </div>
          </div>
          <div className="mt-3 sm:mt-4 flex items-center text-xs sm:text-sm">
            <span className="text-gray-600 truncate">Liquid operational capital</span>
          </div>
        </div>
      </div>

      {/* Charts and Recent Activity Grid split section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">

        {/* Section Left: Project Status Overview Progress Bars */}
        <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            <h2 className="text-lg sm:text-xl font-semibold text-gray-900">Project Status Breakdown</h2>
            <BarChart3 className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
          </div>
          <div className="space-y-3 sm:space-y-4">
            {/* Row 1: Active Progress */}
            <div className="w-full flex items-center justify-between rounded-lg px-2 py-3 sm:px-3 sm:py-4 text-left">
              <div className="flex items-center min-w-0 flex-1">
                <div className="w-3 h-3 bg-green-500 rounded-full mr-2 sm:mr-3 flex-shrink-0"></div>
                <span className="text-xs sm:text-sm font-medium text-gray-700 truncate">Active</span>
              </div>
              <div className="flex items-center ml-2">
                <div className="w-16 sm:w-20 bg-gray-200 rounded-full h-2 mr-2 sm:mr-3">
                  <div
                    className="bg-green-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${stats.totalProjects > 0 ? (stats.activeProjects / stats.totalProjects) * 100 : 0}%` }}
                  ></div>
                </div>
                <span className="text-xs sm:text-sm text-gray-600 font-medium">{stats.activeProjects}</span>
              </div>
            </div>

            {/* Row 2: Completed Progress */}
            <div className="w-full flex items-center justify-between rounded-lg px-2 py-3 sm:px-3 sm:py-4 text-left border-t border-b border-gray-50">
              <div className="flex items-center min-w-0 flex-1">
                <div className="w-3 h-3 bg-blue-500 rounded-full mr-2 sm:mr-3 flex-shrink-0"></div>
                <span className="text-xs sm:text-sm font-medium text-gray-700 truncate">Completed</span>
              </div>
              <div className="flex items-center ml-2">
                <div className="w-16 sm:w-20 bg-gray-200 rounded-full h-2 mr-2 sm:mr-3">
                  <div
                    className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${stats.totalProjects > 0 ? (stats.completedProjects / stats.totalProjects) * 100 : 0}%` }}
                  ></div>
                </div>
                <span className="text-xs sm:text-sm text-gray-600 font-medium">{stats.completedProjects}</span>
              </div>
            </div>

            {/* Row 3: Planned Progress */}
            <div className="w-full flex items-center justify-between rounded-lg px-2 py-3 sm:px-3 sm:py-4 text-left">
              <div className="flex items-center min-w-0 flex-1">
                <div className="w-3 h-3 bg-yellow-500 rounded-full mr-2 sm:mr-3 flex-shrink-0"></div>
                <span className="text-xs sm:text-sm font-medium text-gray-700 truncate">Planned</span>
              </div>
              <div className="flex items-center ml-2">
                <div className="w-16 sm:w-20 bg-gray-200 rounded-full h-2 mr-2 sm:mr-3">
                  <div
                    className="bg-yellow-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${stats.totalProjects > 0 ? (stats.plannedProjects / stats.totalProjects) * 100 : 0}%` }}
                  ></div>
                </div>
                <span className="text-xs sm:text-sm text-gray-600 font-medium">{stats.plannedProjects}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Section Right: Live Recent Projects Stream View */}
        <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            <h2 className="text-lg sm:text-xl font-semibold text-gray-900">Recent Projects Added</h2>
            <Eye className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
          </div>
          <div className="space-y-3 sm:space-y-4">
            {recentProjects.map((project) => (
              <button
                key={project.projectId}
                type="button"
                onClick={() => navigate(`/${rolePath}/project/${project.projectId}`)}
                className="w-full flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 sm:p-4 border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors text-left"
              >
                <div className="flex-1 min-w-0 mb-2 sm:mb-0">
                  <h3 className="font-medium text-gray-900 text-sm sm:text-base truncate">{project.projectName}</h3>
                  <div className="flex flex-wrap items-center mt-1 space-x-2 sm:space-x-4 text-xs sm:text-sm text-gray-600">
                    <div className="flex items-center text-amber-700 font-medium">
                      <Calendar className="h-3 w-3 sm:h-4 sm:w-4 mr-1 flex-shrink-0 text-amber-600" />
                      <span className="truncate">
                        Deadline: {new Date(project.deadline).toLocaleDateString(undefined, {
                          month: 'short', day: 'numeric', year: 'numeric'
                        })}
                      </span>
                    </div>
                    <div className="flex items-center text-gray-500">
                      <Users className="h-3 w-3 sm:h-4 sm:w-4 mr-1 flex-shrink-0 text-gray-400" />
                      <span>{project.beneficiaryCount} Beneficiaries</span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-end space-y-1 sm:space-y-2 sm:space-x-0 space-x-2">
                  <span
                    className={`px-2.5 py-0.5 text-xs font-semibold rounded-full whitespace-nowrap uppercase tracking-wider ${getStatusColor(
                      project.status
                    )}`}
                  >
                    {project.status}
                  </span>
                  <span className="text-xs sm:text-sm text-gray-900 font-bold">
                    {formatCurrency(project.fund)}
                  </span>
                </div>
              </button>
            ))}
            {recentProjects.length === 0 && (
              <p className="text-center py-8 text-sm text-gray-400 italic">No recent projects deployed yet.</p>
            )}
          </div>
        </div>

      </div>
    </div>
  )
}

export default Dashboard
