import React, { useEffect } from "react"
import { Routes, Route, Navigate } from "react-router-dom"
import ResponsiveLayout from "../../layout/ResponsiveLayout"
import Dashboard from "./Dashboard"
import Reports from "./Reports"
import Profile from "../Profile"
import { organizationName } from "../../config/Constants"
import { LayoutDashboard, FileText, CheckCircle2 } from "lucide-react"

interface RoleProps {
  hasManyRoles: boolean
  roles: string[]
  onRoleSelect: (role: string) => void
}

const FinanceManager: React.FC<RoleProps> = ({ hasManyRoles, roles, onRoleSelect }) => {
  const navItems = [
    {
      icon: <LayoutDashboard size={18} strokeWidth={2.5} />,
      label: "Dashboard",
      href: "/finance-manager/dashboard",
    },
    {
      icon: <CheckCircle2 size={18} strokeWidth={2.5} />,
      label: "Approvals",
      href: "/finance-manager/reports",
    },
    {
      icon: <FileText size={18} strokeWidth={2.5} />,
      label: "Reports",
      href: "/finance-manager/reports",
    },
  ]

  useEffect(() => {
    document.title = `${organizationName} | Finance Manager`
  }, [])

  return (
    <Routes>
      <Route
        element={
          <ResponsiveLayout
            navItems={navItems}
            roleName="Finance Manager"
            hasManyRoles={hasManyRoles}
            roles={roles}
            onRoleSelect={onRoleSelect}
          />
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="profile" element={<Profile />} />
        <Route path="reports" element={<Reports />} />
      </Route>
    </Routes>
  )
}

export default FinanceManager
