import React, { useEffect } from "react"
import { Routes, Route, Navigate } from "react-router-dom"
import ResponsiveLayout from "../../layout/ResponsiveLayout"
import Dashboard from "../Dashboard"
import { organizationName } from "../../config/Constants"
import { FolderCog, LayoutDashboard, SquareKanban } from "lucide-react"
import ProjectDashboard from "../project_coordinator/Projects"
import ProjectDetailPage from "../project_coordinator/ProjectDetail"
import UserProfile from "../ProfilePage"
import BeneficiaryManagement from "../project_coordinator/BeneficiaryPage"
import Reports from "./Reports"

interface AdminProps {
  hasManyRoles: boolean
  roles: string[]
  onRoleSelect: (role: string) => void
}

const MEOfficer: React.FC<AdminProps> = ({ hasManyRoles, roles, onRoleSelect }) => {
  const navItems = [
    {
      icon: <LayoutDashboard size={18} strokeWidth={2.5} />,
      label: "Dashboard",
      href: "/m-e-officer/dashboard",
    },
    {
      icon: <FolderCog size={18} strokeWidth={2.5} />,
      label: "Projects",
      href: "/m-e-officer/projects",
    },
    {
      icon: <SquareKanban size={18} strokeWidth={2.5} />,
      label: "Reports",
      href: "/m-e-officer/reports",
    },
  ]

  useEffect(() => {
    document.title = `${organizationName} | Finance-Manager`
  }, [])

  return (
    <Routes>
      <Route
        element={
          <ResponsiveLayout
            navItems={navItems}
            roleName="M&E-Officer"
            hasManyRoles={hasManyRoles}
            roles={roles}
            onRoleSelect={onRoleSelect}
          />
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="projects" element={<ProjectDashboard />} />
        <Route path="project/:projectId" element={<ProjectDetailPage />} />
        <Route path="reports" element={<Reports />} />
        <Route path="beneficiaries" element={<BeneficiaryManagement />} />

        <Route path="profile" element={<UserProfile />} />
      </Route>
    </Routes>
  )
}

export default MEOfficer
