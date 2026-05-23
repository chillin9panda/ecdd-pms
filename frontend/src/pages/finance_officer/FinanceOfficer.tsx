import React, { useEffect } from "react"
import { Routes, Route, Navigate } from "react-router-dom"
import ResponsiveLayout from "../../layout/ResponsiveLayout"
import Dashboard from "./Dashboard.tsx"
import Reports from "./Reports.tsx"
import Profile from "../Profile"
import { organizationName } from "../../config/Constants"
import { LayoutDashboard, FileText, BarChart3 } from "lucide-react"

interface RoleProps {
  hasManyRoles: boolean
  roles: string[]
  onRoleSelect: (role: string) => void
}

const FinanceOfficer: React.FC<RoleProps> = ({ hasManyRoles, roles, onRoleSelect }) => {
  const navItems = [
    {
      icon: <LayoutDashboard size={18} strokeWidth={2.5} />,
      label: "Dashboard",
      href: "/finance-officer/dashboard",
    },
    {
      icon: <BarChart3 size={18} strokeWidth={2.5} />,
      label: "Reports",
      href: "/finance-officer/reports",
    },
    {
      icon: <FileText size={18} strokeWidth={2.5} />,
      label: "Financial Logs",
      href: "/finance-officer/reports",
    },
  ]

  useEffect(() => {
    document.title = `${organizationName} | Finance Officer`
  }, [])

  return (
    <Routes>
      <Route
        element={
          <ResponsiveLayout
            navItems={navItems}
            roleName="Finance Officer"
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

export default FinanceOfficer
