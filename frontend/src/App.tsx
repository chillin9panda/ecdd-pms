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
import Admin from "./pages/admin/Admin"
import { API_BASE_URL } from "./config/api"
import "./App.css"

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
          console.log(data)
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
      case "RECEPTIONIST":
        return "/reception/dashboard"
      case "MANAGER":
        return "/manager/dashboard"
      default:
        return "/login"
    }
  }

  const handleRoleSelect = (role: string) => {
    setAuth((prev) => ({ ...prev, activeRole: role }))
    localStorage.setItem("role", role)
  }
  if (isInitializing) {
    return <h1>Loading</h1> // Replace with animation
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
