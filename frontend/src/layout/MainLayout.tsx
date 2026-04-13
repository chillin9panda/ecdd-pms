import React, { type ReactNode } from "react"
import { Outlet } from "react-router-dom"
import SideBar from "./SideBar"

interface MainLayoutProps {
  navItems: {
    icon: ReactNode
    label: string
    href: string
  }[]
  roleName: string
  hasManyRoles: boolean
  roles: string[]
  onRoleSelect: (role: string) => void
}

const MainLayout: React.FC<MainLayoutProps> = ({
  navItems,
  roleName,
  hasManyRoles,
  roles,
  onRoleSelect,
}) => {
  return (
    <div className="flex h-screen w-full overflow-hidden bg-gray-50">
      {/* Left Side: Permanent SideBar */}
      <aside className="w-64 h-full flex-shrink-0">
        <SideBar
          items={navItems}
          roleName={roleName}
          showSwitchRole={hasManyRoles}
          roles={roles}
          onRoleSelected={onRoleSelect}
        />
      </aside>

      {/* Right Side: Dynamic Content Area */}
      <main className="flex-1 overflow-y-auto p-8">
        <Outlet />
      </main>
    </div>
  )
}

export default MainLayout
