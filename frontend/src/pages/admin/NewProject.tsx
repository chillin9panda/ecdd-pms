import React, { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { organizationName } from "../../config/Constants"
import { ArrowLeft, PlusCircle } from "lucide-react"
import { toast } from "sonner"

const NewProject: React.FC = () => {
  const navigate = useNavigate()
  const [name, setName] = useState("")
  const [budget, setBudget] = useState("")
  const [location, setLocation] = useState("")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [beneficiaries, setBeneficiaries] = useState("")
  const [summary, setSummary] = useState("")
  const [description, setDescription] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    document.title = `${organizationName} | New Project`
  }, [])

  const canSubmit = name.trim().length > 0 && budget.trim().length > 0 && startDate && endDate

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!canSubmit) {
      toast.error("Please enter required project details")
      return
    }
    setIsSubmitting(true)
    try {
      toast.success("Project created successfully")
      setTimeout(() => {
        navigate("/admin/projects")
      }, 500)
    } catch (err) {
      toast.error("Unable to create project")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <PlusCircle className="h-10 w-10 text-blue-600" />
          <div>
            <h1 className="text-3xl font-bold text-gray-900">New Project</h1>
            <p className="text-sm text-gray-600 mt-1">
              Create a new project for your organization’s portfolio.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:border-gray-300 hover:bg-gray-50"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </button>
      </div>

      <form onSubmit={handleSave} className="grid gap-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="grid gap-4 md:grid-cols-2">
          <label className="space-y-2 text-sm font-medium text-gray-700">
            Project name *
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-700/20"
              placeholder="e.g. Community Health Drive"
              required
            />
          </label>
          <label className="space-y-2 text-sm font-medium text-gray-700">
            Budget *
            <input
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-700/20"
              placeholder="$15,000"
              required
            />
          </label>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <label className="space-y-2 text-sm font-medium text-gray-700">
            Start date *
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-700/20"
              required
            />
          </label>
          <label className="space-y-2 text-sm font-medium text-gray-700">
            End date *
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-700/20"
              required
            />
          </label>
          <label className="space-y-2 text-sm font-medium text-gray-700">
            Location
            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-700/20"
              placeholder="River Valley District"
            />
          </label>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <label className="space-y-2 text-sm font-medium text-gray-700">
            Beneficiaries
            <input
              type="number"
              value={beneficiaries}
              onChange={(e) => setBeneficiaries(e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-700/20"
              placeholder="150"
            />
          </label>
          <label className="space-y-2 text-sm font-medium text-gray-700">
            Summary
            <input
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-700/20"
              placeholder="Short project summary"
            />
          </label>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={5}
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-700/20"
            placeholder="Describe the project goals, beneficiaries, and expected impact."
          />
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => navigate("/admin/projects")}
            className="rounded-lg border border-gray-200 bg-white px-5 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!canSubmit || isSubmitting}
            className="rounded-lg bg-green-800 px-5 py-3 text-sm font-medium text-white hover:bg-green-900 disabled:opacity-60 transition"
          >
            {isSubmitting ? "Creating..." : "Create Project"}
          </button>
        </div>
      </form>
    </div>
  )
}

export default NewProject
