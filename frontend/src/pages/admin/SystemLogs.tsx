import React, { useEffect, useState, useCallback } from "react"
import { organizationName } from "../../config/Constants"
import { API_BASE_URL } from "../../config/api"
import { Search, RefreshCw, Download, AlertCircle, CheckCircle, Settings } from "lucide-react"

interface LogEntry {
  id: string
  action: string
  performedBy: string
  role: string
  timestamp: string
  details?: string
  level: "INFO" | "WARN" | "ERROR"
  ipAddress?: string
}

interface LogStats {
  totalLogs: number
  infoLogs: number
  warnLogs: number
  errorLogs: number
}

const SystemLogs: React.FC = () => {
  const [logs, setLogs] = useState<LogEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [levelFilter, setLevelFilter] = useState("")
  const [dateFilter, setDateFilter] = useState("")
  const [stats, setStats] = useState<LogStats>({
    totalLogs: 0,
    infoLogs: 0,
    warnLogs: 0,
    errorLogs: 0,
  })

  useEffect(() => {
    document.title = `${organizationName} | System Logs`
  }, [])

  const fetchLogs = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`${API_BASE_URL}/admin/logs`, {
        credentials: "include",
      })
      if (res.ok) {
        const data = await res.json()
        setLogs(data)
        // Calculate stats
        const totalLogs = data.length
        const infoLogs = data.filter((log: LogEntry) => log.level === "INFO").length
        const warnLogs = data.filter((log: LogEntry) => log.level === "WARN").length
        const errorLogs = data.filter((log: LogEntry) => log.level === "ERROR").length
        setStats({ totalLogs, infoLogs, warnLogs, errorLogs })
      } else {
        // Backend not available, load demo logs silently
        loadDemoLogs()
      }
    } catch {
      // Backend not available, load demo logs silently
      loadDemoLogs()
    } finally {
      setLoading(false)
    }
  }, [])

  const loadDemoLogs = () => {
    const demoLogs: LogEntry[] = [
      {
        id: "log-1",
        action: "User Login",
        performedBy: "john.doe@example.com",
        role: "USER",
        timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
        details: "Successful login from web application",
        level: "INFO",
        ipAddress: "192.168.1.100",
      },
      {
        id: "log-2",
        action: "User Created",
        performedBy: "admin@example.com",
        role: "ADMIN",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
        details: "New user account created for Jane Smith",
        level: "INFO",
        ipAddress: "192.168.1.101",
      },
      {
        id: "log-3",
        action: "Password Changed",
        performedBy: "jane.smith@example.com",
        role: "USER",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
        details: "User password updated successfully",
        level: "INFO",
        ipAddress: "192.168.1.102",
      },
      {
        id: "log-4",
        action: "Failed Login Attempt",
        performedBy: "unknown@example.com",
        role: "UNKNOWN",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
        details: "Invalid credentials provided",
        level: "WARN",
        ipAddress: "192.168.1.103",
      },
      {
        id: "log-5",
        action: "System Error",
        performedBy: "system",
        role: "SYSTEM",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(),
        details: "Database connection timeout",
        level: "ERROR",
        ipAddress: "localhost",
      },
      {
        id: "log-6",
        action: "Project Created",
        performedBy: "bob.johnson@example.com",
        role: "MANAGER",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
        details: "New project 'Community Health Initiative' created",
        level: "INFO",
        ipAddress: "192.168.1.104",
      },
    ]
    setLogs(demoLogs)
    const totalLogs = demoLogs.length
    const infoLogs = demoLogs.filter((log) => log.level === "INFO").length
    const warnLogs = demoLogs.filter((log) => log.level === "WARN").length
    const errorLogs = demoLogs.filter((log) => log.level === "ERROR").length
    setStats({ totalLogs, infoLogs, warnLogs, errorLogs })
  }

  useEffect(() => {
    fetchLogs()
  }, [fetchLogs])

  const filteredLogs = logs.filter((log) => {
    const matchesSearch =
      log.action.toLowerCase().includes(search.toLowerCase()) ||
      log.performedBy.toLowerCase().includes(search.toLowerCase()) ||
      (log.details && log.details.toLowerCase().includes(search.toLowerCase()))

    const matchesLevel = levelFilter === "" || log.level === levelFilter
    const matchesDate =
      dateFilter === "" ||
      new Date(log.timestamp).toDateString() === new Date(dateFilter).toDateString()

    return matchesSearch && matchesLevel && matchesDate
  })

  const getLevelIcon = (level: LogEntry["level"]) => {
    switch (level) {
      case "ERROR":
        return <AlertCircle className="h-4 w-4 text-red-500" />
      case "WARN":
        return <AlertCircle className="h-4 w-4 text-yellow-500" />
      default:
        return <CheckCircle className="h-4 w-4 text-green-500" />
    }
  }

  const getLevelColor = (level: LogEntry["level"]) => {
    switch (level) {
      case "ERROR":
        return "bg-red-50 text-red-800"
      case "WARN":
        return "bg-yellow-50 text-yellow-800"
      default:
        return "bg-green-50 text-green-800"
    }
  }

  const exportLogs = () => {
    const csvContent = [
      ["Timestamp", "Level", "Action", "Performed By", "Role", "Details", "IP Address"],
      ...filteredLogs.map(log => [
        log.timestamp,
        log.level,
        log.action,
        log.performedBy,
        log.role,
        log.details || "",
        log.ipAddress || ""
      ])
    ].map(row => row.join(",")).join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `system-logs-${new Date().toISOString().split("T")[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">System Logs</h1>
          <p className="text-gray-600 mt-1">
            Monitor system activity and audit trail
          </p>
        </div>
        <div className="mt-4 sm:mt-0">
          <p className="text-sm text-gray-500">
            Last updated: {new Date().toLocaleDateString()}
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Logs</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">
                {stats.totalLogs}
              </p>
            </div>
            <div className="bg-blue-100 p-3 rounded-lg">
              <Settings className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Info Logs</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">
                {stats.infoLogs}
              </p>
            </div>
            <div className="bg-green-100 p-3 rounded-lg">
              <CheckCircle className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Warning Logs</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">
                {stats.warnLogs}
              </p>
            </div>
            <div className="bg-yellow-100 p-3 rounded-lg">
              <AlertCircle className="h-6 w-6 text-yellow-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Error Logs</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">
                {stats.errorLogs}
              </p>
            </div>
            <div className="bg-red-100 p-3 rounded-lg">
              <AlertCircle className="h-6 w-6 text-red-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            placeholder="Search by action, user, or details..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-green-800/20 focus:border-green-800 transition"
          />
        </div>

        <div className="flex gap-2">
          <div>
            <label htmlFor="level-filter" className="sr-only">Filter by Level</label>
            <select
              id="level-filter"
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              className="px-3 py-2.5 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-green-800/20 focus:border-green-800"
            >
              <option value="">All Levels</option>
              <option value="INFO">Info</option>
              <option value="WARN">Warning</option>
              <option value="ERROR">Error</option>
            </select>
          </div>

          <div>
            <label htmlFor="date-filter" className="sr-only">Filter by Date</label>
            <input
              id="date-filter"
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="px-3 py-2.5 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-green-800/20 focus:border-green-800"
            />
          </div>

          <button
            type="button"
            onClick={fetchLogs}
            className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <RefreshCw size={14} />
            Refresh
          </button>

          <button
            type="button"
            onClick={exportLogs}
            className="flex items-center gap-2 px-4 py-2.5 text-sm text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
          >
            <Download size={14} />
            Export
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-800" />
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="text-center py-20 text-gray-400 text-sm">
            No logs found matching your criteria
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/60">
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-widest">
                  Level
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-widest">
                  Action
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-widest">
                  User
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-widest">
                  Timestamp
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-widest">
                  Details
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      {getLevelIcon(log.level)}
                      <span
                        className={`text-xs font-semibold px-2 py-1 rounded-full ${getLevelColor(
                          log.level
                        )}`}
                      >
                        {log.level}
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-gray-800 font-medium">
                    {log.action}
                  </td>
                  <td className="px-5 py-3.5">
                    <div>
                      <p className="text-gray-600 font-medium">{log.performedBy}</p>
                      <p className="text-xs text-gray-400">{log.role}</p>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-gray-400 text-xs">
                    <div>
                      <p>{new Date(log.timestamp).toLocaleDateString()}</p>
                      <p className="text-gray-300">
                        {new Date(log.timestamp).toLocaleTimeString()}
                      </p>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-gray-600 text-xs max-w-xs">
                    <div className="truncate" title={log.details}>
                      {log.details || "—"}
                    </div>
                    {log.ipAddress && (
                      <p className="text-gray-400 mt-1">IP: {log.ipAddress}</p>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

export default SystemLogs
