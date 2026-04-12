import React, { useState, useRef, useEffect } from "react"
import { Link, useLocation } from "react-router-dom"
import { User, Bell, LogOut, RefreshCcw, ChevronRight } from "lucide-react"
import { handleLogout } from "../components/auth/Logout"
import LoadingScreen from "../components/common/LoadingScreen"
import NotificationsPanel from "./NotificationsPanel"
import { organizationName } from "../config/Constants"

interface NavItem {
  icon: React.ReactNode
  label: string
  href: string
}

interface SideBarProps {
  items: NavItem[]
  roleName: string
  roles: string[]
  showSwitchRole: boolean
  onRoleSelected: (role: string) => void
}

const SideBar: React.FC<SideBarProps> = ({
  items,
  roleName,
  roles,
  showSwitchRole,
  onRoleSelected,
}) => {
  const location = useLocation()
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [isSwitchMenuOpen, setIsSwitchMenuOpen] = useState(false)
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false)

  // Ref for click-outside detection on the switch role flyout
  const switchRoleRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        switchRoleRef.current &&
        !switchRoleRef.current.contains(event.target as Node)
      ) {
        setIsSwitchMenuOpen(false)
      }
    }
    if (isSwitchMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside)
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [isSwitchMenuOpen])

  const handleLogoutClick = async () => {
    setIsLoggingOut(true)
    await handleLogout()
  }

  // Use roleName prop directly instead of reading from localStorage
  const rolePath = roleName.toLowerCase()

  // Filter out the currently active role from the switcher list
  const otherRoles = roles.filter(
    (r) => r.toLowerCase() !== roleName.toLowerCase()
  )

  return (
    <>
      {isLoggingOut && <LoadingScreen message="Signing out..." />}

      {/* Notifications Panel */}
      <NotificationsPanel
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
      />

      <div className="h-full flex flex-col bg-white border-r border-gray-200 relative">
        {/* Logo Section */}
        <div className="p-6 border-b border-gray-100">
          <h1 className="text-xl font-bold text-green-800 tracking-tight">
            {organizationName}
          </h1>
          <p className="text-[10px] text-gray-400 mt-1 uppercase tracking-[0.2em] font-semibold">
            {roleName}
          </p>
        </div>

        {/* Dynamic Nav Links */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {items.map((item) => {
            const isActive = location.pathname.startsWith(item.href)
            return (
              <Link
                key={item.href}
                to={item.href}
                className={`flex items-center gap-3 p-3 rounded-lg transition-all duration-200 ${
                  isActive
                    ? "bg-green-50 text-green-800 font-semibold shadow-sm"
                    : "text-gray-600 hover:bg-gray-50 hover:text-green-700"
                }`}
              >
                <span
                  className={`shrink-0 ${
                    isActive ? "text-green-800" : "text-gray-400"
                  }`}
                >
                  {item.icon}
                </span>
                <span className="text-sm">{item.label}</span>
              </Link>
            )
          })}
        </nav>

        {/* Bottom Utility Links */}
        <div className="p-4 border-t border-gray-100 space-y-1 bg-gray-50/50 relative">
          {/* Switch Role Flyout */}
          {showSwitchRole && (
            <div className="relative" ref={switchRoleRef}>
              <button
                onClick={() => setIsSwitchMenuOpen((prev) => !prev)}
                className={`w-full flex items-center gap-3 p-3 rounded-lg transition-all ${
                  isSwitchMenuOpen
                    ? "bg-white shadow-sm text-green-800 ring-1 ring-black/5"
                    : "text-gray-600 hover:bg-white"
                }`}
              >
                <RefreshCcw
                  size={18}
                  className={
                    isSwitchMenuOpen ? "text-green-800" : "text-gray-400"
                  }
                />
                <span className="text-sm">Switch Role</span>
                <ChevronRight
                  size={14}
                  className={`ml-auto transition-transform duration-200 ${
                    isSwitchMenuOpen ? "rotate-90" : ""
                  }`}
                />
              </button>

              {/* Flyout Menu — opens to the right */}
              {isSwitchMenuOpen && (
                <div className="absolute left-full bottom-0 ml-3 w-48 bg-white border border-gray-100 shadow-2xl rounded-xl overflow-hidden z-[100] animate-in fade-in slide-in-from-left-2 duration-200">
                  <div className="p-3 bg-gray-50/50 border-b border-gray-100">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                      Switch To
                    </p>
                  </div>
                  <div className="p-1">
                    {otherRoles.map((r) => (
                      <button
                        key={r}
                        onClick={() => {
                          onRoleSelected(r)
                          setIsSwitchMenuOpen(false)
                        }}
                        className="w-full text-left px-3 py-2.5 rounded-lg text-sm text-gray-600 hover:bg-green-50 hover:text-green-800 transition-colors"
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <Link
            to={`/${rolePath}/profile`}
            className="flex items-center gap-3 p-3 text-gray-600 hover:bg-white hover:shadow-sm rounded-lg transition-all"
          >
            <User size={18} className="text-gray-400" />
            <span className="text-sm">Profile</span>
          </Link>

          <button
            onClick={() => setIsNotificationsOpen(true)}
            className="w-full flex items-center gap-3 p-3 text-gray-600 hover:bg-white hover:shadow-sm rounded-lg transition-all"
          >
            <Bell size={18} className="text-gray-400" />
            <span className="text-sm">Notifications</span>
          </button>

          <button
            className="w-full flex items-center gap-3 p-3 text-red-600 hover:bg-red-50 rounded-lg mt-2 transition-colors"
            onClick={handleLogoutClick}
          >
            <LogOut size={18} />
            <span className="text-sm font-medium">Logout</span>
          </button>
        </div>
      </div>
    </>
  )
}

export default SideBar
