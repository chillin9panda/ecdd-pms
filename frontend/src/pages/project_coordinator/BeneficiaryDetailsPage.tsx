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
  Calendar,
  ShieldAlert,
  Users,
  UserCheck,
  Layers
} from "lucide-react"

// Types matching your exact backend record structures
interface GetDisability {
  id: string
  disabilityType: Record<string, string> // e.g., { name: "Visual Impairment" } or similar metadata pairs
  createdDate: string
  createdBy: Array<Record<string, string>>
}

interface GetDisabilities {
  disabilities: GetDisability[]
}

interface BeneficiaryDetail {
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
  dateOfBirth: string
  createdDate: string
  beneficiaryType: Array<Record<string, string>> // List of maps
  createdBy: Array<Record<string, string>>      // List of maps
  disabilities: GetDisabilities | null
}

const BeneficiaryDetailPage: React.FC = () => {
  const { beneficiaryId } = useParams<{ beneficiaryId: string }>()
  const navigate = useNavigate()
  const location = useLocation()

  // Dynamically extract path variables (e.g., admin, coordinator, officer)
  const rolePath = location.pathname.split('/')[1]

  const [beneficiary, setBeneficiary] = useState<BeneficiaryDetail | null>(null)
  const [loading, setLoading] = useState<boolean>(true)

  const fetchBeneficiaryDetail = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`${API_BASE_URL}/beneficiary/detail/${beneficiaryId}`, {
        credentials: "include",
      })
      if (res.ok) {
        const data = await res.json()
        setBeneficiary(data)
      } else {
        toast.error("Failed to fetch beneficiary details")
      }
    } catch {
      toast.error("Network error while loading beneficiary details")
    } finally {
      setLoading(false)
    }
  }, [beneficiaryId])

  useEffect(() => {
    fetchBeneficiaryDetail()
  }, [fetchBeneficiaryDetail])

  useEffect(() => {
    if (beneficiary) {
      document.title = `${organizationName} | ${beneficiary.firstName} ${beneficiary.lastName}`
    }
  }, [beneficiary])

  // Helper function to extract text properties safely from backend List<Map<String, String>> constructs
  const getMetadataValue = (mapList: Array<Record<string, string>> | undefined, targetKey: string = "name"): string => {
    if (!mapList || mapList.length === 0) return "Not specified"
    // Look through maps to find the specific key or fallback to the first entry's values
    for (const entry of mapList) {
      if (entry[targetKey]) return entry[targetKey]
    }
    return Object.values(mapList[0])[0] || "Not specified"
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-gray-200 border-t-green-800" />
        <p className="text-sm font-medium text-gray-500">Loading profile data details...</p>
      </div>
    )
  }

  if (!beneficiary) {
    return (
      <div className="text-center py-12 bg-white border border-gray-200 rounded-xl max-w-2xl mx-auto mt-6">
        <h3 className="text-lg font-bold text-gray-900">Beneficiary profile not found</h3>
        <p className="text-gray-500 mt-1">The profile might have been deleted, or you might have invalid access.</p>
        <button
          onClick={() => navigate(`/${rolePath}/beneficiaries`)}
          className="mt-4 px-4 py-2 inline-flex items-center gap-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
        >
          <ArrowLeft size={16} /> Back to List
        </button>
      </div>
    )
  }

  const fullName = `${beneficiary.title ? beneficiary.title + " " : ""}${beneficiary.firstName} ${beneficiary.middleName} ${beneficiary.lastName}`

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Top Header Controls Block */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(`/${rolePath}/beneficiaries`)}
            className="p-2.5 bg-white border border-gray-200 text-gray-600 hover:text-gray-900 rounded-xl hover:shadow-sm transition"
            title="Back to List"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">{fullName}</h1>
            <p className="text-gray-500 text-sm mt-0.5 flex items-center gap-2">
              <Layers size={14} />
              <span>Type: <strong>{getMetadataValue(beneficiary.beneficiaryType, "name")}</strong></span>
            </p>
          </div>
        </div>

        <div className="flex gap-2 self-start sm:self-auto">
          <button
            onClick={() => navigate(`/${rolePath}/beneficiaries/edit/${beneficiary.id}`)}
            className="px-4 py-2 text-sm font-medium text-white bg-green-800 rounded-lg hover:bg-green-900 transition shadow-sm"
          >
            Modify Profile
          </button>
        </div>
      </div>

      {/* Main Details Body Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Column Left/Mid: core info cards */}
        <div className="lg:col-span-2 space-y-6">
          {/* Section 1: Demographics Grid Data */}
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-gray-900 pb-3 border-b border-gray-100 flex items-center gap-2">
              <User size={18} className="text-gray-400" /> Personal Dossier Details
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-6 text-sm">
              <div className="space-y-1">
                <span className="text-gray-400 block font-medium">First Name</span>
                <span className="text-gray-900 font-semibold">{beneficiary.firstName}</span>
              </div>
              <div className="space-y-1">
                <span className="text-gray-400 block font-medium">Middle Name</span>
                <span className="text-gray-900 font-semibold">{beneficiary.middleName}</span>
              </div>
              <div className="space-y-1">
                <span className="text-gray-400 block font-medium">Last Name</span>
                <span className="text-gray-900 font-semibold">{beneficiary.lastName}</span>
              </div>
              <div className="space-y-1">
                <span className="text-gray-400 block font-medium">Gender</span>
                <span className="text-gray-900 font-semibold">{beneficiary.gender}</span>
              </div>
              <div className="space-y-1">
                <span className="text-gray-400 block font-medium">Date of Birth</span>
                <span className="text-gray-900 font-semibold flex items-center gap-1.5">
                  <Calendar size={14} className="text-gray-400" />
                  {new Date(beneficiary.dateOfBirth).toLocaleDateString(undefined, {
                    year: 'numeric', month: 'long', day: 'numeric'
                  })}
                </span>
              </div>
            </div>
          </div>

          {/* Section 2: Contact Vectors Info */}
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-gray-900 pb-3 border-b border-gray-100 flex items-center gap-2">
              <Phone size={18} className="text-gray-400" /> Contact Coordinates
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-6 text-sm">
              <div className="space-y-1">
                <span className="text-gray-400 block font-medium">Phone Number</span>
                <span className="text-gray-900 font-semibold flex items-center gap-2">
                  <Phone size={14} className="text-gray-400" /> {beneficiary.phoneNumber}
                </span>
              </div>
              <div className="space-y-1">
                <span className="text-gray-400 block font-medium">Email Address</span>
                <span className="text-gray-900 font-semibold flex items-center gap-2 break-all">
                  <Mail size={14} className="text-gray-400" /> {beneficiary.email || <span className="text-gray-400 font-normal italic">None declared</span>}
                </span>
              </div>
              <div className="sm:col-span-2 space-y-1">
                <span className="text-gray-400 block font-medium">Physical Address</span>
                <span className="text-gray-900 font-semibold flex items-start gap-2">
                  <MapPin size={14} className="text-gray-400 mt-0.5 flex-shrink-0" />
                  <span>{beneficiary.address || <span className="text-gray-400 font-normal italic">None declared</span>}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Section 3: Conditional Medical / Disability Track Logs */}
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <ShieldAlert size={18} className="text-gray-400" /> Disability Information Status
              </h3>
              <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${beneficiary.isDisabled
                ? "bg-amber-50 text-amber-700 border border-amber-200"
                : "bg-green-50 text-green-700 border border-green-200"
                }`}>
                {beneficiary.isDisabled ? "Declared Enabled Needs" : "No Disability Declared"}
              </span>
            </div>

            {beneficiary.isDisabled && beneficiary.disabilities?.disabilities ? (
              <div className="space-y-3">
                <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Registered Conditions List</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {beneficiary.disabilities.disabilities.map((item) => (
                    <div key={item.id} className="p-3 border border-gray-100 rounded-xl bg-gray-50/50 space-y-1.5">
                      <div className="font-semibold text-gray-800 text-sm">
                        {item.disabilityType?.name || Object.values(item.disabilityType)[0] || "Unknown Category"}
                      </div>
                      <div className="text-[11px] text-gray-400 flex flex-col gap-0.5">
                        <span>Logged: {new Date(item.createdDate).toLocaleDateString()}</span>
                        <span>By: {getMetadataValue(item.createdBy, "userName")}</span>
                      </div>
                    </div>
                  ))}
                </div>
                {beneficiary.disabilities.disabilities.length === 0 && (
                  <p className="text-sm text-gray-400 italic">Flagged true, but no specific disability categories are bound yet.</p>
                )}
              </div>
            ) : (
              <p className="text-sm text-gray-400 italic py-2">
                This account is currently registered without specialized structural accessibility requirements.
              </p>
            )}
          </div>
        </div>

        {/* Column Right: Registration Metadata Audit blocks */}
        <div className="space-y-6">
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm space-y-5">
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider text-gray-400 flex items-center gap-2">
              <Users size={16} /> Audit Trail logs
            </h3>

            <div className="space-y-4 text-sm">
              <div className="space-y-1 py-2 border-b border-gray-50">
                <div className="text-gray-400 font-medium text-xs flex items-center gap-1.5">
                  <Calendar size={12} /> Creation Timestamp
                </div>
                <div className="text-gray-800 font-semibold mt-0.5">
                  {new Date(beneficiary.createdDate).toLocaleString(undefined, {
                    dateStyle: "medium", timeStyle: "short"
                  })}
                </div>
              </div>

              <div className="space-y-1 py-2">
                <div className="text-gray-400 font-medium text-xs flex items-center gap-1.5">
                  <UserCheck size={12} /> Registered Operator Reference
                </div>
                <div className="text-gray-800 font-semibold mt-1 p-2 bg-gray-50 border border-gray-100 rounded-lg text-xs space-y-1">
                  {beneficiary.createdBy && beneficiary.createdBy.length > 0 ? (
                    beneficiary.createdBy.map((entry, index) => (
                      <div key={index} className="flex flex-col">
                        {Object.entries(entry).map(([key, val]) => (
                          <span key={key} className="truncate">
                            <strong className="capitalize text-gray-500 font-normal">{key}:</strong> {val}
                          </span>
                        ))}
                      </div>
                    ))
                  ) : (
                    <span className="text-gray-400 italic">System Auto Ingestion</span>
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

export default BeneficiaryDetailPage
