import { Search, UserCheck } from "lucide-react"
import { useState } from "react"
import { useNavigate } from "react-router-dom"

interface SelectRoleProps {
  roles: string[]
  onRoleSelected: (role: string) => void
}

export const SelectRoleOnLogin = ({
  roles,
  onRoleSelected,
}: SelectRoleProps) => {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedRole, setSelectedRole] = useState("")
  const navigate = useNavigate()

  const filteredRoles = roles.filter((role) =>
    role.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const handleConfirm = () => {
    if (selectedRole) {
      onRoleSelected(selectedRole)
      navigate("/", { replace: true })
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 font-[Times_New_Roman]">
      <div className="w-96 bg-white p-8 shadow-xl rounded-2xl border border-gray-100">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center tracking-tight">
          Select Your Role
        </h2>

        <div className="flex flex-col gap-4">
          <div className="relative group">
            <Search
              className="absolute left-3 top-3 text-gray-400 group-focus-within:text-green-800 transition-colors"
              size={18}
            />
            <input
              type="text"
              placeholder="Search roles..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 p-2.5 w-full border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-green-800/20 focus:border-green-800 transition-all bg-gray-50/50"
            />
          </div>

          <div className="max-h-56 overflow-y-auto border border-gray-100 rounded-xl divide-y divide-gray-50">
            {filteredRoles.length > 0 ? (
              filteredRoles.map((role) => (
                <div
                  key={role}
                  onClick={() => setSelectedRole(role)}
                  className={`p-4 cursor-pointer transition-all flex items-center justify-between ${selectedRole === role
                    ? "bg-green-50 text-green-900 font-bold"
                    : "hover:bg-gray-50 text-gray-600"
                    }`}
                >
                  <span>{role}</span>
                  {selectedRole === role && (
                    <UserCheck size={16} className="text-green-800" />
                  )}
                </div>
              ))
            ) : (
              <div className="p-8 text-gray-400 text-center text-sm italic">
                No roles found
              </div>
            )}
          </div>

          <button
            onClick={handleConfirm}
            disabled={!selectedRole}
            className={`mt-2 p-4 rounded-xl flex items-center justify-center gap-2 text-white font-bold transition-all shadow-lg active:scale-[0.98] ${selectedRole
              ? "bg-green-800 hover:bg-green-900 shadow-green-900/20"
              : "bg-gray-300 cursor-not-allowed shadow-none"
              }`}
          >
            <UserCheck size={20} />
            Login as {selectedRole || "..."}
          </button>
        </div>
      </div>
    </div>
  )
}
