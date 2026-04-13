import React, { useState, type ReactNode } from "react"
import { Outlet } from "react-router-dom"
import { Menu, X } from "lucide-react"
import SideBar from "./SideBar"

interface MobileLayoutProps {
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

const MobileLayout: React.FC<MobileLayoutProps> = ({
  navItems,
  roleName,
  hasManyRoles,
  roles,
  onRoleSelect,
}) => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)

  return (
    <div className="flex flex-col h-screen w-full bg-gray-50">
      {/* Mobile Top Bar */}
      <header className="flex items-center justify-between px-4 py-3 bg-white border-b border-gray-200 md:hidden">
        <h1 className="text-base font-bold text-green-800">PMS</h1>
        <button
          onClick={() => setIsDrawerOpen(true)}
          className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
          aria-label="Open menu"
        >
          <Menu size={20} />
        </button>
      </header>

      {/* Page Content */}
      <main className="flex-1 overflow-y-auto p-4 md:p-8">
        <Outlet />
      </main>

      {/* Drawer Overlay */}
      {isDrawerOpen && (
        <div
          className="fixed inset-0 z-[90] bg-black/30 md:hidden"
          onClick={() => setIsDrawerOpen(false)}
        />
      )}

      {/* Drawer */}
      <aside
        className={`fixed top-0 left-0 h-full w-64 z-[100] transition-transform duration-300 md:hidden ${
          isDrawerOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="relative h-full">
          {/* Close button */}
          <button
            onClick={() => setIsDrawerOpen(false)}
            className="absolute top-4 right-4 z-10 p-1.5 rounded-lg bg-gray-100 text-gray-500 hover:bg-gray-200 transition-colors"
            aria-label="Close menu"
          >
            <X size={16} />
          </button>
          <SideBar
            items={navItems}
            roleName={roleName}
            showSwitchRole={hasManyRoles}
            roles={roles}
            onRoleSelected={(role) => {
              onRoleSelect(role)
              setIsDrawerOpen(false)
            }}
          />
        </div>
      </aside>
    </div>
  )
}

export default MobileLayout
