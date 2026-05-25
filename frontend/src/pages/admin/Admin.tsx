import React, { useEffect } from "react"
import { Routes, Route, Navigate } from "react-router-dom"
import ResponsiveLayout from "../../layout/ResponsiveLayout"
import UserManagement from "./UserManagement"
import EmployeeManagement from "./EmployeeManagement"
import CreateEmployee from "./CreateEmployee"
import UserDetailsPage from "./UserDetailsPage"
import SystemLogs from "./SystemLogs"
import { organizationName } from "../../config/Constants"
import { History, LayoutDashboard, UserCog, Users } from "lucide-react"
import EmployeeDetailPage from "./EmployeeDetailPage"
import UserProfile from "../ProfilePage"
import AdminDashboard from "./AdminDashboard"
import EditEmployee from "./EditEmployee"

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
      icon: <Users size={18} strokeWidth={2.5} />,
      label: "Employees",
      href: "/admin/employees",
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
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="employees" element={<EmployeeManagement />} />
        <Route path="employees/create" element={<CreateEmployee />} />
        <Route path="employees/:employeeId" element={<EmployeeDetailPage />} />
        <Route path="employees/edit/:employeeId" element={<EditEmployee />} />
        <Route path="users" element={<UserManagement />} />
        <Route path="users/:userId" element={<UserDetailsPage />} />
        <Route path="logs/*" element={<SystemLogs />} />
        <Route path="profile" element={<UserProfile />} />
      </Route>
    </Routes>
  )
}

export default Admin
