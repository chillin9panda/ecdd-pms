import React, { useEffect, useState, useCallback } from "react"
import { useNavigate } from "react-router-dom"
import { API_BASE_URL } from "../../config/api"
import { organizationName } from "../../config/Constants"
import { toast } from "sonner"
import { Check, Plus, X } from "lucide-react"

interface DisabilityType {
  id: string
  name: string
}

const CreateEmployee: React.FC = () => {
  const navigate = useNavigate()
  const [title, setTitle] = useState("")
  const [firstName, setFirstName] = useState("")
  const [middleName, setMiddleName] = useState("")
  const [lastName, setLastName] = useState("")
  const [gender, setGender] = useState("Male")
  const [phoneNumber, setPhoneNumber] = useState("")
  const [dateOfBirth, setDateOfBirth] = useState("")
  const [email, setEmail] = useState("")
  const [address, setAddress] = useState("")
  const [isDisabled, setIsDisabled] = useState(false)
  const [disabilityTypes, setDisabilityTypes] = useState<DisabilityType[]>([])
  const [selectedDisabilityTypeIds, setSelectedDisabilityTypeIds] = useState<string[]>([])
  const [isUser, setIsUser] = useState(false)
  const [saving, setSaving] = useState(false)
  const [loadingDisabilities, setLoadingDisabilities] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [newTypeName, setNewTypeName] = useState<string>("");
  const [newTypeDescription, setNewTypeDescription] = useState<string>("");
  const [isAddingType, setIsAddingType] = useState<boolean>(false);

  useEffect(() => {
    document.title = `${organizationName} | Create Employee`
  }, [])

  const fetchDisabilityTypes = useCallback(async () => {
    setLoadingDisabilities(true)
    try {
      const res = await fetch(`${API_BASE_URL}/DisabilityType/minimal`, {
        credentials: "include",
      })
      if (res.ok) {
        const data = await res.json()
        const list = data?.disabilityTypesMinimal || (Array.isArray(data) ? data : [])
        setDisabilityTypes(list)
      }
    } catch (err) {
      toast.error("Unable to load disability types")
    } finally {
      setLoadingDisabilities(false)
    }
  }, [])

  useEffect(() => {
    if (isDisabled && disabilityTypes.length === 0) {
      fetchDisabilityTypes()
    }
    if (!isDisabled) {
      setSelectedDisabilityTypeIds([])
    }
  }, [isDisabled, fetchDisabilityTypes, disabilityTypes.length])

  const toggleDisability = (id: string) => {
    setSelectedDisabilityTypeIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    )
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!firstName || !middleName || !lastName || !phoneNumber || !dateOfBirth) {
      toast.error("Please fill in all required fields.")
      return
    }

    if (isDisabled && selectedDisabilityTypeIds.length === 0) {
      toast.error("Please select at least one disability type.")
      return
    }

    setSaving(true)
    try {
      const requestBody = {
        title,
        firstName,
        middleName,
        lastName,
        gender,
        phoneNumber,
        dateOfBirth: `${dateOfBirth}T00:00:00`,
        email,
        address,
        isDisabled,
        disabilityTypeIds: selectedDisabilityTypeIds,
        isUser,
      }

      const res = await fetch(`${API_BASE_URL}/employee/create`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      })

      if (res.ok) {
        toast.success("Employee created successfully")
        navigate("/admin/employees")
      } else {
        const error = await res.text()
        toast.error(`Failed to create employee: ${error || res.statusText}`)
      }
    } catch {
      toast.error("Network error while creating employee")
    } finally {
      setSaving(false)
    }
  }

  const handleAddDisabilityType = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (!newTypeName.trim()) {
      toast.error("Name is required");
      return;
    }

    setIsAddingType(true);
    try {
      const res = await fetch(`${API_BASE_URL}/DisabilityType/create`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newTypeName,
          desctiption: newTypeDescription
        }),
      });

      if (res.ok) {
        toast.success("New disability type added");
        setNewTypeName("");
        setNewTypeDescription("");
        setIsModalOpen(false);
        fetchDisabilityTypes();
      } else {
        const errorData = await res.text();
        toast.error(errorData || "Failed to add disability type");
      }
    } catch (err) {
      toast.error("Network error while adding type");
    } finally {
      setIsAddingType(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Create Employee</h1>
          <p className="text-gray-600 mt-1">
            Add a new employee to the system.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate("/admin/employees")}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
        >
          Back to Employees
        </button>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-6 bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <label className="space-y-2 text-sm text-gray-700">
            <span className="font-medium">Title</span>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-800/20"
            />
          </label>

          <label className="space-y-2 text-sm text-gray-700">
            <span className="font-medium">Gender</span>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-800/20"
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
          </label>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <label className="space-y-2 text-sm text-gray-700">
            <span className="font-medium">First Name</span>
            <input
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-800/20"
              placeholder="First name"
            />
          </label>
          <label className="space-y-2 text-sm text-gray-700">
            <span className="font-medium">Middle Name</span>
            <input
              value={middleName}
              onChange={(e) => setMiddleName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-800/20"
              placeholder="Middle name"
            />
          </label>
          <label className="space-y-2 text-sm text-gray-700">
            <span className="font-medium">Last Name</span>
            <input
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-800/20"
              placeholder="Last name"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <label className="space-y-2 text-sm text-gray-700">
            <span className="font-medium">Phone Number</span>
            <input
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-800/20"
              placeholder="Phone number"
            />
          </label>
          <label className="space-y-2 text-sm text-gray-700">
            <span className="font-medium">Date of Birth</span>
            <input
              type="date"
              value={dateOfBirth}
              onChange={(e) => setDateOfBirth(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-800/20"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <label className="space-y-2 text-sm text-gray-700">
            <span className="font-medium">Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-800/20"
              placeholder="Email address"
            />
          </label>
          <label className="space-y-2 text-sm text-gray-700">
            <span className="font-medium">Address</span>
            <input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-800/20"
              placeholder="Street address"
            />
          </label>
        </div>

        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <label className="flex items-center gap-3 text-sm text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={isDisabled}
                onChange={(e) => setIsDisabled(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
              />
              Employee has a disability
            </label>
            <label className="flex items-center gap-3 text-sm text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={isUser}
                onChange={(e) => setIsUser(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
              />
              Create associated user account
            </label>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {isDisabled && (
              <div className="space-y-3 animate-in fade-in slide-in-from-top-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">Select Disability Types</span>
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center gap-1 px-2 py-1 text-xs font-semibold text-green-800 hover:bg-green-50 rounded-lg transition-colors border border-transparent hover:border-green-200"
                  >
                    <Plus size={16} />
                    Add New
                  </button>
                </div>

                {/* The Button Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {disabilityTypes.map((type) => (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => toggleDisability(type.id)}
                      className={`flex items-center justify-between px-4 py-2 text-sm rounded-lg border transition-all ${selectedDisabilityTypeIds.includes(type.id)
                        ? "bg-green-100 border-green-300 text-green-800"
                        : "bg-white border-gray-200 text-gray-600 hover:border-green-200"
                        }`}
                    >
                      {type.name}
                      {selectedDisabilityTypeIds.includes(type.id) && <Check size={14} />}
                    </button>
                  ))}
                </div>

                {/* Empty state check */}
                {!loadingDisabilities && disabilityTypes.length === 0 && (
                  <p className="text-xs text-amber-600 italic py-2">No disability types found. Click "Add New" to create one.</p>
                )}

                {/* Modal Overlay */}
                {isModalOpen && (
                  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
                      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                        <h3 className="text-lg font-bold text-gray-900">New Disability Type</h3>
                        <button
                          onClick={() => setIsModalOpen(false)}
                          className="p-1 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition"
                        >
                          <X size={20} />
                        </button>
                      </div>

                      <div className="p-6 space-y-4">
                        <div className="space-y-1">
                          <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Type Name *</label>
                          <input
                            autoFocus
                            value={newTypeName}
                            onChange={(e) => setNewTypeName(e.target.value)}
                            placeholder="e.g. Visual Impairment"
                            className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-green-800/20 focus:bg-white transition"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Description</label>
                          <textarea
                            value={newTypeDescription}
                            onChange={(e) => setNewTypeDescription(e.target.value)}
                            placeholder="Brief description of this category..."
                            rows={3}
                            className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-green-800/20 focus:bg-white transition resize-none"
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-3 px-6 py-4 bg-gray-50/50 border-gray-100">
                        <button
                          type="button"
                          onClick={() => setIsModalOpen(false)}
                          className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800 transition"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={isAddingType || !newTypeName.trim()}
                          onClick={handleAddDisabilityType}
                          className="px-6 py-2 text-sm font-bold text-white bg-green-800 rounded-xl hover:bg-green-900 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-green-800/20"
                        >
                          {isAddingType ? "Adding..." : "Create Type"}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end pt-6">
          <button
            type="button"
            onClick={() => navigate("/admin/employees")}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className=
            "inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium text-white bg-green-800 rounded-lg hover:bg-green-900 transition disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? "Saving..." : "Create Employee"}
          </button>
        </div>
      </form>
    </div>
  )
}

export default CreateEmployee
