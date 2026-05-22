import React, { useEffect } from "react"
import { Routes, Route, Navigate } from "react-router-dom"
import ResponsiveLayout from "../../layout/ResponsiveLayout"
import Dashboard from "../admin/Dashboard"
import { organizationName } from "../../config/Constants"
import { FolderCog, HeartHandshake, LayoutDashboard, SquareKanban, Users } from "lucide-react"
import TeamsPage from "../teams/TeamsPage"
import TeamDetails from "../teams/TeamDetails"
import ProjectDashboard from "./Projects"
import NewProject from "../project_coordinator/NewProject"
import ProjectDetailPage from "./ProjectDetail"
import BeneficiaryManagement from "./BeneficiaryPage"
import CreateBeneficiary from "./BeneficiaryCreate"
import BeneficiaryDetailPage from "./BeneficiaryDetailsPage"
import ProjectReport from "./ProjectReport"
import UserProfile from "../ProfilePage"
import EditBeneficiary from "./EditBeneficiary"

interface AdminProps {
  hasManyRoles: boolean
  roles: string[]
  onRoleSelect: (role: string) => void
}

const ProjectCoordinator: React.FC<AdminProps> = ({ hasManyRoles, roles, onRoleSelect }) => {
  const navItems = [
    {
      icon: <LayoutDashboard size={18} strokeWidth={2.5} />,
      label: "Dashboard",
      href: "/project-coordinator/dashboard",
    },
    {
      icon: <FolderCog size={18} strokeWidth={2.5} />,
      label: "Projects",
      href: "/project-coordinator/projects",
    },
    {
      icon: <Users size={18} strokeWidth={2.5} />,
      label: "Teams",
      href: "/project-coordinator/teams",
    },
    {
      icon: <HeartHandshake size={18} strokeWidth={2.5} />,
      label: "Beneficiary",
      href: "/project-coordinator/beneficiaries",
    },
    {
      icon: <SquareKanban size={18} strokeWidth={2.5} />,
      label: "Report",
      href: "/project-coordinator/reports",
    },
  ]

  useEffect(() => {
    document.title = `${organizationName} | Project-Coordinator`
  }, [])

  return (
    <Routes>
      <Route
        element={
          <ResponsiveLayout
            navItems={navItems}
            roleName="Project-Coordinator"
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
        <Route path="project/create" element={<NewProject />} />
        <Route path="teams" element={<TeamsPage />} />
        <Route path="team/:teamId" element={<TeamDetails />} />
        <Route path="beneficiaries" element={<BeneficiaryManagement />} />
        <Route path="beneficiary/create" element={<CreateBeneficiary />} />
        <Route path="beneficiary/:beneficiaryId" element={<BeneficiaryDetailPage />} />
        <Route path="beneficiary/edit/:beneficiaryId" element={<EditBeneficiary />} />
        <Route path="reports" element={<ProjectReport />} />
        <Route path="profile" element={<UserProfile />} />
      </Route>
    </Routes>
  )
}

export default ProjectCoordinator
