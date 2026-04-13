import React, { type ReactNode } from "react"
import { Outlet } from "react-router-dom"
import SideBar from "./SideBar"
import MobileLayout from "./MobileLayout"

interface ResponsiveLayoutProps {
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

/**
 * ResponsiveLayout — use this instead of MainLayout directly.
 * On md+ screens: permanent sidebar + content.
 * On smaller screens: delegates to MobileLayout (hamburger + drawer).
 */
const ResponsiveLayout: React.FC<ResponsiveLayoutProps> = (props) => {
  return (
    <>
      {/* Desktop Layout (md and above) */}
      <div className="hidden md:flex h-screen w-full overflow-hidden bg-gray-50">
        <aside className="w-64 h-full flex-shrink-0">
          <SideBar
            items={props.navItems}
            roleName={props.roleName}
            showSwitchRole={props.hasManyRoles}
            roles={props.roles}
            onRoleSelected={props.onRoleSelect}
          />
        </aside>
        <main className="flex-1 overflow-y-auto p-8">
          <Outlet />
        </main>
      </div>

      {/* Mobile Layout (below md) */}
      <div className="md:hidden">
        <MobileLayout {...props} />
      </div>
    </>
  )
}

export default ResponsiveLayout
