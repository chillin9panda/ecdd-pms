import React, { useEffect } from "react"
import { Routes, Route, Navigate } from "react-router-dom"
import ResponsiveLayout from "../../layout/ResponsiveLayout"
import Dashboard from "../Dashboard"
import { organizationName } from "../../config/Constants"
import { FolderCog, LayoutDashboard, SquareKanban, Wallet } from "lucide-react"
import ProjectDashboard from "../project_coordinator/Projects"
import BudgetIncomeEntries from "./Budget"
import CreateBudgetIncome from "./FundIncome"
import ProjectBudget from "./ProjectBudget"
import ProjectDetailPage from "../project_coordinator/ProjectDetail"
import UserProfile from "../ProfilePage"
import FinancialReport from "./Report"
import BeneficiaryManagement from "../project_coordinator/BeneficiaryPage"

interface AdminProps {
  hasManyRoles: boolean
  roles: string[]
  onRoleSelect: (role: string) => void
}

const BudgetManager: React.FC<AdminProps> = ({ hasManyRoles, roles, onRoleSelect }) => {
  const navItems = [
    {
      icon: <LayoutDashboard size={18} strokeWidth={2.5} />,
      label: "Dashboard",
      href: "/finance-manager/dashboard",
    },
    {
      icon: <FolderCog size={18} strokeWidth={2.5} />,
      label: "Projects",
      href: "/finance-manager/projects",
    },
    {
      icon: <Wallet size={18} strokeWidth={2.5} />,
      label: "Budget",
      href: "/finance-manager/budgets",
    },
    {
      icon: <SquareKanban size={18} strokeWidth={2.5} />,
      label: "Report",
      href: "/finance-manager/reports",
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
        <Route path="budget/:projectId" element={<ProjectBudget />} />
        <Route path="budgets/" element={<BudgetIncomeEntries />} />
        <Route path="budget/create" element={<CreateBudgetIncome />} />
        <Route path="reports" element={<FinancialReport />} />
        <Route path="beneficiaries" element={<BeneficiaryManagement />} />

        <Route path="profile" element={<UserProfile />} />
      </Route>
    </Routes>
  )
}

export default BudgetManager
