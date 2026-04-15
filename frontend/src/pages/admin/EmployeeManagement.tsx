import React, { useEffect, useState, useCallback } from "react"
import { useNavigate } from "react-router-dom"
import { organizationName } from "../../config/Constants"
import { API_BASE_URL } from "../../config/api"
import { Search, UserPlus, RefreshCw, Edit, Trash2, UserCheck, UserX, Users } from "lucide-react"
import { toast } from "sonner"

interface Employee {
  id: string
  firstName: string
  lastName: string
  username: string
  email: string
  department?: string
  position?: string
  active: boolean
  hireDate?: string
  createdAt: string
}

interface EmployeeStats {
  totalEmployees: number
  activeEmployees: number
  inactiveEmployees: number
  departments: number
}

const EmployeeManagement: React.FC = () => {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [departmentFilter, setDepartmentFilter] = useState("")
  const [statusFilter, setStatusFilter] = useState("")
  const [isAddEmployeeOpen, setIsAddEmployeeOpen] = useState(false)
  const [newEmployee, setNewEmployee] = useState({
    firstName: "",
    lastName: "",
    username: "",
    email: "",
    department: "",
    position: "",
    active: true,
  })
  const [stats, setStats] = useState<EmployeeStats>({
    totalEmployees: 0,
    activeEmployees: 0,
    inactiveEmployees: 0,
    departments: 0,
  })
  const navigate = useNavigate()

  useEffect(() => {
    document.title = `${organizationName} | Employee Management`
  }, [])

  const fetchEmployees = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`${API_BASE_URL}/admin/employees`, {
        credentials: "include",
      })
      if (res.ok) {
        const data = await res.json()
        setEmployees(data)
        // Calculate stats
        const totalEmployees = data.length
        const activeEmployees = data.filter((emp: Employee) => emp.active).length
        const inactiveEmployees = totalEmployees - activeEmployees
        const departments = new Set(data.map((emp: Employee) => emp.department).filter(Boolean)).size
        setStats({ totalEmployees, activeEmployees, inactiveEmployees, departments })
      } else {
        // Backend not available, load demo employees silently
        loadDemoEmployees()
      }
    } catch {
      // Backend not available, load demo employees silently
      loadDemoEmployees()
    } finally {
      setLoading(false)
    }
  }, [])

  const loadDemoEmployees = () => {
    const demoEmployees: Employee[] = [
      {
        id: "emp-1",
        firstName: "Alice",
        lastName: "Johnson",
        username: "alicej",
        email: "alice.johnson@ecdd.org",
        department: "Program Management",
        position: "Project Manager",
        active: true,
        hireDate: "2023-01-15",
        createdAt: new Date().toISOString(),
      },
      {
        id: "emp-2",
        firstName: "Bob",
        lastName: "Williams",
        username: "bobw",
        email: "bob.williams@ecdd.org",
        department: "Finance",
        position: "Financial Analyst",
        active: true,
        hireDate: "2023-03-20",
        createdAt: new Date().toISOString(),
      },
      {
        id: "emp-3",
        firstName: "Carol",
        lastName: "Davis",
        username: "carold",
        email: "carol.davis@ecdd.org",
        department: "Human Resources",
        position: "HR Specialist",
        active: false,
        hireDate: "2022-11-10",
        createdAt: new Date().toISOString(),
      },
      {
        id: "emp-4",
        firstName: "David",
        lastName: "Brown",
        username: "davidb",
        email: "david.brown@ecdd.org",
        department: "Program Management",
        position: "Field Coordinator",
        active: true,
        hireDate: "2023-06-01",
        createdAt: new Date().toISOString(),
      },
    ]
    setEmployees(demoEmployees)
    const totalEmployees = demoEmployees.length
    const activeEmployees = demoEmployees.filter((emp) => emp.active).length
    const inactiveEmployees = totalEmployees - activeEmployees
    const departments = new Set(demoEmployees.map((emp) => emp.department).filter(Boolean)).size
    setStats({ totalEmployees, activeEmployees, inactiveEmployees, departments })
  }

  useEffect(() => {
    fetchEmployees()
  }, [fetchEmployees])

  const filteredEmployees = employees.filter((employee) => {
    const matchesSearch =
      employee.firstName.toLowerCase().includes(search.toLowerCase()) ||
      employee.lastName.toLowerCase().includes(search.toLowerCase()) ||
      employee.email.toLowerCase().includes(search.toLowerCase()) ||
      employee.username.toLowerCase().includes(search.toLowerCase())

    const matchesDepartment = departmentFilter === "" || employee.department === departmentFilter
    const matchesStatus = statusFilter === "" || (statusFilter === "active" ? employee.active : !employee.active)

    return matchesSearch && matchesDepartment && matchesStatus
  })

  const handleAddEmployee = async () => {
    const { firstName, lastName, username, email, department, position, active } = newEmployee

    if (!firstName || !lastName || !username || !email) {
      toast.error("Please fill in all required fields")
      return
    }

    try {
      const response = await fetch(`${API_BASE_URL}/admin/employees`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          firstName,
          lastName,
          username,
          email,
          department,
          position,
          active,
        }),
      })

      if (response.ok) {
        toast.success("Employee added successfully")
        setIsAddEmployeeOpen(false)
        setNewEmployee({
          firstName: "",
          lastName: "",
          username: "",
          email: "",
          department: "",
          position: "",
          active: true,
        })
        fetchEmployees()
      } else {
        toast.error("Failed to add employee")
        return
      }
    } catch {
      // Backend not available, add locally
      const fallbackEmployee: Employee = {
        id: `local-emp-${Date.now()}`,
        firstName,
        lastName,
        username,
        email,
        department,
        position,
        active,
        hireDate: new Date().toISOString().split('T')[0],
        createdAt: new Date().toISOString(),
      }
      setEmployees(prev => [...prev, fallbackEmployee])
      toast.success("Employee added successfully (local)")
      setIsAddEmployeeOpen(false)
      setNewEmployee({
        firstName: "",
        lastName: "",
        username: "",
        email: "",
        department: "",
        position: "",
        active: true,
      })
    }
  }

  const handleToggleStatus = async (employeeId: string, currentStatus: boolean) => {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/employees/${employeeId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ active: !currentStatus }),
      })

      if (response.ok) {
        toast.success(`Employee ${!currentStatus ? "activated" : "deactivated"} successfully`)
        fetchEmployees()
      } else {
        toast.error("Failed to update employee status")
      }
    } catch {
      // Backend not available, update locally
      setEmployees(prev =>
        prev.map(emp =>
          emp.id === employeeId ? { ...emp, active: !currentStatus } : emp
        )
      )
      toast.success(`Employee ${!currentStatus ? "activated" : "deactivated"} successfully (local)`)
    }
  }

  const handleDeleteEmployee = async (employeeId: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/employees/${employeeId}`, {
        method: "DELETE",
        credentials: "include",
      })

      if (response.ok) {
        toast.success("Employee deleted successfully")
        fetchEmployees()
      } else {
        toast.error("Failed to delete employee")
      }
    } catch {
      // Backend not available, delete locally
      setEmployees(prev => prev.filter(emp => emp.id !== employeeId))
      toast.success("Employee deleted successfully (local)")
    }
  }

  const departments = [...new Set(employees.map(emp => emp.department).filter(Boolean))]

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Employee Management</h1>
          <p className="text-gray-600 mt-1">
            Manage organization employees and their information
          </p>
        </div>
        <div className="mt-4 sm:mt-0">
          <button
            onClick={() => setIsAddEmployeeOpen(true)}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <UserPlus className="h-4 w-4 mr-2" />
            Add Employee
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Employees</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">
                {stats.totalEmployees}
              </p>
            </div>
            <Users className="h-8 w-8 text-blue-600" />
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Employees</p>
              <p className="text-3xl font-bold text-green-600 mt-1">
                {stats.activeEmployees}
              </p>
            </div>
            <UserCheck className="h-8 w-8 text-green-600" />
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Inactive Employees</p>
              <p className="text-3xl font-bold text-red-600 mt-1">
                {stats.inactiveEmployees}
              </p>
            </div>
            <UserX className="h-8 w-8 text-red-600" />
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Departments</p>
              <p className="text-3xl font-bold text-purple-600 mt-1">
                {stats.departments}
              </p>
            </div>
            <RefreshCw className="h-8 w-8 text-purple-600" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search employees..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
          <div className="flex gap-4">
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">All Departments</option>
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
            <button
              onClick={fetchEmployees}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Employee Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Employee
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Department
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Position
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Hire Date
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-4 text-center">
                    <div className="flex items-center justify-center">
                      <RefreshCw className="h-5 w-5 animate-spin text-gray-400 mr-2" />
                      Loading employees...
                    </div>
                  </td>
                </tr>
              ) : filteredEmployees.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-4 text-center text-gray-500">
                    No employees found
                  </td>
                </tr>
              ) : (
                filteredEmployees.map((employee) => (
                  <tr key={employee.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                            <span className="text-sm font-medium text-gray-700">
                              {employee.firstName[0]}{employee.lastName[0]}
                            </span>
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {employee.firstName} {employee.lastName}
                          </div>
                          <div className="text-sm text-gray-500">{employee.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {employee.department || "Not assigned"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {employee.position || "Not assigned"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          employee.active
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {employee.active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {employee.hireDate ? new Date(employee.hireDate).toLocaleDateString() : "N/A"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => handleToggleStatus(employee.id, employee.active)}
                          className={`p-1 rounded-md ${
                            employee.active
                              ? "text-red-600 hover:bg-red-50"
                              : "text-green-600 hover:bg-green-50"
                          }`}
                          title={employee.active ? "Deactivate" : "Activate"}
                        >
                          {employee.active ? <UserX className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />}
                        </button>
                        <button
                          onClick={() => navigate(`/admin/employees/${employee.id}`)}
                          className="p-1 text-blue-600 hover:bg-blue-50 rounded-md"
                          title="View Details"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm("Are you sure you want to delete this employee?")) {
                              handleDeleteEmployee(employee.id)
                            }
                          }}
                          className="p-1 text-red-600 hover:bg-red-50 rounded-md"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Employee Modal */}
      {isAddEmployeeOpen && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Add New Employee</h3>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">First Name *</label>
                    <input
                      type="text"
                      value={newEmployee.firstName}
                      onChange={(e) => setNewEmployee({ ...newEmployee, firstName: e.target.value })}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Last Name *</label>
                    <input
                      type="text"
                      value={newEmployee.lastName}
                      onChange={(e) => setNewEmployee({ ...newEmployee, lastName: e.target.value })}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Username *</label>
                  <input
                    type="text"
                    value={newEmployee.username}
                    onChange={(e) => setNewEmployee({ ...newEmployee, username: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Email *</label>
                  <input
                    type="email"
                    value={newEmployee.email}
                    onChange={(e) => setNewEmployee({ ...newEmployee, email: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Department</label>
                    <input
                      type="text"
                      value={newEmployee.department}
                      onChange={(e) => setNewEmployee({ ...newEmployee, department: e.target.value })}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Position</label>
                    <input
                      type="text"
                      value={newEmployee.position}
                      onChange={(e) => setNewEmployee({ ...newEmployee, position: e.target.value })}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>
                <div className="flex items-center">
                  <input
                    id="active"
                    type="checkbox"
                    checked={newEmployee.active}
                    onChange={(e) => setNewEmployee({ ...newEmployee, active: e.target.checked })}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label htmlFor="active" className="ml-2 block text-sm text-gray-900">
                    Active
                  </label>
                </div>
              </div>
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => setIsAddEmployeeOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddEmployee}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Add Employee
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default EmployeeManagement