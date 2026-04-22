import { useEffect, useState, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Pencil, ShieldAlert, History, User,
  ShieldCheck, ExternalLink, Loader2,
  Trash2,
  Plus,
  X,
} from 'lucide-react'
import { API_BASE_URL } from '../../config/api'
import { toast } from 'sonner'

interface UserDetail {
  id: string
  username: string
  isBlocked: boolean
  blockReason: string | null
  createdDate: string
  employee: Array<Record<string, string>> | null
  createdBy: Array<Record<string, string>>
  blockedDate: string | null
  blockedBy: Array<Record<string, string>> | null
}

interface LoginAttempt {
  ipAddress: string
  attemptDate: string
  isSuccess: boolean
}

interface Role {
  id: string
  name: string
  createdDate: string
}

interface AssignedRole {
  id: string
  user: Array<Record<string, string>>
  role: Array<Record<string, string>>
  assignedBy: Array<Record<string, string>> | null
  assignedDate: string
}

const UserAdmin = () => {
  const { userId } = useParams<{ userId: string }>()
  const navigate = useNavigate()

  const [userData, setUserData] = useState<UserDetail | null>(null)
  const [loginHistory, setLoginHistory] = useState<LoginAttempt[]>([])
  const [loading, setLoading] = useState(true)
  const [resetting, setResetting] = useState(false)
  const [assignedRoles, setAssignedRoles] = useState<AssignedRole[]>([])
  const [availableRoles, setAvailableRoles] = useState<Role[]>([])
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false)
  const [selectedRoleIds, setSelectedRoleIds] = useState<string[]>([])
  const [isAssigning, setIsAssigning] = useState(false)

  const getMapValue = (list: Array<Record<string, string>> | null | undefined, key: string): string => {
    if (!list || !Array.isArray(list)) return ""
    const found = list.find(map => map && map[key] !== undefined)
    return found ? found[key] : ""
  }

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const [userRes, securityRes, rolesRes, assignedRolesRes] = await Promise.all([
        fetch(`${API_BASE_URL}/user/detail/${userId}`, { credentials: "include" }),
        fetch(`${API_BASE_URL}/security/login-attempt/${userId}`, { credentials: "include" }),
        fetch(`${API_BASE_URL}/role/non-assigned/${userId}`, { credentials: "include" }),
        fetch(`${API_BASE_URL}/AssignedRole/roles/${userId}`, { credentials: "include" })
      ])

      if (userRes.ok) {
        const data = await userRes.json()
        setUserData(data)
      }
      if (securityRes.ok) {
        const data = await securityRes.json()
        setLoginHistory(data.loginAttempts || [])
      }
      if (rolesRes.ok) {
        const data = await rolesRes.json()
        setAvailableRoles(data.roles || [])
      }
      if (assignedRolesRes.ok) {
        const data = await assignedRolesRes.json()
        setAssignedRoles(data.assignedRoles || [])
      }
    } catch (err) {
      toast.error("Error fetching data")
    } finally {
      setLoading(false)
    }
  }, [userId])

  const handleAssignRoles = async () => {
    if (selectedRoleIds.length === 0) return
    setIsAssigning(true)
    try {
      const res = await fetch(`${API_BASE_URL}/AssignedRole/assign/multiple/${userId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roleIds: selectedRoleIds }),
        credentials: "include"
      })
      if (res.ok) {
        toast.success("Roles assigned successfully")
        setIsRoleModalOpen(false)
        setSelectedRoleIds([])
        fetchData()
      }
    } finally {
      setIsAssigning(false)
    }
  }

  const handleRevokeRole = async (roleId: string) => {
    if (!roleId || !userId) {
      toast.error("Required information missing")
      return
    }

    try {
      const res = await fetch(`${API_BASE_URL}/AssignedRole/revoke`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          roleId,
          userId
        }),
        credentials: "include"
      })

      const data = await res.json().catch(() => ({}))

      if (res.ok) {
        toast.success(data.message || "Role revoked")
        fetchData()
      } else {
        const errorMessage = data.message || "Failed to revoke role"
        toast.error(errorMessage)
        console.error("Revoke Error:", data)
      }
    } catch (err) {
      toast.error("Network error: Could not reach the server")
      console.error("Fetch error:", err)
    }
  }

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const handleResetPassword = async () => {
    setResetting(true)
    try {
      const res = await fetch(`${API_BASE_URL}/user/ResetPassword/${userId}`, {
        method: 'POST',
        credentials: "include"
      })
      if (res.ok) toast.success("Password reset notification sent")
      else toast.error("Failed to reset password")
    } catch {
      toast.error("Network error")
    } finally {
      setResetting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4">
        <Loader2 className="animate-spin text-emerald-900" size={40} />
        <p className="text-sm font-medium text-gray-500 uppercase tracking-widest">Loading User Profile...</p>
      </div>
    )
  }

  if (!userData) return <div className="p-8 text-center">User not found.</div>

  const empId = getMapValue(userData.employee, "employeeId")
  const empName = getMapValue(userData.employee, "name")

  return (
    <div className="max-w-6xl mx-auto p-8 bg-gray-50 min-h-screen font-sans">
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-emerald-900 rounded-lg flex items-center justify-center text-white font-bold text-lg uppercase">
            {userData.username.substring(0, 2)}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{userData.username}</h1>
            <p className="text-[10px] font-mono text-gray-400 flex items-center gap-1 uppercase">
              <span className={`w-2 h-2 rounded-full ${userData.isBlocked ? 'bg-red-400' : 'bg-emerald-400'}`}></span> {userData.id}
            </p>
          </div>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 bg-white border border-gray-200 text-gray-700 px-4 py-1.5 rounded-lg text-sm font-semibold hover:bg-gray-50">
            <Pencil size={14} className="text-emerald-700" /> Edit Profile
          </button>
          <button
            onClick={handleResetPassword}
            disabled={resetting}
            className="flex items-center gap-2 bg-emerald-900 text-white px-4 py-1.5 rounded-lg text-sm font-semibold hover:bg-emerald-950 disabled:opacity-50"
          >
            {resetting ? <Loader2 size={14} className="animate-spin" /> : <ShieldCheck size={14} />}
            Reset Password
          </button>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 md:col-span-4 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center gap-2 mb-6">
            <User size={16} className="text-gray-400" />
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Account Identity</h3>
          </div>
          <div className="space-y-4">
            <div>
              <p className="text-[10px] text-gray-400 font-bold mb-1 uppercase tracking-widest">Username</p>
              <p className="text-lg font-bold text-gray-800">{userData.username}</p>
            </div>
            <div>
              <p className="text-[10px] text-gray-400 font-bold mb-2 uppercase tracking-widest">Associated Employee</p>
              {empId ? (
                <div className="flex items-center justify-between p-3 bg-gray-50 border border-gray-100 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="bg-blue-100 p-2 rounded-lg text-blue-600"><User size={16} /></div>
                    <p className="text-xs font-bold text-gray-800 leading-tight">{empName}</p>
                  </div>
                  <button
                    onClick={() => navigate(`/admin/employee/${empId}`)}
                    className="text-gray-300 hover:text-emerald-700 transition-colors"
                  >
                    <ExternalLink size={16} />
                  </button>
                </div>
              ) : (
                <p className="text-xs text-gray-400 italic">No associated employee</p>
              )}
            </div>
          </div>
        </div>

        <div className="col-span-12 md:col-span-4 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center gap-2 mb-6">
            <History size={16} className="text-gray-400" />
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Audit Trail</h3>
          </div>
          <div className="space-y-6">
            <div>
              <p className="text-[10px] text-gray-400 font-bold mb-1 uppercase tracking-widest">Created Date</p>
              <p className="text-lg font-bold text-gray-800 leading-tight">
                {new Date(userData.createdDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
              </p>
              <p className="text-xs text-gray-400">{new Date(userData.createdDate).toLocaleTimeString()}</p>
            </div>
            <div>
              <p className="text-[10px] text-gray-400 font-bold mb-2 uppercase tracking-widest">Created By</p>
              <div className="flex items-center gap-2">
                <div className="bg-orange-100 text-orange-600 px-2 py-1 rounded-md text-[10px] font-bold uppercase">
                  {getMapValue(userData.createdBy, "username")?.substring(0, 2) || "SY"}
                </div>
                <p className="text-xs font-bold text-gray-800">{getMapValue(userData.createdBy, "username") || "System"}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="col-span-12 md:col-span-4 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center gap-2 mb-6">
            <ShieldAlert size={16} className="text-gray-400" />
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Access Status</h3>
          </div>
          <div className="flex justify-between items-center mb-6">
            <div>
              <p className="text-sm font-bold text-gray-800">Account Status</p>
              <p className="text-[10px] text-gray-400 uppercase">Current: {userData.isBlocked ? "Blocked" : "Active"}</p>
            </div>
            <div className={`w-10 h-5 rounded-full flex items-center px-1 transition-colors ${userData.isBlocked ? 'bg-red-500' : 'bg-emerald-600'}`}>
              <div className={`w-3.5 h-3.5 bg-white rounded-full transition-all ${userData.isBlocked ? 'ml-0' : 'ml-auto'}`}></div>
            </div>
          </div>

          {userData.isBlocked && (
            <div className="mt-4 border-l-2 border-red-600 pl-4 space-y-3">
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase mb-1 tracking-widest">Block Reason</p>
                <div className="bg-gray-100 p-3 rounded-xl text-xs text-gray-600 leading-relaxed italic">
                  "{userData.blockReason || "No reason provided"}"
                </div>
              </div>
              <div className="flex justify-between">
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Blocked By</p>
                  <p className="text-xs font-bold text-gray-800">{getMapValue(userData.blockedBy, "username") || "System"}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Date</p>
                  <p className="text-xs font-bold text-gray-800">
                    {userData.blockedDate ? new Date(userData.blockedDate).toLocaleDateString() : 'N/A'}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-12 gap-6 col-span-12">
          <div className="col-span-12 lg:col-span-4 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-2">
                <ShieldCheck size={18} className="text-emerald-700" />
                <h2 className="text-lg font-bold text-gray-800">Assigned Roles</h2>
              </div>
              <button
                onClick={() => setIsRoleModalOpen(true)}
                className="p-1.5 bg-emerald-50 text-emerald-700 rounded-lg hover:bg-emerald-100 transition"
              >
                <Plus size={18} />
              </button>
            </div>

            <div className="space-y-2">
              {assignedRoles.length > 0 ? assignedRoles.map((ar) => {
                const roleName = getMapValue(ar.role, "name")
                return (
                  <div key={ar.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-100 group">
                    <span className="text-sm font-bold text-gray-700">{roleName || "Unnamed Role"}</span>
                    <button
                      onClick={() => handleRevokeRole(getMapValue(ar.role, "id"))}
                      className="opacity-0 group-hover:opacity-100 p-1 text-red-400 hover:text-red-600 transition"
                      title="Revoke role"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                )
              }) : (
                <p className="text-xs text-gray-400 italic py-4">No roles assigned to this user.</p>
              )}
            </div>
          </div>

          <div className="col-span-12 lg:col-span-8 bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
            <h2 className="text-lg font-bold text-gray-800 mb-8">Login History</h2>
            {loginHistory.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-[10px] text-gray-400 text-left border-b">
                      <th className="pb-4 font-bold uppercase tracking-widest">IP Address</th>
                      <th className="pb-4 font-bold uppercase tracking-widest">Access Date</th>
                      <th className="pb-4 font-bold uppercase tracking-widest text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {loginHistory.map((log, idx) => (
                      <LoginRow
                        key={idx}
                        ip={log.ipAddress}
                        date={log.attemptDate}
                        status={log.isSuccess ? 'SUCCESS' : 'FAILED'}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-sm text-gray-400 text-center py-10">No login attempts recorded.</p>
            )}
          </div>
        </div>

        {isRoleModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
              <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                <h3 className="text-lg font-bold text-gray-900">Assign Roles</h3>
                <button onClick={() => setIsRoleModalOpen(false)}>
                  <X size={20} className="text-gray-400 hover:text-gray-600" />
                </button>
              </div>
              <div className="p-6 space-y-4 max-h-96 overflow-y-auto">
                {availableRoles.map(role => (
                  <label
                    key={role.id}
                    className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl cursor-pointer hover:bg-emerald-50 transition border border-transparent has-checked:border-emerald-200"
                  >
                    <input
                      type="checkbox"
                      className="w-4 h-4 accent-emerald-900"
                      checked={selectedRoleIds.includes(role.id)}
                      onChange={(e) => {
                        if (e.target.checked) setSelectedRoleIds([...selectedRoleIds, role.id])
                        else setSelectedRoleIds(selectedRoleIds.filter(id => id !== role.id))
                      }}
                    />
                    <span className="text-sm font-bold text-gray-700">{role.name}</span>
                  </label>
                ))}
                {availableRoles.length === 0 && (
                  <p className="text-sm text-gray-400 text-center py-4">All available roles are already assigned.</p>
                )}
              </div>
              <div className="px-6 py-4 bg-gray-50 border-t flex justify-end gap-3">
                <button
                  onClick={() => setIsRoleModalOpen(false)}
                  className="text-sm font-bold text-gray-500 hover:text-gray-700"
                >
                  Cancel
                </button>
                <button
                  disabled={isAssigning || selectedRoleIds.length === 0}
                  onClick={handleAssignRoles}
                  className="px-6 py-2 bg-emerald-900 text-white rounded-xl text-sm font-bold disabled:opacity-50 hover:bg-emerald-950 transition-colors shadow-lg shadow-emerald-900/10"
                >
                  {isAssigning ? "Assigning..." : `Assign (${selectedRoleIds.length})`}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

const LoginRow = ({ ip, date, status }: { ip: string; date: string; status: string }) => (
  <tr className="group hover:bg-gray-50/50 transition-colors">
    <td className="py-4 font-mono text-gray-400 font-medium text-xs">{ip}</td>
    <td className="py-4 text-gray-600 font-medium">{new Date(date).toLocaleString()}</td>
    <td className="py-4 text-right">
      <span className={`text-[8px] font-bold px-3 py-1 rounded-full border ${status === 'SUCCESS'
        ? 'bg-emerald-50 text-emerald-600 border-emerald-100'
        : 'bg-red-50 text-red-500 border-red-100'
        }`}>
        • {status}
      </span>
    </td>
  </tr>
)

export default UserAdmin
