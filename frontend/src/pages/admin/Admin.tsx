import React, { useEffect } from "react"
import { Routes, Route, Navigate } from "react-router-dom"
import ResponsiveLayout from "../../layout/ResponsiveLayout"
import Dashboard from "./Dashboard"
import UserManagement from "./UserManagement"
import UserDetailsPage from "./UserDetailsPage"
import SystemLogs from "./SystemLogs"
import Projects from "./Projects"
import ProjectDetails from "./ProjectDetails"
import NewProject from "./NewProject"
import Reports from "./Reports"
import Settings from "./Settings"
import { organizationName } from "../../config/Constants"
import { History, LayoutDashboard, UserCog } from "lucide-react"

interface AdminProps {
  hasManyRoles: boolean
  roles: string[]
  onRoleSelect: (role: string) => void
}

const Admin: React.FC<AdminProps> = ({ hasManyRoles, roles, onRoleSelect }) => {
  const navItems = [
    {
      icon: <LayoutDashboard size={18} strokeWidth={2.5} />,
      label: "Dashboard",
      href: "/admin/dashboard",
    },
    {
      icon: <UserCog size={18} strokeWidth={2.5} />,
      label: "Users",
      href: "/admin/users",
    },
    {
      icon: <History size={18} strokeWidth={2.5} />,
      label: "System Logs",
      href: "/admin/logs",
    },
  ]

  useEffect(() => {
    document.title = `${organizationName} | Admin`
  }, [])

  return (
    <Routes>
      <Route
        element={
          <ResponsiveLayout
            navItems={navItems}
            roleName="Administrator"
            hasManyRoles={hasManyRoles}
            roles={roles}
            onRoleSelect={onRoleSelect}
          />
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="projects" element={<Projects />} />
        <Route path="projects/new" element={<NewProject />} />
        <Route path="projects/:projectId" element={<ProjectDetails />} />
        <Route path="users" element={<UserManagement />} />
        <Route path="users/:userId" element={<UserDetailsPage />} />
        <Route path="logs/*" element={<SystemLogs />} />
        <Route path="reports" element={<Reports />} />
        <Route path="settings" element={<Settings />} />
      </Route>
    </Routes>
  )
}

export default Admin
