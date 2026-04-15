import React, { useEffect, useState, useCallback, useMemo } from "react"
import { useNavigate } from "react-router-dom"
import { organizationName } from "../../config/Constants"
import { API_BASE_URL } from "../../config/api"
import { Search, UserPlus, RefreshCw, Trash2, UserCheck, UserX, Info } from "lucide-react"
import { toast } from "sonner"
import { ConfirmationModal } from "../../components/common/ConfirmationModal"

interface User {
  id: string
  employeeName?: string
  username: string
  isBlocked: boolean
  createdDate: string
}

interface GetUsersResponse {
  users: User[]
  totalElements: number
  totalPages: number
}

const UserManagement: React.FC = () => {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [isAddUserOpen, setIsAddUserOpen] = useState(false)
  const [targetEmployeeId, setTargetEmployeeId] = useState("")
  const [employees, setEmployees] = useState<{ id: string, name: string }[]>([])
  const [employeeSearch, setEmployeeSearch] = useState("")
  const [showDropdown, setShowDropdown] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [targetUserId, setTargetUserId] = useState<string | null>(null);

  const openDeleteModal = (userId: string) => {
    setTargetUserId(userId);
    setIsModalOpen(true);
  };

  const navigate = useNavigate()

  useEffect(() => {
    document.title = `${organizationName} | User Management`
  }, [])

  const fetchUsers = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`${API_BASE_URL}/user/users?size=100`, {
        credentials: "include",
      })
      if (res.ok) {
        const data: GetUsersResponse = await res.json()
        setUsers(data.users || [])
      } else {
        toast.error("Failed to load users")
      }
    } catch (err) {
      toast.error("Network error while loading users")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchUsers()
  }, [fetchUsers])

  const stats = useMemo(() => ({
    total: users.length,
    active: users.filter(u => !u.isBlocked).length,
    blocked: users.filter(u => u.isBlocked).length,
  }), [users])

  const filteredUsers = users.filter((u) => {
    return (
      u.employeeName?.toLowerCase().includes(search.toLowerCase()) ||
      u.username.toLowerCase().includes(search.toLowerCase())
    )
  })

  const handleToggleStatus = async (user: User) => {
    const reason = user.isBlocked ? "Restoring access" : "Administrative block";

    try {
      const res = await fetch(`${API_BASE_URL}/user/toggle-block/${user.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          blockReason: reason
        })
      });

      if (res.ok) {
        toast.success(`User ${user.isBlocked ? "unblocked" : "blocked"} successfully`);
        fetchUsers();
      } else {
        toast.error("Failed to update user status");
      }
    } catch (err) {
      toast.error("Network error");
    }
  };

  const fetchEmployees = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/employee/non-users`, {
        credentials: "include",
      })
      if (res.ok) {
        const data = await res.json()
        setEmployees(data.employees || [])
      }
    } catch (err) {
      toast.error("Failed to load employee list")
    }
  }, [])

  useEffect(() => {
    if (isAddUserOpen) fetchEmployees()
  }, [isAddUserOpen, fetchEmployees])

  const confirmDeletion = () => {
    if (targetUserId) {
      handleDeleteUser(targetUserId);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    try {
      const res = await fetch(`${API_BASE_URL}/user/delete/${userId}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });

      if (res.ok) {
        toast.success("User access removed successfully");
        fetchUsers();
      } else {
        toast.error("Failed to delete user");
      }
    } catch (err) {
      toast.error("Network error");
    }
  };

  const handleAddUser = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!targetEmployeeId) {
      toast.error("Please provide an Employee ID")
      return
    }

    try {
      const res = await fetch(`${API_BASE_URL}/user/create/${targetEmployeeId}`, {
        method: "POST",
        credentials: "include",
      })

      if (res.ok) {
        toast.success("User access created successfully")
        setTargetEmployeeId("")
        setIsAddUserOpen(false)
        fetchUsers()
      } else {
        toast.error("Failed to create user. Ensure Employee ID is valid.")
      }
    } catch (err) {
      toast.error("Network error")
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
          <p className="text-gray-600 mt-1">
            Manage system users and access permissions
          </p>
        </div>
        <div className="mt-4 sm:mt-0">
          <p className="text-sm text-gray-500">
            Last updated: {new Date().toLocaleDateString()}
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Accounts</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{stats.total}</p>
            </div>
            <div className="bg-blue-100 p-3 rounded-lg">
              <UserPlus className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Access</p>
              <p className="text-3xl font-bold text-green-600 mt-1">{stats.active}</p>
            </div>
            <div className="bg-green-100 p-3 rounded-lg">
              <UserCheck className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Blocked Access</p>
              <p className="text-3xl font-bold text-red-600 mt-1">{stats.blocked}</p>
            </div>
            <div className="bg-red-100 p-3 rounded-lg">
              <UserX className="h-6 w-6 text-red-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            placeholder="Search by name or username..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-green-800/20 focus:border-green-800 transition"
          />
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={fetchUsers}
            className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>

          <button
            type="button"
            onClick={() => setIsAddUserOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 text-sm text-white bg-green-800 rounded-lg hover:bg-green-900 transition-colors shadow-sm"
          >
            <UserPlus size={14} />
            Add User
          </button>
        </div>
      </div>

      {isAddUserOpen && (
        <div className="rounded-2xl border border-green-200 bg-green-50/70 p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Initialize User Access</h2>
              <p className="text-sm text-gray-600">
                Search and select an employee to create their system login.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setTargetEmployeeId("")
                setEmployeeSearch("")
                setIsAddUserOpen(false)
              }}
              className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>

          <form onSubmit={handleAddUser} className="relative flex flex-col md:flex-row gap-4 items-end">
            <div className="flex-1 space-y-2 text-sm text-gray-700 w-full relative">
              <label className="font-medium">Employee Name</label>
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Type to search employees..."
                  value={employeeSearch}
                  onFocus={() => setShowDropdown(true)}
                  onChange={(e) => {
                    setEmployeeSearch(e.target.value)
                    setShowDropdown(true)
                    if (targetEmployeeId) setTargetEmployeeId("")
                  }}
                  className="w-full rounded-lg border border-gray-200 bg-white pl-9 pr-3 py-2 text-sm focus:border-green-800 focus:outline-none focus:ring-2 focus:ring-green-800/20"
                />
              </div>

              {/* Searchable Dropdown */}
              {showDropdown && employeeSearch.length > 0 && !targetEmployeeId && (
                <div className="absolute z-10 mt-1 w-full max-h-48 overflow-y-auto rounded-lg border border-gray-200 bg-white shadow-lg">
                  {employees
                    .filter(emp => emp.name.toLowerCase().includes(employeeSearch.toLowerCase()))
                    .map(emp => (
                      <button
                        key={emp.id}
                        type="button"
                        onClick={() => {
                          setTargetEmployeeId(emp.id)
                          setEmployeeSearch(emp.name)
                          setShowDropdown(false)
                        }}
                        className="w-full px-4 py-2.5 text-left text-sm hover:bg-green-50 transition-colors border-b last:border-0 border-gray-50"
                      >
                        <div className="font-medium text-gray-800">{emp.name}</div>
                        <div className="text-[10px] text-gray-400 font-mono">{emp.id}</div>
                      </button>
                    ))}
                  {employees.filter(emp => emp.name.toLowerCase().includes(employeeSearch.toLowerCase())).length === 0 && (
                    <div className="p-4 text-center text-xs text-gray-400">No matching employees found</div>
                  )}
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={!targetEmployeeId}
              className={`rounded-lg px-5 py-2 text-sm font-medium text-white transition h-10 w-full md:w-auto ${targetEmployeeId ? "bg-green-800 hover:bg-green-900" : "bg-gray-300 cursor-not-allowed"
                }`}
            >
              Create Account
            </button>
          </form>

          {targetEmployeeId && (
            <div className="mt-2 flex items-center gap-2 text-[10px] text-green-700 font-semibold bg-green-100/50 w-fit px-2 py-1 rounded">
              <UserCheck size={12} />
              Ready to link: {targetEmployeeId}
            </div>
          )}
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden overflow-x-auto">
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-800" />
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="text-center py-20 text-gray-400 text-sm">
            No users found matching your criteria
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/60">
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-widest">
                  Employee / Username
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-widest">
                  Status
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-widest">
                  Created Date
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-widest">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredUsers.map((user) => (
                <tr
                  key={user.id}
                  className="hover:bg-gray-50/50 transition-colors"
                >
                  <td className="px-5 py-3.5">
                    <div>
                      <p className="font-medium text-gray-800">{user.employeeName}</p>
                      <p className="text-xs text-gray-500">@{user.username}</p>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${!user.isBlocked
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-red-50 text-red-600"
                        }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${!user.isBlocked ? "bg-emerald-500" : "bg-red-400"
                          }`}
                      />
                      {!user.isBlocked ? "Active" : "Blocked"}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-gray-600 text-xs">
                    {new Date(user.createdDate).toLocaleString('en-US', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => navigate(`/admin/users/${user.id}`)}
                        className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                        title="View Details"
                      >
                        <Info size={16} />
                      </button>
                      <button
                        onClick={() => handleToggleStatus(user)}
                        className={`p-1 transition-colors ${!user.isBlocked
                          ? "text-gray-400 hover:text-red-600"
                          : "text-gray-400 hover:text-green-600"
                          }`}
                        title={!user.isBlocked ? "Block User" : "Unblock User"}
                      >
                        {!user.isBlocked ? <UserX size={16} /> : <UserCheck size={16} />}
                      </button>
                      <button
                        onClick={() => openDeleteModal(user.id)}
                        className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                        title="Delete User"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <>
        <ConfirmationModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onConfirm={confirmDeletion}
          title="Revoke Access?"
          message="This action will mark the user as deleted. They will no longer be able to log into the PMS."
        />
      </>

    </div>
  )
}

export default UserManagement
