import { useState, useEffect } from 'react'
import {
  Plus,
  SlidersHorizontal,
  Download,
  Leaf,
  X,
  Info
} from 'lucide-react'
import { API_BASE_URL } from '../../config/api'
import { Link, useLocation } from 'react-router-dom'

interface BackendTeam {
  id: string
  name: string
  createdDate: string
  isActive: boolean
}

interface TeamsResponse {
  teams: BackendTeam[]
  totalElements: number
  totalPages: number
}

const TeamsPage = () => {
  const [teams, setTeams] = useState<BackendTeam[]>([])
  const [counts, setCounts] = useState({ total: 0, active: 0, inactive: 0 })
  const [page, setPage] = useState(0)
  const [pagination, setPagination] = useState({ totalElements: 0, totalPages: 0 })
  const [loading, setLoading] = useState(true)
  const pageSize = 10

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [newTeamName, setNewTeamName] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const location = useLocation();
  const rolePath = location.pathname.split('/')[1];

  useEffect(() => {
    fetchData()
  }, [page])

  const fetchData = async () => {
    setLoading(true)
    try {
      const [totalRes, activeRes, inactiveRes, listRes] = await Promise.all([
        fetch(`${API_BASE_URL}/team/total-count`, { credentials: "include" }),
        fetch(`${API_BASE_URL}/team/count/true`, { credentials: "include" }),
        fetch(`${API_BASE_URL}/team/count/false`, { credentials: "include" }),
        fetch(`${API_BASE_URL}/team/teams?page=${page}&size=${pageSize}`, { credentials: "include" })
      ])

      const total = await totalRes.json()
      const active = await activeRes.json()
      const inactive = await inactiveRes.json()
      const listData: TeamsResponse = await listRes.json()

      setCounts({ total, active, inactive })
      setTeams(listData.teams)
      setPagination({
        totalElements: listData.totalElements,
        totalPages: listData.totalPages
      })
    } catch (error) {
      console.error("Failed to fetch teams:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTeamName.trim()) return

    setIsSubmitting(true)
    try {
      const response = await fetch(`${API_BASE_URL}/team/create`, {
        credentials: "include",
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newTeamName }),
      })

      if (response.ok) {
        setNewTeamName('')
        setIsModalOpen(false)
        fetchData()
      }
    } catch (error) {
      console.error("Error creating team:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F9FBFA] p-8 font-sans text-slate-900">
      {/* Header Section */}
      <div className="max-w-7xl mx-auto flex justify-between items-start mb-10">
        <div>
          <h1 className="text-4xl font-bold tracking-tight mb-2">Teams</h1>
          <p className="text-slate-500 font-medium">Coordinate expertise across your projects.</p>
        </div>

        {(rolePath === "project-coordinator") ?
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-[#065F46] hover:bg-[#064E3B] text-white px-5 py-2.5 rounded-lg font-bold transition-all shadow-sm"
          >
            <Plus size={20} strokeWidth={3} />
            Create Team
          </button>
          : ""
        }
      </div>

      {/* Stats Cards */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <StatCard title="Total Teams" value={counts.total} />
        <StatCard title="Active Teams" value={counts.active} showLeaf />
        <StatCard title="Inactive Teams" value={counts.inactive} />
      </div>

      {/* Table Section */}
      <div className="max-w-7xl mx-auto bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-50 flex justify-between items-center">
          <h2 className="text-lg font-bold">Active Squads</h2>
          <div className="flex items-center gap-4 text-slate-400">
            <button className="hover:text-emerald-700 transition-colors" title="Filter teams" aria-label="Filter teams"><SlidersHorizontal size={20} /></button>
            <button className="hover:text-emerald-700 transition-colors" title="Download teams" aria-label="Download teams"><Download size={20} /></button>
          </div>
        </div>

        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-50">
              <th className="px-8 py-5">Team Name</th>
              <th className="px-8 py-5">Status</th>
              <th className="px-8 py-5">Created Date</th>
              <th className="px-8 py-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {loading ? (
              <tr><td colSpan={4} className="p-10 text-center text-slate-400">Loading teams...</td></tr>
            ) : teams.map((team) => (
              <tr key={team.id} className="group hover:bg-slate-50/50 transition-colors">
                <td className="px-8 py-5">
                  <div className="flex items-center gap-4">
                    <span className="font-bold text-slate-800">{team.name}</span>
                  </div>
                </td>
                <td className="px-8 py-5">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold ${team.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
                    }`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${team.isActive ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                    {team.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-8 py-5 text-sm font-medium text-slate-500">
                  {new Date(team.createdDate).toLocaleDateString()}
                </td>
                <td className="px-8 py-5 text-right">
                  <Link
                    to={`/${rolePath}/team/${team.id}`}
                    className="group relative inline-flex items-center justify-end"
                  >
                    <span className="absolute right-8 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 text-xs font-bold text-emerald-700 whitespace-nowrap bg-emerald-50 px-2 py-1 rounded-md">
                      View Details
                    </span>
                    {/* The "i" Icon */}
                    <div className="text-slate-300 group-hover:text-emerald-600 transition-colors p-1">
                      <Info size={20} />
                    </div>
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Pagination */}
        <div className="p-6 flex items-center justify-between border-t border-slate-50">
          <p className="text-xs font-medium text-slate-400">
            Showing <span className="text-slate-600 font-bold">{teams.length} of {pagination.totalElements}</span> teams
          </p>
          <div className="flex gap-2">
            <button
              disabled={page === 0}
              onClick={() => setPage(p => p - 1)}
              className="px-4 py-2 border border-slate-200 rounded-lg text-xs font-bold text-slate-600 disabled:opacity-30"
            >
              Previous
            </button>
            <button
              disabled={page >= pagination.totalPages - 1}
              onClick={() => setPage(p => p + 1)}
              className="px-6 py-2 border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-30"
            >
              Next
            </button>
          </div>
        </div>
      </div>
      {/* CREATE TEAM MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            onClick={() => setIsModalOpen(false)}
          />

          {/* Modal Content */}
          <div className="relative bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-xl font-bold text-slate-800">New Team</h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors"
                title="Close modal"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateTeam} className="p-6">
              <div className="mb-6">
                <label className="block text-xs font-bold text-emerald-800 uppercase tracking-widest mb-2">
                  Team Name
                </label>
                <input
                  autoFocus
                  type="text"
                  value={newTeamName}
                  onChange={(e) => setNewTeamName(e.target.value)}
                  placeholder="Enter Group Name"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-slate-800 font-medium"
                  required
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-4 py-3 border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || !newTeamName.trim()}
                  className="flex-1 px-4 py-3 bg-[#065F46] hover:bg-[#064E3B] disabled:bg-slate-200 disabled:cursor-not-allowed text-white rounded-xl font-bold transition-all shadow-md shadow-emerald-900/10"
                >
                  {isSubmitting ? 'Creating...' : 'Create Team'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

const StatCard = ({ title, value, showLeaf = false }: { title: string, value: number, showLeaf?: boolean }) => (
  <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm relative overflow-hidden">
    {showLeaf && <Leaf className="absolute -right-4 -top-4 text-slate-50 opacity-10" size={140} />}
    <p className="text-[11px] font-bold text-emerald-800 uppercase tracking-widest mb-4">{title}</p>
    <div className="flex items-baseline gap-3 relative z-10">
      <span className="text-5xl font-bold">{value}</span>
    </div>
  </div>
)

export default TeamsPage
