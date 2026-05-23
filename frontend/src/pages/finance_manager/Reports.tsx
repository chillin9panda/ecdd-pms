import React, { useEffect } from "react"
import { organizationName } from "../../config/Constants"
import { DollarSign, BarChart3, Layers, ArrowRight } from "lucide-react"

const Reports: React.FC = () => {
  useEffect(() => {
    document.title = `${organizationName} | Finance Manager Reports`
  }, [])

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Finance Manager Reports</h1>
          <p className="text-sm text-gray-600 mt-2 max-w-2xl">
            Monitor approved budgets, spending forecasts, and financial summary trends.
          </p>
        </div>
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-slate-800 transition"
        >
          <DollarSign size={18} /> Export Report
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-widest text-gray-500">Total Budget</p>
              <p className="mt-3 text-2xl font-bold text-gray-900">$620,000</p>
            </div>
            <DollarSign className="h-5 w-5 text-emerald-700" />
          </div>
          <p className="mt-4 text-sm text-gray-500">Budget allocations approved for the quarter.</p>
        </div>

        <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-widest text-gray-500">Actual Spend</p>
              <p className="mt-3 text-2xl font-bold text-gray-900">$342,000</p>
            </div>
            <Layers className="h-5 w-5 text-slate-700" />
          </div>
          <p className="mt-4 text-sm text-gray-500">Expenditure recorded against current budgets.</p>
        </div>

        <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-widest text-gray-500">Forecast Variance</p>
              <p className="mt-3 text-2xl font-bold text-gray-900">+9.2%</p>
            </div>
            <BarChart3 className="h-5 w-5 text-blue-700" />
          </div>
          <p className="mt-4 text-sm text-gray-500">Variance between projected and actual spend.</p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Allocation Breakdown</h2>
            <ArrowRight className="h-5 w-5 text-slate-400" />
          </div>
          <div className="mt-6 grid gap-3">
            {[
              { label: "Operations", value: "$168,000" },
              { label: "Procurement", value: "$94,000" },
              { label: "Support", value: "$80,000" },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between rounded-2xl bg-slate-50 p-4">
                <span className="text-sm font-medium text-gray-700">{item.label}</span>
                <span className="text-sm font-semibold text-gray-900">{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Financial Health</h2>
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase text-emerald-700">On track</span>
          </div>
          <div className="mt-6 space-y-4">
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-sm font-medium text-gray-900">Budget Coverage</p>
              <p className="mt-2 text-sm text-gray-600">90% of planned projects covered by funding.</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-sm font-medium text-gray-900">Reporting Status</p>
              <p className="mt-2 text-sm text-gray-600">All active projects have submitted financial updates.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Reports
