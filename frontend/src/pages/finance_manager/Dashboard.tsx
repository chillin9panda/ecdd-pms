import React, { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { organizationName } from "../../config/Constants"
import { DollarSign, ClipboardCheck, Users, BarChart3, ArrowRight, Clock } from "lucide-react"

interface ManagerStats {
  totalBudget: number
  approvedRequests: number
  pendingApprovals: number
  teamAccounts: number
  approvalRate: number
}

const mockStats: ManagerStats = {
  totalBudget: 620000,
  approvedRequests: 34,
  pendingApprovals: 8,
  teamAccounts: 18,
  approvalRate: 81,
}

const Dashboard: React.FC = () => {
  const [stats] = useState<ManagerStats>(mockStats)
  const navigate = useNavigate()

  useEffect(() => {
    document.title = `${organizationName} | Finance Manager Dashboard`
  }, [])

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Finance Manager Dashboard</h1>
          <p className="text-sm text-gray-600 mt-2 max-w-2xl">
            Manage budgets, approvals, and financial oversight across projects.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate("/finance-manager/reports")}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-900 transition"
        >
          <BarChart3 size={18} />
          See Finance Reports
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-widest text-gray-500">Project Budget</p>
              <p className="mt-3 text-3xl font-bold text-gray-900">$620,000</p>
            </div>
            <div className="rounded-2xl bg-blue-50 p-3 text-blue-700">
              <DollarSign size={20} />
            </div>
          </div>
          <p className="mt-4 text-sm text-gray-500">Approved budget across active initiatives.</p>
        </div>

        <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-widest text-gray-500">Approved Requests</p>
              <p className="mt-3 text-3xl font-bold text-gray-900">{stats.approvedRequests}</p>
            </div>
            <div className="rounded-2xl bg-emerald-50 p-3 text-emerald-700">
              <ClipboardCheck size={20} />
            </div>
          </div>
          <p className="mt-4 text-sm text-gray-500">Requests processed in the current cycle.</p>
        </div>

        <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-widest text-gray-500">Pending Approvals</p>
              <p className="mt-3 text-3xl font-bold text-gray-900">{stats.pendingApprovals}</p>
            </div>
            <div className="rounded-2xl bg-amber-50 p-3 text-amber-700">
              <Clock size={20} />
            </div>
          </div>
          <p className="mt-4 text-sm text-gray-500">Awaiting manager authorization.</p>
        </div>

        <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-widest text-gray-500">Approval Rate</p>
              <p className="mt-3 text-3xl font-bold text-gray-900">{stats.approvalRate}%</p>
            </div>
            <div className="rounded-2xl bg-indigo-50 p-3 text-indigo-700">
              <Users size={20} />
            </div>
          </div>
          <p className="mt-4 text-sm text-gray-500">Percentage of financial requests approved.</p>
        </div>
      </div>

      <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Approval workflow</h2>
            <p className="mt-2 text-sm text-gray-500">Review and approve pending budget requests.</p>
          </div>
          <ArrowRight className="h-5 w-5 text-slate-400" />
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {[
            { title: "Review Requests", subtitle: "12 pending approvals" },
            { title: "Validate Budgets", subtitle: "Confirm allocations" },
            { title: "Release Payments", subtitle: "Coordinate with finance team" },
          ].map((item) => (
            <div key={item.title} className="rounded-3xl bg-slate-50 p-5">
              <p className="text-sm font-semibold text-gray-900">{item.title}</p>
              <p className="mt-2 text-sm text-gray-500">{item.subtitle}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Dashboard
