import React, { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { API_BASE_URL } from "../../config/api"
import { organizationName } from "../../config/Constants"
import { toast } from "sonner"

interface DisabilityType {
  id: string
  name: string
}

const CreateEmployee: React.FC = () => {
  const navigate = useNavigate()
  const [title, setTitle] = useState("Mr")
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

  const titleSuggestions = ["Mr", "Mrs", "Miss", "Ms", "Dr", "Prof", "Eng", "Sir"]

  useEffect(() => {
    document.title = `${organizationName} | Create Employee`
  }, [])

  const fetchDisabilityTypes = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/DisabilityType/minimal`, {
        credentials: "include",
      })
      if (res.ok) {
        const data: DisabilityType[] = await res.json()
        setDisabilityTypes(data || [])
      }
    } catch {
      toast.error("Unable to load disability types")
    }
  }

  useEffect(() => {
    fetchDisabilityTypes()
  }, [])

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
              list="title-options"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-800/20"
              placeholder="Enter title"
            />
            <datalist id="title-options">
              {titleSuggestions.map((suggestion) => (
                <option key={suggestion} value={suggestion} />
              ))}
            </datalist>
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
            <label className="flex items-center gap-3 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={isDisabled}
                onChange={(e) => setIsDisabled(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
              />
              Employee has a disability
            </label>
            <label className="flex items-center gap-3 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={isUser}
                onChange={(e) => setIsUser(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
              />
              Create associated user account
            </label>
          </div>

          {isDisabled && disabilityTypes.length > 0 && (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <label className="space-y-2 text-sm text-gray-700">
                <span className="font-medium">Disability Type</span>
                <select
                  multiple
                  value={selectedDisabilityTypeIds}
                  onChange={(e) => {
                    const selected = Array.from(e.target.selectedOptions, (option) => option.value)
                    setSelectedDisabilityTypeIds(selected)
                  }}
                  className="w-full h-40 px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-800/20"
                >
                  <option value="" disabled>
                    Select disability types
                  </option>
                  {disabilityTypes.map((type) => (
                    <option key={type.id} value={type.id}>
                      {type.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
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
            className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium text-white bg-green-800 rounded-lg hover:bg-green-900 transition disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? "Saving..." : "Create Employee"}
          </button>
        </div>
      </form>
    </div>
  )
}

export default CreateEmployee
