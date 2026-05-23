import React, { useEffect, useState, useCallback } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { organizationName } from "../../config/Constants"
import { API_BASE_URL } from "../../config/api"
import { ArrowLeft, Edit2, Trash2, User, Mail, Phone, Calendar, MapPin, Shield } from "lucide-react"
import { toast } from "sonner"

interface DisabilityType {
  id: string
  name: string
}

interface EmployeeDetail {
  id: string
  title: string
  firstName: string
  middleName: string
  lastName: string
  gender: string
  phoneNumber: string
  dateOfBirth: string
  email: string
  address: string
  isDisabled: boolean
  disabilityTypes: DisabilityType[]
  isUser: boolean
  createdDate: string
}

interface EditFormData {
  title: string
  firstName: string
  middleName: string
  lastName: string
  gender: string
  phoneNumber: string
  email: string
  address: string
}

const EmployeeDetails: React.FC = () => {
  const { employeeId } = useParams<{ employeeId: string }>()
  const navigate = useNavigate()
  const [employee, setEmployee] = useState<EmployeeDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [editData, setEditData] = useState<EditFormData>({
    title: "",
    firstName: "",
    middleName: "",
    lastName: "",
    gender: "Male",
    phoneNumber: "",
    email: "",
    address: "",
  })

  useEffect(() => {
    document.title = `${organizationName} | Employee Details`
  }, [])

  const fetchEmployee = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`${API_BASE_URL}/employee/${employeeId}`, {
        credentials: "include",
      })
      if (res.ok) {
        const data = await res.json()
        setEmployee(data)
        setEditData({
          title: data.title,
          firstName: data.firstName,
          middleName: data.middleName,
          lastName: data.lastName,
          gender: data.gender,
          phoneNumber: data.phoneNumber,
          email: data.email,
          address: data.address,
        })
      } else {
        toast.error("Failed to load employee details")
      }
    } catch {
      toast.error("Network error while loading employee details")
    } finally {
      setLoading(false)
    }
  }, [employeeId])

  useEffect(() => {
    if (employeeId) {
      fetchEmployee()
    }
  }, [employeeId, fetchEmployee])

  const handleSaveChanges = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!employee) return

    if (!editData.firstName || !editData.middleName || !editData.lastName || !editData.phoneNumber) {
      toast.error("Please fill in all required fields")
      return
    }

    setIsSaving(true)
    try {
      const res = await fetch(`${API_BASE_URL}/employee/${employeeId}`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editData),
      })

      if (res.ok) {
        toast.success("Employee details updated successfully")
        setIsEditing(false)
        fetchEmployee()
      } else {
        toast.error("Failed to update employee details")
      }
    } catch {
      toast.error("Network error while updating employee")
    } finally {
      setIsSaving(false)
    }
  }

  const handleDeleteEmployee = async () => {
    if (!confirm("Are you sure you want to delete this employee record? This action cannot be undone.")) {
      return
    }

    try {
      const res = await fetch(`${API_BASE_URL}/employee/${employeeId}`, {
        method: "DELETE",
        credentials: "include",
      })

      if (res.ok) {
        toast.success("Employee record deleted successfully")
        navigate("/admin/employees")
      } else {
        toast.error("Failed to delete employee record")
      }
    } catch {
      toast.error("Network error while deleting employee")
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-800" />
      </div>
    )
  }

  if (!employee) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-600">Employee not found</p>
        <button
          onClick={() => navigate("/admin/employees")}
          className="mt-4 px-4 py-2 bg-green-800 text-white rounded-lg hover:bg-green-900"
        >
          Back to Employees
        </button>
      </div>
    )
  }

  const fullName = `${employee.firstName} ${employee.middleName} ${employee.lastName}`

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate("/admin/employees")}
            className="p-2 hover:bg-gray-100 rounded-lg transition"
            aria-label="Go back"
          >
            <ArrowLeft size={20} className="text-gray-600" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{fullName}</h1>
            <p className="text-gray-600 mt-1">Employee ID: {employee.id}</p>
          </div>
        </div>
        <div className="flex gap-2">
          {!isEditing && (
            <>
              <button
                onClick={() => setIsEditing(true)}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
              >
                <Edit2 size={16} /> Edit
              </button>
              <button
                onClick={handleDeleteEmployee}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition"
              >
                <Trash2 size={16} /> Delete
              </button>
            </>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side - Profile Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Personal Information */}
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900 mb-6 flex items-center gap-2">
              <User size={20} className="text-green-800" />
              Personal Information
            </h2>

            {isEditing ? (
              <form onSubmit={handleSaveChanges} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="employee-title">Title</label>
                    <input
                      id="employee-title"
                      type="text"
                      value={editData.title}
                      onChange={(e) => setEditData({ ...editData, title: e.target.value })}
                      title="Employee title"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-800/20"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="employee-gender">Gender</label>
                    <select
                      id="employee-gender"
                      value={editData.gender}
                      onChange={(e) => setEditData({ ...editData, gender: e.target.value })}
                      title="Select gender"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-800/20"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="employee-first-name">First Name *</label>
                    <input
                      id="employee-first-name"
                      type="text"
                      value={editData.firstName}
                      onChange={(e) => setEditData({ ...editData, firstName: e.target.value })}
                      title="First name"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-800/20"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="employee-middle-name">Middle Name *</label>
                    <input
                      id="employee-middle-name"
                      type="text"
                      value={editData.middleName}
                      onChange={(e) => setEditData({ ...editData, middleName: e.target.value })}
                      title="Middle name"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-800/20"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="employee-last-name">Last Name *</label>
                    <input
                      id="employee-last-name"
                      type="text"
                      value={editData.lastName}
                      onChange={(e) => setEditData({ ...editData, lastName: e.target.value })}
                      title="Last name"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-800/20"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="employee-phone-number">Phone Number *</label>
                    <input
                      id="employee-phone-number"
                      type="tel"
                      value={editData.phoneNumber}
                      onChange={(e) => setEditData({ ...editData, phoneNumber: e.target.value })}
                      title="Phone number"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-800/20"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="employee-email">Email</label>
                    <input
                      id="employee-email"
                      type="email"
                      value={editData.email}
                      onChange={(e) => setEditData({ ...editData, email: e.target.value })}
                      title="Email address"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-800/20"
                    />
                  </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="employee-address">Address</label>
                  <input
                    id="employee-address"
                    type="text"
                    value={editData.address}
                    onChange={(e) => setEditData({ ...editData, address: e.target.value })}
                    title="Street address"
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-800/20"
                  />
                </div>

                <div className="flex gap-3 pt-4 border-t border-gray-100">
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="flex-1 px-4 py-2 bg-green-800 text-white rounded-lg hover:bg-green-900 disabled:opacity-60 font-medium"
                  >
                    {isSaving ? "Saving..." : "Save Changes"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-medium"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <Mail size={16} className="text-gray-400" />
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-widest">Email</p>
                      <p className="font-medium text-gray-900">{employee.email || "N/A"}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <Phone size={16} className="text-gray-400" />
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-widest">Phone</p>
                      <p className="font-medium text-gray-900">{employee.phoneNumber}</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <Calendar size={16} className="text-gray-400" />
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-widest">Date of Birth</p>
                      <p className="font-medium text-gray-900">{new Date(employee.dateOfBirth).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <MapPin size={16} className="text-gray-400" />
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-widest">Address</p>
                      <p className="font-medium text-gray-900">{employee.address || "N/A"}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Side - Summary */}
        <div className="space-y-6">
          {/* Status Card */}
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Shield size={16} className="text-green-800" />
              Status
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">User Access</span>
                <span className={`text-xs font-semibold px-3 py-1 rounded-full ${employee.isUser
                  ? "bg-green-100 text-green-800"
                  : "bg-gray-100 text-gray-600"
                  }`}>
                  {employee.isUser ? "Active" : "Inactive"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Disability Status</span>
                <span className={`text-xs font-semibold px-3 py-1 rounded-full ${employee.isDisabled
                  ? "bg-blue-100 text-blue-800"
                  : "bg-gray-100 text-gray-600"
                  }`}>
                  {employee.isDisabled ? "Registered" : "None"}
                </span>
              </div>
            </div>
          </div>

          {/* Disability Types */}
          {employee.isDisabled && employee.disabilityTypes.length > 0 && (
            <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
              <h3 className="font-semibold text-gray-900 mb-4">Disability Types</h3>
              <div className="space-y-2">
                {employee.disabilityTypes.map((type) => (
                  <div key={type.id} className="px-3 py-2 bg-blue-50 rounded-lg border border-blue-100">
                    <p className="text-sm font-medium text-blue-900">{type.name}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Dates Card */}
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
            <h3 className="font-semibold text-gray-900 mb-4">Timeline</h3>
            <div className="space-y-3">
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-widest">Created Date</p>
                <p className="text-sm font-medium text-gray-900">{new Date(employee.createdDate).toLocaleDateString()}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default EmployeeDetails
