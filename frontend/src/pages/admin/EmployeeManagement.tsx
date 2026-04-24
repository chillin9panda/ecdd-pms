import React, { useEffect, useState, useCallback } from "react"
import { useNavigate } from "react-router-dom"
import { organizationName } from "../../config/Constants"
import { API_BASE_URL } from "../../config/api"
import {
  Search, UserPlus, RefreshCw, Trash2,
  UserCheck, UserX, Info, Users, ChevronLeft, ChevronRight
} from "lucide-react"
import { toast } from "sonner"

interface Employee {
  id: string
  name: string
  email: string
  phoneNumber: string
  createdDate: string
}

interface GetEmployeesResponse {
  employees: Employee[]
  totalElements: number
  totalPages: number
}

const EmployeeManagement: React.FC = () => {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [currentPage, setCurrentPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [counts, setCounts] = useState({
    total: 0,
    active: 0,
    inactive: 0
  })
  const pageSize = 10

  const navigate = useNavigate()

  useEffect(() => {
    document.title = `${organizationName} | Employee Management`
  }, [])

  const fetchStats = useCallback(async () => {
    try {
      const [totalRes, activeRes, inactiveRes] = await Promise.all([
        fetch(`${API_BASE_URL}/employee/total-count`, { credentials: "include" }),
        fetch(`${API_BASE_URL}/employee/count/true`, { credentials: "include" }),
        fetch(`${API_BASE_URL}/employee/count/false`, { credentials: "include" })
      ])

      if (totalRes.ok && activeRes.ok && inactiveRes.ok) {
        const total = await totalRes.json()
        const active = await activeRes.json()
        const inactive = await inactiveRes.json()

        setCounts({ total, active, inactive })
      }
    } catch (error) {
      console.error("Failed to fetch stats", error)
    }
  }, [])

  const fetchEmployees = useCallback(async (page: number = 0) => {
    setLoading(true)
    try {
      const res = await fetch(`${API_BASE_URL}/employee/employees?page=${page}&size=${pageSize}`, {
        credentials: "include",
      })
      if (res.ok) {
        const data: GetEmployeesResponse = await res.json()
        setEmployees(data.employees || [])
        setTotalPages(data.totalPages)
        setCurrentPage(page)
      } else {
        toast.error("Failed to load employees")
      }
    } catch {
      toast.error("Network error while loading employees")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchEmployees(0)
    fetchStats()
  }, [fetchEmployees, fetchStats])

  const filteredEmployees = employees.filter((e) => {
    return (
      e.name?.toLowerCase().includes(search.toLowerCase()) ||
      e.email.toLowerCase().includes(search.toLowerCase()) ||
      e.phoneNumber?.toLowerCase().includes(search.toLowerCase())
    )
  })

  const handleDeleteEmployee = async (id: string) => {
    if (!confirm("Are you sure you want to remove this employee record?")) return
    try {
      const res = await fetch(`${API_BASE_URL}/employee/delete/${id}`, {
        method: "DELETE",
        credentials: "include",
      })
      if (res.ok) {
        toast.success("Employee record removed")
        fetchEmployees(currentPage)
      } else {
        toast.error("Failed to delete employee")
      }
    } catch {
      toast.error("Network error")
    }
  }

  const handlePageChange = (newPage: number) => {
    if (newPage >= 0 && newPage < totalPages) {
      fetchEmployees(newPage)
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Employee Management</h1>
          <p className="text-gray-600 mt-1">
            Maintain employee records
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
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Workforce</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{counts.total}</p>
            </div>
            <div className="bg-blue-100 p-3 rounded-lg">
              <Users className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Status</p>
              <p className="text-3xl font-bold text-green-600 mt-1">{counts.active}</p>
            </div>
            <div className="bg-green-100 p-3 rounded-lg">
              <UserCheck className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Offboarded/Inactive</p>
              <p className="text-3xl font-bold text-red-600 mt-1">{counts.inactive}</p>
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
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search current page by name, email or department..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-800/20 focus:border-green-800 outline-none transition"
          />
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => fetchEmployees(currentPage)}
            className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>

          <button
            onClick={() => navigate("/admin/employees/create")}
            className="flex items-center gap-2 px-4 py-2.5 text-sm text-white bg-green-800 rounded-lg hover:bg-green-900 transition-colors shadow-sm"
          >
            <UserPlus size={14} />
            Add Employee
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-800" />
          </div>
        ) : filteredEmployees.length === 0 ? (
          <div className="text-center py-20 text-gray-400 text-sm">
            No employees found matching your criteria
          </div>
        ) : (
          <>
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/60">
                  <th
                    className="px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-widest">
                    Employee Information
                  </th>
                  <th
                    className="px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-widest">
                    Phone
                  </th>
                  <th
                    className="px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-widest">
                    Created Date
                  </th>
                  <th
                    className=
                    "px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-widest text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredEmployees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-5 py-3.5">
                      <div>
                        <p className="font-medium text-gray-800">{emp.name}</p>
                        <p className="text-xs text-gray-500">{emp.email}</p>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-gray-600">{emp.phoneNumber}</td>
                    <td className="px-5 py-3.5 text-gray-600 text-xs">
                      {new Date(emp.createdDate).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => navigate(`/admin/employees/${emp.id}`)}
                          className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                          title="View Profile"
                        >
                          <Info size={16} />
                        </button>
                        <button
                          onClick={() => handleDeleteEmployee(emp.id)}
                          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                          title="Delete Record"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Pagination Controls */}
            <div className="px-5 py-4 border-t border-gray-100 flex items-center justify-between bg-gray-50/30">
              <p className="text-xs text-gray-500 font-medium">
                Page <span className="text-gray-900">{currentPage + 1}</span> of <span className="text-gray-900">{totalPages}</span>
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 0 || loading}
                  className="p-2 border border-gray-200 rounded-lg hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft size={16} className="text-gray-600" />
                </button>
                <div className="flex items-center gap-1">
                  <span className="text-xs font-bold text-gray-700 px-2 sm:hidden">
                    {currentPage + 1}
                  </span>
                </div>
                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage + 1 >= totalPages || loading}
                  className="p-2 border border-gray-200 rounded-lg hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight size={16} className="text-gray-600" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default EmployeeManagement
