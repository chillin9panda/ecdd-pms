import React, { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { organizationName } from "../../config/Constants"
import { ArrowLeft, BarChart3, Users, TrendingUp, Calendar } from "lucide-react"
import { toast } from "sonner"

interface ReportData {
  title: string
  description: string
  icon: React.ReactNode
  metrics: { label: string; value: string }[]
  actionLabel: string
}

const Reports: React.FC = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    document.title = `${organizationName} | Reports`
  }, [])

  const reports: ReportData[] = [
    {
      title: "Employee Statistics",
      description: "Total employees, active/inactive status, and workforce distribution",
      icon: <Users className="h-6 w-6 text-blue-600" />,
      metrics: [
        { label: "Total Employees", value: "150" },
        { label: "Active", value: "145" },
        { label: "Inactive", value: "5" },
      ],
      actionLabel: "View Full Report",
    },
    {
      title: "Project Performance",
      description: "Project status, completion rates, and team productivity metrics",
      icon: <TrendingUp className="h-6 w-6 text-green-600" />,
      metrics: [
        { label: "Active Projects", value: "12" },
        { label: "Completed", value: "38" },
        { label: "Avg Completion Rate", value: "87%" },
      ],
      actionLabel: "View Full Report",
    },
    {
      title: "System Activity",
      description: "User login patterns, system performance, and access logs",
      icon: <BarChart3 className="h-6 w-6 text-purple-600" />,
      metrics: [
        { label: "Login Attempts", value: "1,240" },
        { label: "Failed Logins", value: "12" },
        { label: "Avg Session", value: "45 min" },
      ],
      actionLabel: "View Full Report",
    },
    {
      title: "Financial Overview",
      description: "Budget allocation, spending patterns, and financial health",
      icon: <Calendar className="h-6 w-6 text-orange-600" />,
      metrics: [
        { label: "Total Budget", value: "$500K" },
        { label: "Spent", value: "$320K" },
        { label: "Remaining", value: "$180K" },
      ],
      actionLabel: "View Full Report",
    },
  ]

  const handleGenerateReport = (reportTitle: string) => {
    setLoading(true)
    try {
      toast.success(`Generating ${reportTitle} report...`)
      setTimeout(() => {
        toast.success(`${reportTitle} report ready for download`)
        setLoading(false)
      }, 2000)
    } catch {
      toast.error("Failed to generate report")
      setLoading(false)
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Reports & Analytics</h1>
          <p className="text-sm text-gray-600 mt-1">
            Access comprehensive reports on system performance, employee data, and organizational metrics.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:border-gray-300 hover:bg-gray-50"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {reports.map((report, index) => (
          <div key={index} className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-start gap-3">
                <div className="mt-1">{report.icon}</div>
                <div>
                  <h3 className="font-semibold text-gray-900">{report.title}</h3>
                  <p className="text-sm text-gray-600 mt-1">{report.description}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 my-6 p-4 bg-gray-50 rounded-lg">
              {report.metrics.map((metric, i) => (
                <div key={i} className="text-center">
                  <p className="text-xs text-gray-600 uppercase font-semibold tracking-widest">{metric.label}</p>
                  <p className="text-lg font-bold text-gray-900 mt-1">{metric.value}</p>
                </div>
              ))}
            </div>

            <button
              onClick={() => handleGenerateReport(report.title)}
              disabled={loading}
              className="w-full px-4 py-2.5 bg-green-800 text-white rounded-lg hover:bg-green-900 disabled:opacity-60 font-medium transition"
            >
              {loading ? "Generating..." : report.actionLabel}
            </button>
          </div>
        ))}
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
        <h3 className="font-semibold text-blue-900 mb-2">Export Options</h3>
        <p className="text-sm text-blue-800 mb-4">
          Generate and download comprehensive reports in PDF or Excel format for offline viewing and sharing.
        </p>
        <div className="flex gap-3">
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">
            Export as PDF
          </button>
          <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium">
            Export as Excel
          </button>
        </div>
      </div>
    </div>
  )
}

export default Reports
