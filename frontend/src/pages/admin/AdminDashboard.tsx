import React, { useEffect, useState } from "react"
import { API_BASE_URL } from "../../config/api"
import { ResponsiveContainer, RadialBarChart, RadialBar, PolarAngleAxis } from "recharts"
import { Cpu, HardDrive, CpuIcon, ShieldAlert, CheckCircle2, XCircle } from "lucide-react"

interface SystemMetrics {
  cpuUsage: number
  ramTotal: number
  ramUsed: number
  ramUsagePercentage: number
  storageTotal: number
  storageUsed: number
  storageUsagePercentage: number
}

interface LoginAttemptLog {
  username: string
  ipAddress: string
  isSuccess: boolean
  attemptDate: string
}

interface LoginAttemptLogsPayload {
  loginAttempts: LoginAttemptLog[]
  totalElements: number
  totalPages: number
}

const AdminDashboard: React.FC = () => {
  const [metrics, setMetrics] = useState<SystemMetrics | null>(null)
  const [loginAttempts, setLoginAttempts] = useState<LoginAttemptLog[]>([])
  const [metricsLoading, setMetricsLoading] = useState(true)
  const [logsLoading, setLogsLoading] = useState(true)

  const fetchSystemMetrics = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/metrics/system-status`, { credentials: "include" })
      if (res.ok) {
        const data = await res.json()
        setMetrics(data)
      }
    } catch (err) {
      console.error("Failed to collect backend telemetry profiles", err)
    } finally {
      setMetricsLoading(false)
    }
  }

  const fetchSecurityLogs = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/security/login-attempts?page=0&size=5&sort=attemptDate,desc`, {
        credentials: "include"
      })
      if (res.ok) {
        const data: LoginAttemptLogsPayload = await res.json()
        setLoginAttempts(data.loginAttempts)
      }
    } catch (err) {
      console.error("Failed to pool system audit logs", err)
    } finally {
      setLogsLoading(false)
    }
  }

  // Effect manager tracking disjoint interval schedules
  useEffect(() => {
    fetchSystemMetrics()
    fetchSecurityLogs()

    const logsInterval = setInterval(fetchSecurityLogs, 2 * 1000)

    const metricsInterval = setInterval(fetchSystemMetrics, 2 * 1000)

    return () => {
      clearInterval(logsInterval)
      clearInterval(metricsInterval)
    }
  }, [])

  // Quick helper to package radial gauges values cleanly
  const formatChartData = (value: number, color: string) => [
    { name: "Usage", value: Math.round(value), fill: color }
  ]

  return (
    <div className="space-y-8 max-w-7xl mx-auto p-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">ECDD System Administration Dashboard</h1>
        <p className="text-sm text-gray-500">Real-time hardware status metrics and live cluster gateway authentications.</p>
      </div>

      {/* --- TELEMETRY HARDWARE METRIC CARDS GRID --- */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* CARD 1: CPU */}
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-gray-50 pb-3">
            <span className="text-sm font-semibold text-gray-500 flex items-center gap-2">
              <Cpu size={18} className="text-blue-600" /> CPU Core Load
            </span>
          </div>

          {metricsLoading || !metrics ? (
            <div className="h-32 flex items-center justify-center"><div className="h-6 w-6 animate-spin rounded-full border-2 border-gray-200 border-t-blue-600" /></div>
          ) : (
            <div className="flex items-center justify-between pt-2">
              <div className="h-28 w-28">
                <ResponsiveContainer width="100%" height="100%">
                  <RadialBarChart innerRadius="70%" outerRadius="100%" barSize={10} data={formatChartData(metrics.cpuUsage, "#2563eb")} startAngle={90} endAngle={-270}>
                    <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
                    <RadialBar background dataKey="value" cornerRadius={5} />
                  </RadialBarChart>
                </ResponsiveContainer>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-gray-900">{metrics.cpuUsage.toFixed(1)}%</div>
                <div className="text-xs text-gray-400 mt-1">Total active capacity allocated</div>
              </div>
            </div>
          )}
        </div>

        {/* CARD 2: RAM */}
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-gray-50 pb-3">
            <span className="text-sm font-semibold text-gray-500 flex items-center gap-2">
              <CpuIcon size={18} className="text-green-600" /> Heap RAM Memory
            </span>
          </div>

          {metricsLoading || !metrics ? (
            <div className="h-32 flex items-center justify-center"><div className="h-6 w-6 animate-spin rounded-full border-2 border-gray-200 border-t-green-600" /></div>
          ) : (
            <div className="flex items-center justify-between pt-2">
              <div className="h-28 w-28">
                <ResponsiveContainer width="100%" height="100%">
                  <RadialBarChart innerRadius="70%" outerRadius="100%" barSize={10} data={formatChartData(metrics.ramUsagePercentage, "#16a34a")} startAngle={90} endAngle={-270}>
                    <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
                    <RadialBar background dataKey="value" cornerRadius={5} />
                  </RadialBarChart>
                </ResponsiveContainer>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-gray-900">{metrics.ramUsagePercentage.toFixed(0)}%</div>
                <div className="text-xs text-gray-500 mt-1 font-medium">
                  {metrics.ramUsed.toFixed(2)} GB / {metrics.ramTotal.toFixed(1)} GB
                </div>
              </div>
            </div>
          )}
        </div>

        {/* CARD 3: STORAGE */}
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-gray-50 pb-3">
            <span className="text-sm font-semibold text-gray-500 flex items-center gap-2">
              <HardDrive size={18} className="text-purple-600" /> Disk Storage Space
            </span>
          </div>

          {metricsLoading || !metrics ? (
            <div className="h-32 flex items-center justify-center"><div className="h-6 w-6 animate-spin rounded-full border-2 border-gray-200 border-t-purple-600" /></div>
          ) : (
            <div className="flex items-center justify-between pt-2">
              <div className="h-28 w-28">
                <ResponsiveContainer width="100%" height="100%">
                  <RadialBarChart innerRadius="70%" outerRadius="100%" barSize={10} data={formatChartData(metrics.storageUsagePercentage, "#9333ea")} startAngle={90} endAngle={-270}>
                    <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
                    <RadialBar background dataKey="value" cornerRadius={5} />
                  </RadialBarChart>
                </ResponsiveContainer>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-gray-900">{metrics.storageUsagePercentage.toFixed(0)}%</div>
                <div className="text-xs text-gray-500 mt-1 font-medium">
                  {metrics.storageUsed.toFixed(1)} GB / {metrics.storageTotal.toFixed(0)} GB
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* --- LIVE SECURITY AUTH AUDIT BLOCK (5 SECOND POLL) --- */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-gray-100">
          <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
            <ShieldAlert className="text-amber-500" size={20} /> Live Cluster Security Gateway Monitor
          </h2>
        </div>

        {logsLoading ? (
          <div className="text-center py-6 text-sm text-gray-400">Streaming gateway access streams...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-gray-400 font-medium text-xs uppercase tracking-wider">
                  <th className="py-3 px-4">Operator Account</th>
                  <th className="py-3 px-4">IP Address Destination</th>
                  <th className="py-3 px-4">Verification Result</th>
                  <th className="py-3 px-4 text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {loginAttempts.map((attempt, index) => (
                  <tr key={index} className="hover:bg-gray-50/70 transition-colors">
                    <td className="py-3 px-4 font-semibold text-gray-800">{attempt.username}</td>
                    <td className="py-3 px-4 font-mono text-xs text-gray-500">{attempt.ipAddress}</td>
                    <td className="py-3 px-4">
                      {attempt.isSuccess ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-green-50 text-green-700 border border-green-100">
                          <CheckCircle2 size={12} /> Success
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-100">
                          <XCircle size={12} /> Access Denied
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right text-xs text-gray-400">
                      {new Date(attempt.attemptDate).toLocaleTimeString(undefined, {
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit",
                      })}
                    </td>
                  </tr>
                ))}
                {loginAttempts.length === 0 && (
                  <tr>
                    <td colSpan={4} className="text-center py-6 text-sm text-gray-400 italic">
                      No recent authentication logs registered.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default AdminDashboard;
