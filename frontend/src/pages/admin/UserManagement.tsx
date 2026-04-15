import React, { useEffect, useState, useCallback } from "react"
import { useNavigate } from "react-router-dom"
import { organizationName } from "../../config/Constants"
import { API_BASE_URL } from "../../config/api"
import { Search, UserPlus, RefreshCw, Edit, Trash2, UserCheck, UserX } from "lucide-react"
import { toast } from "sonner"

interface User {
  id: string
  firstName: string
  lastName: string
  username: string
  email: string
  roles: string[]
  active: boolean
  lastLogin?: string
  createdAt: string
}

interface UserStats {
  totalUsers: number
  activeUsers: number
  inactiveUsers: number
  adminUsers: number
}

const UserManagement: React.FC = () => {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [roleFilter, setRoleFilter] = useState("")
  const [statusFilter, setStatusFilter] = useState("")
  const [isAddUserOpen, setIsAddUserOpen] = useState(false)
  const [newUser, setNewUser] = useState({
    firstName: "",
    lastName: "",
    username: "",
    email: "",
    role: "USER",
    active: true,
  })
  const [stats, setStats] = useState<UserStats>({
    totalUsers: 0,
    activeUsers: 0,
    inactiveUsers: 0,
    adminUsers: 0,
  })
  const navigate = useNavigate()

  useEffect(() => {
    document.title = `${organizationName} | User Management`
  }, [])

  const fetchUsers = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`${API_BASE_URL}/admin/users`, {
        credentials: "include",
      })
      if (res.ok) {
        const data = await res.json()
        setUsers(data)
        // Calculate stats
        const totalUsers = data.length
        const activeUsers = data.filter((u: User) => u.active).length
        const inactiveUsers = totalUsers - activeUsers
        const adminUsers = data.filter((u: User) => u.roles.includes("ADMIN")).length
        setStats({ totalUsers, activeUsers, inactiveUsers, adminUsers })
      } else {
        // Backend not available, load demo users silently
        loadDemoUsers()
      }
    } catch {
      // Backend not available, load demo users silently
      loadDemoUsers()
    } finally {
      setLoading(false)
    }
  }, [])

  const loadDemoUsers = () => {
    const demoUsers: User[] = [
      {
        id: "demo-1",
        firstName: "John",
        lastName: "Doe",
        username: "johndoe",
        email: "john.doe@example.com",
        roles: ["USER"],
        active: true,
        createdAt: new Date().toISOString(),
      },
      {
        id: "demo-2",
        firstName: "Jane",
        lastName: "Smith",
        username: "janesmith",
        email: "jane.smith@example.com",
        roles: ["ADMIN"],
        active: true,
        createdAt: new Date().toISOString(),
      },
      {
        id: "demo-3",
        firstName: "Bob",
        lastName: "Johnson",
        username: "bobjohnson",
        email: "bob.johnson@example.com",
        roles: ["MANAGER"],
        active: false,
        createdAt: new Date().toISOString(),
      },
    ]
    setUsers(demoUsers)
    const totalUsers = demoUsers.length
    const activeUsers = demoUsers.filter((u) => u.active).length
    const inactiveUsers = totalUsers - activeUsers
    const adminUsers = demoUsers.filter((u) => u.roles.includes("ADMIN")).length
    setStats({ totalUsers, activeUsers, inactiveUsers, adminUsers })
  }

  const updateStatsFromUsers = (userList: User[]) => {
    const totalUsers = userList.length
    const activeUsers = userList.filter((u) => u.active).length
    const inactiveUsers = totalUsers - activeUsers
    const adminUsers = userList.filter((u) => u.roles.includes("ADMIN")).length
    setStats({ totalUsers, activeUsers, inactiveUsers, adminUsers })
  }

  useEffect(() => {
    fetchUsers()
  }, [fetchUsers])

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      `${u.firstName} ${u.lastName}`
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      u.username.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())

    const matchesRole = roleFilter === "" || u.roles.includes(roleFilter)
    const matchesStatus =
      statusFilter === "" ||
      (statusFilter === "active" && u.active) ||
      (statusFilter === "inactive" && !u.active)

    return matchesSearch && matchesRole && matchesStatus
  })

  const handleToggleStatus = async (userId: string, currentStatus: boolean) => {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/users/${userId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ active: !currentStatus }),
      })
      if (res.ok) {
        toast.success(`User ${!currentStatus ? "activated" : "deactivated"} successfully`)
        fetchUsers()
      } else {
        toast.error("Failed to update user status")
      }
    } catch {
      toast.error("Network error")
    }
  }

  const handleDeleteUser = async (userId: string) => {
    if (!confirm("Are you sure you want to delete this user?")) return
    try {
      const res = await fetch(`${API_BASE_URL}/admin/users/${userId}`, {
        method: "DELETE",
        credentials: "include",
      })
      if (res.ok) {
        toast.success("User deleted successfully")
        fetchUsers()
      } else {
        toast.error("Failed to delete user")
      }
    } catch {
      toast.error("Network error")
    }
  }

  const resetAddUserForm = () => {
    setNewUser({
      firstName: "",
      lastName: "",
      username: "",
      email: "",
      role: "USER",
      active: true,
    })
  }

  const handleAddUser = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const { firstName, lastName, username, email, role, active } = newUser
    if (!firstName || !lastName || !username || !email) {
      toast.error("Please fill out all fields before adding a user")
      return
    }

    const newUserPayload = {
      firstName,
      lastName,
      username,
      email,
      roles: [role],
      active,
    }

    try {
      const res = await fetch(`${API_BASE_URL}/admin/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(newUserPayload),
      })

      if (res.ok) {
        const createdUser = await res.json()
        setUsers((prevUsers) => {
          const updatedUsers = [createdUser, ...prevUsers]
          updateStatsFromUsers(updatedUsers)
          return updatedUsers
        })
        toast.success("User added successfully")
      } else {
        toast.error("Failed to add user")
        return
      }
    } catch {
      const fallbackUser: User = {
        id: `local-${Date.now()}`,
        firstName,
        lastName,
        username,
        email,
        roles: [role],
        active,
        createdAt: new Date().toISOString(),
      }
      setUsers((prevUsers) => {
        const updatedUsers = [fallbackUser, ...prevUsers]
        updateStatsFromUsers(updatedUsers)
        return updatedUsers
      })
      toast.success("User added locally; backend is unavailable")
    } finally {
      resetAddUserForm()
      setIsAddUserOpen(false)
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
          <p className="text-gray-600 mt-1">
            Manage system users, roles, and access permissions
          </p>
        </div>
        <div className="mt-4 sm:mt-0">
          <p className="text-sm text-gray-500">
            Last updated: {new Date().toLocaleDateString()}
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Users</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">
                {stats.totalUsers}
              </p>
            </div>
            <div className="bg-blue-100 p-3 rounded-lg">
              <UserPlus className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Users</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">
                {stats.activeUsers}
              </p>
            </div>
            <div className="bg-green-100 p-3 rounded-lg">
              <UserCheck className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Inactive Users</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">
                {stats.inactiveUsers}
              </p>
            </div>
            <div className="bg-red-100 p-3 rounded-lg">
              <UserX className="h-6 w-6 text-red-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Admin Users</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">
                {stats.adminUsers}
              </p>
            </div>
            <div className="bg-purple-100 p-3 rounded-lg">
              <UserPlus className="h-6 w-6 text-purple-600" />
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
            placeholder="Search by name, username or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-green-800/20 focus:border-green-800 transition"
          />
        </div>

        <div className="flex gap-2">
          <div>
            <label htmlFor="role-filter" className="sr-only">Filter by Role</label>
            <select
              id="role-filter"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-3 py-2.5 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-green-800/20 focus:border-green-800"
            >
              <option value="">All Roles</option>
              <option value="ADMIN">Admin</option>
              <option value="MANAGER">Manager</option>
              <option value="USER">User</option>
            </select>
          </div>

          <div>
            <label htmlFor="status-filter" className="sr-only">Filter by Status</label>
            <select
              id="status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2.5 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-green-800/20 focus:border-green-800"
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          <button
            type="button"
            onClick={fetchUsers}
            className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <RefreshCw size={14} />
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
              <h2 className="text-xl font-semibold text-gray-900">New User</h2>
              <p className="text-sm text-gray-600">
                Enter new user details and submit to add them to the list.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                resetAddUserForm()
                setIsAddUserOpen(false)
              }}
              className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>

          <form onSubmit={handleAddUser} className="grid gap-4 md:grid-cols-2">
            <label className="space-y-2 text-sm text-gray-700">
              First Name
              <input
                type="text"
                value={newUser.firstName}
                onChange={(e) => setNewUser({ ...newUser, firstName: e.target.value })}
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:border-green-800 focus:outline-none focus:ring-2 focus:ring-green-800/20"
              />
            </label>
            <label className="space-y-2 text-sm text-gray-700">
              Last Name
              <input
                type="text"
                value={newUser.lastName}
                onChange={(e) => setNewUser({ ...newUser, lastName: e.target.value })}
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:border-green-800 focus:outline-none focus:ring-2 focus:ring-green-800/20"
              />
            </label>
            <label className="space-y-2 text-sm text-gray-700">
              Username
              <input
                type="text"
                value={newUser.username}
                onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:border-green-800 focus:outline-none focus:ring-2 focus:ring-green-800/20"
              />
            </label>
            <label className="space-y-2 text-sm text-gray-700">
              Email
              <input
                type="email"
                value={newUser.email}
                onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:border-green-800 focus:outline-none focus:ring-2 focus:ring-green-800/20"
              />
            </label>
            <label className="space-y-2 text-sm text-gray-700">
              Role
              <select
                value={newUser.role}
                onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:border-green-800 focus:outline-none focus:ring-2 focus:ring-green-800/20"
              >
                <option value="USER">User</option>
                <option value="MANAGER">Manager</option>
                <option value="ADMIN">Admin</option>
              </select>
            </label>
            <div className="flex items-center gap-3">
              <input
                id="active-status"
                type="checkbox"
                checked={newUser.active}
                onChange={(e) => setNewUser({ ...newUser, active: e.target.checked })}
                className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
              />
              <label htmlFor="active-status" className="text-sm font-medium text-gray-700">
                Active user
              </label>
            </div>
            <div className="md:col-span-2 flex flex-wrap items-center gap-3">
              <button
                type="submit"
                className="inline-flex items-center justify-center rounded-lg bg-green-800 px-5 py-2.5 text-sm font-medium text-white hover:bg-green-900 transition"
              >
                Save User
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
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
                  User
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-widest">
                  Roles
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-widest">
                  Status
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-widest">
                  Last Login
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
                      <p className="font-medium text-gray-800">
                        {user.firstName} {user.lastName}
                      </p>
                      <p className="text-xs text-gray-500">{user.username}</p>
                      <p className="text-xs text-gray-400">{user.email}</p>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex flex-wrap gap-1">
                      {user.roles.map((role) => (
                        <span
                          key={role}
                          className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                            role === "ADMIN"
                              ? "bg-purple-50 text-purple-800"
                              : role === "MANAGER"
                              ? "bg-blue-50 text-blue-800"
                              : "bg-green-50 text-green-800"
                          }`}
                        >
                          {role}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${
                        user.active
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-red-50 text-red-600"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          user.active ? "bg-emerald-500" : "bg-red-400"
                        }`}
                      />
                      {user.active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-gray-600 text-xs">
                    {user.lastLogin
                      ? new Date(user.lastLogin).toLocaleDateString()
                      : "Never"}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => navigate(`/admin/users/${user.id}`)}
                        className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                        title="View Details"
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        onClick={() => handleToggleStatus(user.id, user.active)}
                        className={`p-1 transition-colors ${
                          user.active
                            ? "text-gray-400 hover:text-red-600"
                            : "text-gray-400 hover:text-green-600"
                        }`}
                        title={user.active ? "Deactivate User" : "Activate User"}
                      >
                        {user.active ? <UserX size={16} /> : <UserCheck size={16} />}
                      </button>
                      <button
                        onClick={() => handleDeleteUser(user.id)}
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
    </div>
  )
}

export default UserManagement
