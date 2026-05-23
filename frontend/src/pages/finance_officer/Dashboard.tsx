import React, { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { organizationName } from "../../config/Constants"
import { DollarSign, Briefcase, CheckCircle2, Clock, TrendingUp, FileText, ArrowRight } from "lucide-react"

interface FinanceStats {
  totalExpenditure: number
  pendingApprovals: number
  approvedBudget: number
  budgetUtilization: number
  monthlyVariance: number
}

const mockStats: FinanceStats = {
  totalExpenditure: 298400,
  pendingApprovals: 12,
  approvedBudget: 520000,
  budgetUtilization: 57,
  monthlyVariance: 8.4,
}

const Dashboard: React.FC = () => {
  const [stats] = useState<FinanceStats>(mockStats)
  const navigate = useNavigate()

  useEffect(() => {
    document.title = `${organizationName} | Finance Dashboard`
  }, [])

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(value)

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Finance Officer Dashboard</h1>
          <p className="text-sm text-gray-600 mt-2 max-w-2xl">
            Review budgets, approvals, and spend status for your assigned projects.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate("/finance-officer/reports")}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-900 transition"
        >
          <FileText size={18} />
          View Reports
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-gray-500">Total Expenditure</p>
              <p className="mt-3 text-3xl font-bold text-gray-900">{formatCurrency(stats.totalExpenditure)}</p>
            </div>
            <div className="rounded-2xl bg-green-50 p-3 text-green-700">
              <DollarSign size={20} />
            </div>
          </div>
          <p className="mt-4 text-sm text-gray-500">
            Spend tracked across active project budgets.
          </p>
        </div>

        <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-gray-500">Pending Approvals</p>
              <p className="mt-3 text-3xl font-bold text-gray-900">{stats.pendingApprovals}</p>
            </div>
            <div className="rounded-2xl bg-amber-50 p-3 text-amber-700">
              <Clock size={20} />
            </div>
          </div>
          <p className="mt-4 text-sm text-gray-500">
            Requests awaiting authorization from finance and procurement.
          </p>
        </div>

        <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-gray-500">Approved Budget</p>
              <p className="mt-3 text-3xl font-bold text-gray-900">{formatCurrency(stats.approvedBudget)}</p>
            </div>
            <div className="rounded-2xl bg-blue-50 p-3 text-blue-700">
              <Briefcase size={20} />
            </div>
          </div>
          <p className="mt-4 text-sm text-gray-500">Budget funding approved for current cycle.</p>
        </div>

        <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-gray-500">Budget Utilization</p>
              <p className="mt-3 text-3xl font-bold text-gray-900">{stats.budgetUtilization}%</p>
            </div>
            <div className="rounded-2xl bg-indigo-50 p-3 text-indigo-700">
              <TrendingUp size={20} />
            </div>
          </div>
          <p className="mt-4 text-sm text-gray-500">Current spend versus approved allocations.</p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Approval Insight</h2>
              <p className="mt-2 text-sm text-gray-500">Track what needs review this week.</p>
            </div>
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          </div>
          <div className="mt-6 space-y-4">
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-sm font-semibold text-gray-900">Pending procurement requests</p>
              <p className="mt-2 text-sm text-gray-600">8 items require senior approval.</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-sm font-semibold text-gray-900">Cash flow variance</p>
              <p className="mt-2 text-sm text-gray-600">+{stats.monthlyVariance}% compared to last month.</p>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Quick Actions</h2>
              <p className="mt-2 text-sm text-gray-500">Jump to core finance workflows.</p>
            </div>
            <ArrowRight className="h-5 w-5 text-slate-400" />
          </div>

          <div className="mt-6 grid gap-3">
            <button
              type="button"
              onClick={() => navigate("/finance-officer/reports")}
              className="w-full rounded-2xl border border-gray-200 bg-emerald-50 px-4 py-3 text-left text-sm font-semibold text-emerald-900 hover:bg-emerald-100 transition"
            >
              Review Financial Reports
            </button>
            <button
              type="button"
              className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-left text-sm font-semibold text-gray-900 hover:bg-gray-50 transition"
            >
              Approve Budget Requests
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
