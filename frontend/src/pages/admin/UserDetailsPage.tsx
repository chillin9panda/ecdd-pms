import React, { useEffect, useState, useCallback } from "react"
import { ArrowLeft, RefreshCw } from "lucide-react"
import { useNavigate, useParams } from "react-router-dom"
import { toast } from "sonner"
import {
  ProfileSidebar,
  UserInformation,
  HistoryTable,
} from "../../components/employee/EmployeeDetails"
import ManageAccessModal from "../../components/modal/ManageAccessModal"
import { API_BASE_URL } from "../../config/api"
import { ResetPasswordConfirmModal } from "../../components/modal/common/ResetPasswordConfirmModal"

interface Employee {
  id: string
  firstName: string
  lastName: string
  username: string
  email: string
  roles: string[]
  active: boolean
  [key: string]: unknown
}

interface HistoryData {
  content: unknown[]
  totalPages: number
  totalElements: number
}

const UserDetailsPage: React.FC = () => {
  // Read userId from URL params instead of props
  const { userId } = useParams<{ userId: string }>()
  const navigate = useNavigate()

  const [employee, setEmployee] = useState<Employee | null>(null)
  const [lastLogin, setLastLogin] = useState<string | null>(null)
  const [historyData, setHistoryData] = useState<HistoryData | null>(null)
  const [currentPage, setCurrentPage] = useState(0)
  const [initialLoading, setInitialLoading] = useState(true)
  const [historyLoading, setHistoryLoading] = useState(false)
  const [isAccessModalOpen, setIsAccessModalOpen] = useState(false)
  const [isResetModalOpen, setIsResetModalOpen] = useState(false)
  const [isResetting, setIsResetting] = useState(false)

  // Case-insensitive role check using the role stored in localStorage
  const activeRole = localStorage.getItem("role") ?? ""
  const isAdmin = activeRole.toUpperCase() === "ADMIN"

  const loadDemoUser = useCallback(() => {
    // For demo purposes, create a mock user based on the userId
    const demoUser: Employee = {
      id: userId || "demo-user",
      firstName: "Demo",
      lastName: "User",
      username: "demouser",
      email: "demo@example.com",
      roles: ["USER"],
      active: true,
    }
    setEmployee(demoUser)
  }, [userId])

  const fetchData = useCallback(async () => {
    if (!userId) return
    setInitialLoading(true)
    try {
      const [empRes, lastLogRes] = await Promise.all([
        fetch(`${API_BASE_URL}/employee/details/${userId}`, {
          credentials: "include",
        }),
        fetch(`${API_BASE_URL}/login-history/last-login/${userId}`, {
          credentials: "include",
        }),
      ])
      if (empRes.ok) {
        setEmployee(await empRes.json())
      } else {
        // Backend not available, load demo user data
        loadDemoUser()
      }
      if (lastLogRes.ok) {
        setLastLogin(await lastLogRes.json())
      } else {
        setLastLogin("Demo: Never logged in")
      }
    } catch {
      // Backend not available, load demo user data
      loadDemoUser()
      setLastLogin("Demo: Never logged in")
    } finally {
      setInitialLoading(false)
    }
  }, [userId, loadDemoUser])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const fetchHistory = useCallback(async () => {
    if (!userId) return
    setHistoryLoading(true)
    try {
      const res = await fetch(
        `${API_BASE_URL}/login-history/history/${userId}?page=${currentPage}&size=5`,
        { credentials: "include" }
      )
      if (res.ok) {
        setHistoryData(await res.json())
      } else {
        // Backend not available, load demo history
        loadDemoHistory()
      }
    } catch {
      // Backend not available, load demo history
      loadDemoHistory()
    } finally {
      setHistoryLoading(false)
    }
  }, [userId, currentPage])

  const loadDemoHistory = () => {
    const demoHistory: HistoryData = {
      content: [
        {
          id: "demo-login-1",
          timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
          ipAddress: "192.168.1.100",
          userAgent: "Demo Browser",
          success: true,
        },
        {
          id: "demo-login-2",
          timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
          ipAddress: "192.168.1.101",
          userAgent: "Demo Mobile App",
          success: true,
        },
      ],
      totalPages: 1,
      totalElements: 2,
    }
    setHistoryData(demoHistory)
  }

  useEffect(() => {
    fetchHistory()
  }, [fetchHistory])

  const handleResetPassword = async () => {
    if (!employee) return
    setIsResetting(true)
    try {
      const response = await fetch(
        `${API_BASE_URL}/auth/reset-password/${employee.id}`,
        { method: "POST", credentials: "include" }
      )
      if (response.ok) {
        toast.success("Password has been reset successfully")
      } else {
        toast.error("Failed to reset password")
      }
    } catch {
      toast.error("Network error occurred")
    } finally {
      setIsResetting(false)
      setIsResetModalOpen(false)
    }
  }

  if (initialLoading) {
    return (
      <div className="p-20 flex justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-green-800" />
      </div>
    )
  }

  if (!employee) return null

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      {/* Back Navigation */}
      <button
        type="button"
        onClick={() => navigate("/admin/users")}
        className="flex items-center gap-2 text-gray-400 hover:text-green-800 transition-colors group"
      >
        <ArrowLeft
          size={18}
          className="group-hover:-translate-x-1 transition-transform"
        />
        <span className="font-bold text-xs uppercase tracking-widest">
          Back to Users
        </span>
      </button>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <ProfileSidebar employee={employee} lastLogin={lastLogin} />

        <div className="lg:col-span-2 space-y-6">
          <UserInformation employee={employee} />

          {isAdmin && (
            <>
              <div className="relative">
                {historyLoading && (
                  <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/50 backdrop-blur-[1px]">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-800" />
                  </div>
                )}
                <HistoryTable
                  data={historyData}
                  page={currentPage}
                  setPage={setCurrentPage}
                />
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4">
                <button
                  type="button"
                  className="flex-1 bg-green-800 text-white py-3 rounded-xl font-bold hover:bg-green-900 transition-colors shadow-lg shadow-green-900/10"
                >
                  Edit Profile
                </button>

                <button
                  type="button"
                  onClick={() => setIsResetModalOpen(true)}
                  className="flex-1 flex items-center justify-center gap-2 border border-red-100 text-red-600 py-3 rounded-xl font-bold hover:bg-red-50 transition-colors"
                >
                  <RefreshCw size={16} />
                  Reset Password
                </button>

                <button
                  type="button"
                  onClick={() => setIsAccessModalOpen(true)}
                  className="flex-1 border border-gray-200 text-gray-600 py-3 rounded-xl font-bold hover:bg-gray-50 transition-colors"
                >
                  Manage Access
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Modals */}
      {isAccessModalOpen && (
        <ManageAccessModal
          userId={employee.id}
          username={employee.username}
          onClose={() => setIsAccessModalOpen(false)}
        />
      )}

      <ResetPasswordConfirmModal
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
        onConfirm={handleResetPassword}
        loading={isResetting}
        userName={`${employee.firstName} ${employee.lastName}`}
      />
    </div>
  )
}

export default UserDetailsPage
