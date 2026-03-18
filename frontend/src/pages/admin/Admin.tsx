import { Routes, Route, Navigate } from "react-router-dom"
import MainLayout from "../../layout/MainLayout"
import Dashboard from "./Dashboard"
import UserManagement from "./UserManagement"
import SystemLogs from "./SystemLogs"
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

  document.title = `${organizationName} | Admin`

  return (
    <MainLayout
      navItems={navItems}
      roleName="Administrator"
      hasManyRoles={hasManyRoles}
      roles={roles}
      onRoleSelect={onRoleSelect}
    >
      <Routes>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/users" element={<UserManagement />} />
        <Route path="/logs/*" element={<SystemLogs />} />
      </Routes>
    </MainLayout>
  )
}

export default Admin
