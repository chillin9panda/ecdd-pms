import React, { type ReactNode } from "react"
import SideBar from "./SideBar"
import { Route, Routes } from "react-router-dom"
// import ProfilePage from "../../pages/ProilePage"

interface MainLayoutProps {
  children: React.ReactNode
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
  children,
  navItems,
  roleName,
  hasManyRoles,
  roles,
  onRoleSelect,
}) => {
  return (
    <div className="flex h-screen w-full overflow-hidden bg-gray-50">
      {/* Left Side: Permanent SideBar */}
      <aside className="w-64 h-full flexshrink-0">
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
        {
          <Routes>
            {/* <Route path="/profile" element={<ProfilePage />} /> */}
            <Route path="*" element={children} />
          </Routes>
        }
      </main>
    </div>
  )
}

export default MainLayout
