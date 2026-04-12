import React, { useState } from "react"
import { X, Bell, Trash2 } from "lucide-react"

interface Notification {
  id: string
  title: string
  message: string
  time: string
  read: boolean
}

interface NotificationsPanelProps {
  isOpen: boolean
  onClose: () => void
}

// Placeholder notifications — replace with real API data
const initialNotifications: Notification[] = [
  {
    id: "1",
    title: "New booking",
    message: "Room 204 has a new reservation for tonight.",
    time: "2 min ago",
    read: false,
  },
  {
    id: "2",
    title: "Check-out reminder",
    message: "Guest in Room 101 checks out at 11:00 AM.",
    time: "1 hr ago",
    read: false,
  },
  {
    id: "3",
    title: "Maintenance resolved",
    message: "AC issue in Room 305 has been fixed.",
    time: "3 hrs ago",
    read: true,
  },
  {
    id: "4",
    title: "System update completed",
    message: "The latest security patches have been applied successfully.",
    time: "1 day ago",
    read: true,
  },
  {
    id: "5",
    title: "New user registered",
    message: "John Doe has joined the platform.",
    time: "2 days ago",
    read: true,
  },
]

const NotificationsPanel: React.FC<NotificationsPanelProps> = ({
  isOpen,
  onClose,
}) => {
  const [notifications, setNotifications] = useState<Notification[]>(initialNotifications)

  if (!isOpen) return null

  const unreadCount = notifications.filter((n) => !n.read).length

  const markAsRead = (id: string) => {
    setNotifications(prev =>
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    )
  }

  const markAllAsRead = () => {
    setNotifications(prev =>
      prev.map(n => ({ ...n, read: true }))
    )
  }

  const deleteNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id))
  }

  const deleteReadNotifications = () => {
    setNotifications(prev => prev.filter(n => !n.read))
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-[90] bg-black/10"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="fixed left-64 top-0 h-full w-80 bg-white border-r border-gray-200 shadow-2xl z-[100] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <Bell size={18} className="text-green-800" />
            <h2 className="text-sm font-semibold text-gray-800">
              Notifications
            </h2>
            {unreadCount > 0 && (
              <span className="text-[10px] font-bold bg-green-100 text-green-800 px-2 py-0.5 rounded-full">
                {unreadCount} new
              </span>
            )}
          </div>
          <button
            type="button"
            aria-label="Close notifications"
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Notification List */}
        <div className="flex-1 overflow-y-auto divide-y divide-gray-50">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-400 gap-2">
              <Bell size={32} className="opacity-30" />
              <p className="text-sm">No notifications</p>
            </div>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                className={`p-4 hover:bg-gray-50 transition-colors cursor-pointer group ${
                  !n.read ? "bg-green-50/40" : ""
                }`}
                onClick={() => !n.read && markAsRead(n.id)}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <p
                      className={`text-sm ${
                        !n.read
                          ? "font-semibold text-gray-800"
                          : "font-medium text-gray-600"
                      }`}
                    >
                      {n.title}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">
                      {n.message}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    {!n.read && (
                      <span className="w-2 h-2 rounded-full bg-green-500 shrink-0" />
                    )}
                    {n.read && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          deleteNotification(n.id)
                        }}
                        className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                        title="Delete notification"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>
                <p className="text-[10px] text-gray-400 mt-2">{n.time}</p>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-100 space-y-2">
          <div className="flex gap-2">
            <button
              onClick={markAllAsRead}
              className="flex-1 text-xs text-green-700 font-medium hover:text-green-900 transition-colors"
            >
              Mark all as read
            </button>
            {notifications.some(n => n.read) && (
              <button
                onClick={deleteReadNotifications}
                className="text-xs text-red-600 font-medium hover:text-red-800 transition-colors"
                title="Delete all read notifications"
              >
                Clear read
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

export default NotificationsPanel
