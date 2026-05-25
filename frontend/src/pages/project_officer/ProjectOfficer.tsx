import React, { useEffect } from "react"
import { Routes, Route, Navigate } from "react-router-dom"
import ResponsiveLayout from "../../layout/ResponsiveLayout"
import Dashboard from "../Dashboard"
import { organizationName } from "../../config/Constants"
import { FolderCog, HeartHandshake, LayoutDashboard, SquareKanban, Users } from "lucide-react"
import TeamsPage from "../teams/TeamsPage"
import TeamDetails from "../teams/TeamDetails"
import ProjectDashboard from "../project_coordinator/Projects"
import ProjectDetailPage from "../project_coordinator/ProjectDetail"
import BeneficiaryManagement from "../project_coordinator/BeneficiaryPage"
import CreateBeneficiary from "../project_coordinator/BeneficiaryCreate"
import BeneficiaryDetailPage from "../project_coordinator/BeneficiaryDetailsPage"
import EditBeneficiary from "../project_coordinator/EditBeneficiary"
import ProjectReport from "../project_coordinator/ProjectReport"
import UserProfile from "../ProfilePage"

interface AdminProps {
  hasManyRoles: boolean
  roles: string[]
  onRoleSelect: (role: string) => void
}

const ProjectOfficer: React.FC<AdminProps> = ({ hasManyRoles, roles, onRoleSelect }) => {
  const navItems = [
    {
      icon: <LayoutDashboard size={18} strokeWidth={2.5} />,
      label: "Dashboard",
      href: "/project-officer/dashboard",
    },
    {
      icon: <FolderCog size={18} strokeWidth={2.5} />,
      label: "Projects",
      href: "/project-officer/projects",
    },
    {
      icon: <Users size={18} strokeWidth={2.5} />,
      label: "Teams",
      href: "/project-officer/teams",
    },
    {
      icon: <HeartHandshake size={18} strokeWidth={2.5} />,
      label: "Beneficiary",
      href: "/project-officer/beneficiaries",
    },
    {
      icon: <SquareKanban size={18} strokeWidth={2.5} />,
      label: "Report",
      href: "/project-officer/reports",
    },
  ]

  useEffect(() => {
    document.title = `${organizationName} | Project-Officer`
  }, [])

  return (
    <Routes>
      <Route
        element={
          <ResponsiveLayout
            navItems={navItems}
            roleName="Project-Officer"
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

export default ProjectOfficer
