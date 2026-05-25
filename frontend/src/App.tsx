import React, { useEffect, useState } from "react"
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom"
import LoginPage from "./pages/auth/LoginPage"
import ChangeDefaultPassword from "./pages/auth/ChangePassword"
import { SelectRoleOnLogin } from "./pages/auth/SelectRole"
import ForgotPassword from "./pages/auth/ForgotPassword"
import Admin from "./pages/admin/Admin"
import FinanceOfficer from "./pages/finance_officer/FinanceOfficer"
import FinanceManager from "./pages/finance_manager/FinanceManager"
import { API_BASE_URL } from "./config/api"
import "./App.css"
import ProjectCoordinator from "./pages/project_coordinator/ProjectCoordinator"
import BudgetManager from "./pages/budget_manager/BudgetManager"
import ProjectOfficer from "./pages/project_officer/ProjectOfficer"
import FinanceOfficer from "./pages/finance_officer/FinanceOfficer"
import MEOfficer from "./pages/m-e_officer/MEOfficer"

interface AuthState {
  isAuthenticated: boolean
  roles: string[]
  activeRole: string | null
  isDefaultPassword: boolean
}

const App: React.FC = () => {
  const [auth, setAuth] = useState<AuthState>({
    isAuthenticated: false,
    roles: [],
    activeRole: localStorage.getItem("activeRole"),
    isDefaultPassword: false,
  })
  const [isInitializing, setIsInitializing] = useState(true)

  useEffect(() => {
    const checkSession = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/session`, {
          method: "GET",
          credentials: "include",
        })
        if (response.ok) {
          const data = await response.json()
          setAuth({
            isAuthenticated: true,
            roles: data.roles || [],
            activeRole:
              localStorage.getItem("role") ||
              (data.roles.length === 1 ? data.roles[0] : null),
            isDefaultPassword: data.isDefaultPassword,
          })
        }
      } catch (err) {
        console.error("Session check failed", err)
      } finally {
        setIsInitializing(false)
      }
    }

    checkSession()
  }, [])

  const handleLoginSuccess = (
    roles: string[],
    success: boolean,
    isDefaultPassword: boolean,
  ) => {
    if (success) {
      setAuth({
        isAuthenticated: success,
        roles: roles,
        activeRole: null,
        isDefaultPassword: isDefaultPassword,
      })
    }
  }

  const hasManyRoles: boolean = auth.roles.length > 1

  const getHomeRedirect = (): string | null => {
    if (!auth.isAuthenticated) return "/login"
    if (auth.isDefaultPassword) return "/reset-password"
    if (hasManyRoles && !auth.activeRole) return "/select-role"

    const currentRole = auth.activeRole || auth.roles[0]
    localStorage.setItem("role", currentRole)

    switch (currentRole.toUpperCase()) {
      case "ADMIN":
        return "/admin/dashboard"
      case "Finance Officer".toUpperCase():
        return "/finance-officer/dashboard"
      case "Finance Manager".toUpperCase():
        return "/finance-manager/dashboard"
      case "M&E Officer".toUpperCase():
        return "/m-e-officer/dashboard"
      case "Project Coordinator".toUpperCase():
        return "/project-coordinator/dashboard"
      case "Project Officer".toUpperCase():
        return "/project-officer/dashboard"
      default:
        return "/login"
    }
  }

  const handleRoleSelect = (role: string) => {
    setAuth((prev) => ({ ...prev, activeRole: role }))
    localStorage.setItem("role", role)
  }

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-linear-to-br from-blue-50 via-white to-green-50 flex items-center justify-center p-4">
        <div className="text-center space-y-6">
          {/* Animated Logo/Icon */}
          <div className="relative">
            <div className="w-20 h-20 mx-auto bg-linear-to-r from-blue-600 to-green-600 rounded-2xl flex items-center justify-center shadow-lg">
              <div className="w-16 h-16 bg-white rounded-xl flex items-center justify-center">
                <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              </div>
            </div>
            {/* Pulsing rings */}
            <div className="absolute inset-0 rounded-2xl border-2 border-blue-200 animate-ping"></div>
            <div className="absolute inset-2 rounded-xl border border-green-200 animate-pulse"></div>
          </div>

          {/* Loading Text */}
          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-gray-900">ECDD Project Management</h1>
            <p className="text-gray-600 animate-pulse">Initializing your workspace...</p>
          </div>

          {/* Progress Dots */}
          <div className="flex justify-center space-x-2">
            <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-green-600 rounded-full animate-bounce delay-150"></div>
            <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce delay-300"></div>
          </div>

          {/* Organization Name */}
          <div className="pt-4 border-t border-gray-200">
            <p className="text-sm text-gray-500">Empowering Communities, Driving Development</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <Router>
      <Routes>
        {/*Login page*/}
        <Route
          path="/login"
          element={
            auth.isAuthenticated ? (
              <Navigate
                to={getHomeRedirect() ?? window.location.pathname}
                replace
              />
            ) : (
              <LoginPage onLoginSuccess={handleLoginSuccess} />
            )
          }
        />

        {/* Admin routes */}
        <Route
          path="/admin/*"
          element={
            auth.isAuthenticated &&
              (auth.activeRole || auth.roles[0])?.toUpperCase() === "ADMIN" ? (
              <Admin
                hasManyRoles={hasManyRoles}
                roles={auth.roles}
                onRoleSelect={handleRoleSelect}
              />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />

        {/* Project Coordinator routes */}
        <Route
          path="/project-coordinator/*"
          element={
            auth.isAuthenticated &&
              (auth.activeRole
                || auth.roles[0])?.toUpperCase() === "Project Coordinator".toUpperCase() ? (
              <ProjectCoordinator
                hasManyRoles={hasManyRoles}
                roles={auth.roles}
                onRoleSelect={handleRoleSelect}
              />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />

        {/* Finance Manager routes */}
        <Route
          path="/finance-manager/*"
          element={
            auth.isAuthenticated &&
              (auth.activeRole || auth.roles[0])?.toUpperCase() === "Finance Manager".toUpperCase() ? (
              <BudgetManager
                hasManyRoles={hasManyRoles}
                roles={auth.roles}
                onRoleSelect={handleRoleSelect}
              />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />

        {/* Project officer routes */}
        <Route
          path="/project-officer/*"
          element={
            auth.isAuthenticated &&
              (auth.activeRole
                || auth.roles[0])?.toUpperCase() === "Project Officer".toUpperCase() ? (
              <ProjectOfficer
                hasManyRoles={hasManyRoles}
                roles={auth.roles}
                onRoleSelect={handleRoleSelect}
              />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />

        {/* Finance officer routes */}
        <Route
          path="/finance-officer/*"
          element={
            auth.isAuthenticated &&
              (auth.activeRole
                || auth.roles[0])?.toUpperCase() === "Finance Officer".toUpperCase() ? (
              <FinanceOfficer
                hasManyRoles={hasManyRoles}
                roles={auth.roles}
                onRoleSelect={handleRoleSelect}
              />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />

        {/* M&E officer routes */}
        <Route
          path="/m-e-officer/*"
          element={
            auth.isAuthenticated &&
              (auth.activeRole
                || auth.roles[0])?.toUpperCase() === "M&E Officer".toUpperCase() ? (
              <MEOfficer
                hasManyRoles={hasManyRoles}
                roles={auth.roles}
                onRoleSelect={handleRoleSelect}
              />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />

        <Route
          path="/select-role"
          element={
            auth.isAuthenticated && hasManyRoles ? (
              <SelectRoleOnLogin
                roles={auth.roles}
                onRoleSelected={handleRoleSelect}
              />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        <Route
          path="/reset-password"
          element={
            auth.isAuthenticated && auth.isDefaultPassword ? (
              <ChangeDefaultPassword />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        <Route
          path="/"
          element={
            auth.isAuthenticated ? (
              <Navigate to={getHomeRedirect() || "/login"} replace />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
      </Routes>
    </Router>
  )
}

export default App
