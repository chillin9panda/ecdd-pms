import React, { useEffect, useState, useCallback } from "react"
import { useParams, useNavigate, useLocation } from "react-router-dom"
import { API_BASE_URL } from "../../config/api"
import { organizationName } from "../../config/Constants"
import { toast } from "sonner"
import {
  ArrowLeft,
  User,
  Phone,
  Mail,
  MapPin,
  ShieldAlert,
  Users,
  UserCheck,
  Briefcase,
  AlertTriangle
} from "lucide-react"

// ============================================================================
interface GetDisability {
  id: string
  disabilityType: Record<string, string>
  createdDate: string
  createdBy: Array<Record<string, string>>
}

interface GetDisabilities {
  disabilities: GetDisability[]
}

interface EmployeeDetail {
  id: string
  title: string
  firstName: string
  middleName: string
  lastName: string
  gender: string
  phoneNumber: string
  email: string
  address: string
  isDisabled: boolean
  createdDate: string
  createdBy: Array<Record<string, string>>
  disabilities: GetDisabilities | null
}

const EmployeeDetailPage: React.FC = () => {
  const { employeeId } = useParams<{ employeeId: string }>()
  const navigate = useNavigate()
  const location = useLocation()

  // Extract structural workspace route context safely (e.g., admin, manager, registry)
  const rolePath = location.pathname.split('/')[1] || "dashboard"

  // Core Application Data States
  const [employee, setEmployee] = useState<EmployeeDetail | null>(null)
  const [loading, setLoading] = useState<boolean>(true)

  // ============================================================================
  // BUSINESS DATA FETCH ROUTINES
  // ============================================================================
  const fetchEmployeeDetail = useCallback(async () => {
    if (!employeeId) return
    setLoading(true)
    try {
      const response = await fetch(`${API_BASE_URL}/employee/detail/${employeeId}`, {
        method: "GET",
        credentials: "include",
      })
      if (response.ok) {
        const data: EmployeeDetail = await response.json()
        setEmployee(data)
      } else {
        toast.error("Failed to fetch employee details record profile")
      }
    } catch (err) {
      console.error("Critical connection failure reading internal personnel node:", err)
      toast.error("Network error while loading employee details")
    } finally {
      setLoading(false)
    }
  }, [employeeId])

  // ============================================================================
  // ORCHESTRATED CONTEXT LIFECYCLES
  // ============================================================================
  useEffect(() => {
    fetchEmployeeDetail()
  }, [fetchEmployeeDetail])

  useEffect(() => {
    if (employee) {
      document.title = `${organizationName} | Personnel: ${employee.firstName} ${employee.lastName}`
    }
  }, [employee])

  // Helper utility to safely iterate & extract values out of List<Map<String, String>> layers
  const getMetadataValue = (mapList: Array<Record<string, string>> | undefined, targetKey: string): string => {
    if (!mapList || mapList.length === 0) return "Not specified"
    for (const entry of mapList) {
      if (entry && entry[targetKey]) return entry[targetKey]
    }
    // Fallback block if targeted key isn't structurally present
    const firstEntry = mapList[0]
    if (firstEntry && Object.values(firstEntry).length > 0) {
      return Object.values(firstEntry)[0]
    }
    return "Not specified"
  }

  // ============================================================================
  // CONDITIONAL RENDER SCENARIOS (LOADING / ERROR FALLBACKS)
  // ============================================================================
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-green-800" />
        <p className="text-sm font-medium text-slate-500">Loading personnel record profiles...</p>
      </div>
    )
  }

  if (!employee) {
    return (
      <div className="text-center py-12 px-6 bg-white border border-slate-200 rounded-xl max-w-2xl mx-auto mt-6 shadow-sm space-y-4">
        <div className="mx-auto w-12 h-12 rounded-full bg-amber-50 flex items-center justify-center text-amber-600">
          <AlertTriangle size={24} />
        </div>
        <div>
          <h3 className="text-lg font-bold text-slate-900">Employee Profile Not Found</h3>
          <p className="text-slate-500 text-sm mt-1">
            The profile registry space might have been missing or your session lacks clean operational clearance.
          </p>
        </div>
        <button
          onClick={() => navigate(`/${rolePath}/employees`)}
          className="px-4 py-2 inline-flex items-center gap-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition"
        >
          <ArrowLeft size={16} /> Return to Directory
        </button>
      </div>
    )
  }

  const fullName = `${employee.title ? employee.title + " " : ""}${employee.firstName} ${employee.middleName} ${employee.lastName}`

  // ============================================================================
  // COMPONENT PRESENTATION VIEW LAYER
  // ============================================================================
  return (
    <div className="space-y-8 max-w-6xl mx-auto px-4 sm:px-6">

      {/* Top Header Controls Panel */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(`/${rolePath}/employees`)}
            className="p-2.5 bg-white border border-slate-200 text-slate-600 hover:text-slate-900 rounded-xl hover:shadow-sm transition"
            title="Back to Directory"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">{fullName}</h1>
            <p className="text-slate-500 text-sm mt-0.5 flex items-center gap-2 font-medium">
              <Briefcase size={14} className="text-slate-400" />
              <span>Internal Personnel File</span>
            </p>
          </div>
        </div>

        <div className="flex gap-2 self-start sm:self-auto">
          <button
            onClick={() => navigate(`/${rolePath}/employees/edit/${employee.id}`)}
            className="px-4 py-2 text-sm font-semibold text-white bg-green-800 rounded-lg hover:bg-green-900 transition shadow-sm"
          >
            Modify Profile
          </button>
        </div>
      </div>

      {/* Main Structural Detail Segment Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Left Side: Dynamic Identity & Parameter Sets */}
        <div className="lg:col-span-2 space-y-6">

          {/* Identity Block Panel */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-slate-900 pb-3 border-b border-slate-100 flex items-center gap-2">
              <User size={18} className="text-slate-400" /> Core Demographics Identity
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-6 text-sm">
              <div className="space-y-1">
                <span className="text-slate-400 block font-medium text-xs uppercase tracking-wider">Honorific Title</span>
                <span className="text-slate-900 font-semibold">{employee.title || <span className="text-slate-400 font-normal italic">None</span>}</span>
              </div>
              <div className="space-y-1">
                <span className="text-slate-400 block font-medium text-xs uppercase tracking-wider">First Name</span>
                <span className="text-slate-900 font-semibold">{employee.firstName}</span>
              </div>
              <div className="space-y-1">
                <span className="text-slate-400 block font-medium text-xs uppercase tracking-wider">Middle Name</span>
                <span className="text-slate-900 font-semibold">{employee.middleName || <span className="text-slate-400 font-normal italic">None</span>}</span>
              </div>
              <div className="space-y-1">
                <span className="text-slate-400 block font-medium text-xs uppercase tracking-wider">Last Name</span>
                <span className="text-slate-900 font-semibold">{employee.lastName}</span>
              </div>
              <div className="space-y-1">
                <span className="text-slate-400 block font-medium text-xs uppercase tracking-wider">Gender Profile Identity</span>
                <span className="text-slate-900 font-semibold">{employee.gender}</span>
              </div>
            </div>
          </div>

          {/* Contact Coordinates Panel */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-slate-900 pb-3 border-b border-slate-100 flex items-center gap-2">
              <Phone size={18} className="text-slate-400" /> Communication Vectors
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-6 text-sm">
              <div className="space-y-1">
                <span className="text-slate-400 block font-medium text-xs uppercase tracking-wider">Phone Connection</span>
                <span className="text-slate-900 font-semibold flex items-center gap-2">
                  <Phone size={14} className="text-slate-400" /> {employee.phoneNumber}
                </span>
              </div>
              <div className="space-y-1">
                <span className="text-slate-400 block font-medium text-xs uppercase tracking-wider">Email Route</span>
                <span className="text-slate-900 font-semibold flex items-center gap-2 break-all">
                  <Mail size={14} className="text-slate-400" /> {employee.email || <span className="text-slate-400 font-normal italic">No communication email linked</span>}
                </span>
              </div>
              <div className="sm:col-span-2 space-y-1">
                <span className="text-slate-400 block font-medium text-xs uppercase tracking-wider">Residential Location Address</span>
                <span className="text-slate-900 font-semibold flex items-start gap-2">
                  <MapPin size={14} className="text-slate-400 mt-0.5 flex-shrink-0" />
                  <span>{employee.address || <span className="text-slate-400 font-normal italic">No verified residential address filed</span>}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Special Requirements & Disability Accommodations Panel */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <ShieldAlert size={18} className="text-slate-400" /> Special Accommodation Matrix
              </h3>
              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider self-start sm:self-auto ${employee.isDisabled
                ? "bg-amber-50 text-amber-700 border border-amber-200"
                : "bg-green-50 text-green-700 border border-green-200"
                }`}>
                {employee.isDisabled ? "Disability Status Disclosed" : "No Special Accommodations"}
              </span>
            </div>

            {employee.isDisabled && employee.disabilities?.disabilities ? (
              <div className="space-y-3">
                <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Workplace Accommodations Ledger</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {employee.disabilities.disabilities.map((item) => {
                    const typeName = item.disabilityType?.name || Object.values(item.disabilityType)[0] || "Accommodation Entry"
                    const creatorName = getMetadataValue(item.createdBy, "userName")

                    return (
                      <div key={item.id} className="p-3.5 border border-slate-100 rounded-xl bg-slate-50/50 space-y-2">
                        <div className="font-bold text-slate-800 text-[13px] leading-tight">
                          {typeName}
                        </div>
                        <div className="text-[10px] text-slate-400 space-y-0.5 font-medium">
                          <div className="flex justify-between">
                            <span>Logged Date:</span>
                            <span className="text-slate-600">{new Date(item.createdDate).toLocaleDateString()}</span>
                          </div>
                          <div className="flex justify-between gap-2">
                            <span>Authorized By:</span>
                            <span className="text-slate-600 truncate max-w-[120px]" title={creatorName}>{creatorName}</span>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
                {employee.disabilities.disabilities.length === 0 && (
                  <p className="text-xs text-slate-400 font-medium italic py-1">
                    Disability parameters are active but no contextual classification rows have been appended.
                  </p>
                )}
              </div>
            ) : (
              <p className="text-sm text-slate-400 italic py-2">
                This worker record profile is not flagged under current physical accessibility metrics or customized configuration adjustments.
              </p>
            )}
          </div>
        </div>

        {/* Right Side: Log Tracking Custody Data */}
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-5">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <Users size={16} /> System Registration Logs
            </h3>

            <div className="space-y-4 text-sm">
              <div className="space-y-1 py-1.5 border-b border-slate-50">
                <span className="text-slate-400 font-medium text-xs">
                  Record Created At
                </span>
                <div className="text-slate-800 font-semibold text-xs mt-0.5">
                  {new Date(employee.createdDate).toLocaleString(undefined, {
                    dateStyle: "medium",
                    timeStyle: "short"
                  })}
                </div>
              </div>

              <div className="space-y-1.5 py-1">
                <span className="text-slate-400 font-medium text-xs flex items-center gap-1.5">
                  <UserCheck size={13} /> Recording Registrar Metadata
                </span>
                <div className="text-slate-800 bg-slate-50 border border-slate-100 rounded-lg p-3 text-xs space-y-2 font-mono">
                  {employee.createdBy && employee.createdBy.length > 0 ? (
                    employee.createdBy.map((entry, index) => (
                      <div key={index} className="flex flex-col gap-0.5 border-b border-slate-200/60 last:border-none pb-1.5 last:pb-0">
                        {Object.entries(entry).map(([key, val]) => (
                          <span key={key} className="truncate block text-[11px]">
                            <span className="capitalize text-slate-400 font-sans font-medium">{key}:</span> {val}
                          </span>
                        ))}
                      </div>
                    ))
                  ) : (
                    <span className="text-slate-400 italic font-sans">Automated Core Root Node</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}

export default EmployeeDetailPage
