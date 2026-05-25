import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  Calendar,
  Tag
} from 'lucide-react'
import Select, { type StylesConfig } from 'react-select'
import { API_BASE_URL } from '../../config/api'

interface StatusOption {
  value: string
  label: string
}

const statusOptions: StatusOption[] = [
  { value: 'Active', label: 'Active' },
  { value: 'Planned', label: 'Planned' },
]

interface ProjectFormData {
  name: string
  description: string
  scope: string
  startDate: string
  deadline: string
  projectStatus: string
}

function NewProject() {
  const navigate = useNavigate()
  const location = useLocation()
  const rolePath = location.pathname.split('/')[1]

  const [formData, setFormData] = useState<ProjectFormData>({
    name: '',
    description: '',
    scope: '',
    startDate: '',
    deadline: '',
    projectStatus: ''
  })

  const [loading, setLoading] = useState(false)

  const customSelectStyles: StylesConfig<StatusOption, false> = {
    control: (base) => ({
      ...base,
      backgroundColor: '#e2e4e2',
      border: 'none',
      borderRadius: '0.125rem',
      padding: '2px',
      boxShadow: 'none',
      '&:hover': { backgroundColor: '#cbd5e1' }
    }),
    option: (base, state) => ({
      ...base,
      backgroundColor: state.isSelected ? '#064e3b' : state.isFocused ? '#f1f3f1' : 'white',
      color: state.isSelected ? 'white' : '#334155',
      cursor: 'pointer'
    }),
    indicatorSeparator: () => ({ display: 'none' }),
    dropdownIndicator: (base) => ({
      ...base,
      color: '#475569'
    })
  }

  const [dateErrors, setDateErrors] = useState<{ startDate?: string; deadline?: string }>({})

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    // Clear previous tracking states
    setDateErrors({})
    let hasDateError = false
    const errors: { startDate?: string; deadline?: string } = {}

    const now = new Date()
    const start = formData.startDate ? new Date(formData.startDate) : null
    const limit = formData.deadline ? new Date(formData.deadline) : null

    // 1. Project start date cannot be before today
    if (start && start < now) {
      errors.startDate = "Start date cannot set chronologically behind current time."
      hasDateError = true

      setLoading(false)
    }

    // 2. Deadline cannot be before today
    if (limit && limit < now) {
      errors.deadline = "Target timeline deadline cannot expire before today."
      hasDateError = true
      setLoading(false)
    }

    // 3. Start date cannot be after deadline
    if (start && limit && start > limit) {
      errors.startDate = "Start sequence cannot be initialized after scheduled deadline."
      hasDateError = true
      setLoading(false)
    }

    if (hasDateError) {
      setDateErrors(errors)
      setLoading(false)
      return // Halt form tracking gateway submission
    }

    try {
      const response = await fetch(`${API_BASE_URL}/project/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          ...formData,
          startDate: formData.startDate ? new Date(formData.startDate).toISOString() : null,
          deadline: formData.deadline ? new Date(formData.deadline).toISOString() : null,
        })
      })

      if (response.ok) {
        const data = await response.json()
        navigate(`/${rolePath}/project/${data.projectId}`)
      } else {
        const errorData = await response.json()
        console.error('Submission failed:', errorData)
        alert('Failed to create project. Please check required fields.')
      }
    } catch (error) {
      console.error('Error connecting to server:', error)
    } finally {
      setLoading(false)
    }
  }
  const currentDateTimeString = new Date(new Date().getTime() - new Date().getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);

  return (
    <div className="min-h-screen bg-[#f3f5f3] p-12 font-sans text-slate-800">
      <div className="max-w-4xl mx-auto">
        {/* Header Section */}
        <div className="mb-10">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-px bg-slate-400"></div>
            <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-emerald-800">
              Project Intake
            </span>
          </div>
          <h1 className="text-4xl font-bold text-slate-900 mb-4 tracking-tight">
            Initiate New Project
          </h1>
          <p className="text-slate-500 max-w-2xl leading-relaxed text-[15px]">
            Define the strategic parameters for the upcoming organizational initiative.
          </p>
        </div>

        {/* Main Form Card */}
        <div className="bg-white rounded-sm shadow-sm p-10 border border-slate-100">
          <form className="space-y-10" onSubmit={handleSubmit}>
            {/* Project Name */}
            <div className="space-y-3">
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                Project Name <span className="text-red-500">*</span>
              </label>
              <div className="relative border-b border-slate-200 pb-2 flex items-center gap-3 focus-within:border-emerald-600 transition-colors">
                <Tag size={18} className="text-slate-300" />
                <input
                  required
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g., Q4 Operational Refinement"
                  className="w-full text-xl outline-none placeholder:text-slate-200 text-slate-700 bg-transparent"
                />
              </div>
            </div>

            {/* Description */}
            <div className="space-y-3">
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                Description <span className="text-red-500">*</span>
              </label>
              <textarea
                required
                name="description"
                rows={4}
                value={formData.description}
                onChange={handleChange}
                placeholder="Detail the strategic objectives..."
                className="w-full bg-[#f9faf9] p-4 rounded text-[14px] outline-none focus:ring-1 focus:ring-emerald-200 resize-none placeholder:text-slate-300"
              />
            </div>

            {/* Scope */}
            <div className="space-y-3">
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                Scope <span className="text-red-500">*</span>
              </label>
              <div className="border-l-4 border-[#064e3b]">
                <textarea
                  required
                  name="scope"
                  rows={3}
                  value={formData.scope}
                  onChange={handleChange}
                  placeholder="Define boundaries..."
                  className="w-full bg-[#f9faf9] p-4 text-[14px] outline-none focus:ring-1 focus:ring-emerald-100 resize-none placeholder:text-slate-300"
                />
              </div>
            </div>

            {/* Date Grid */}
            <div className="grid grid-cols-2 gap-8">
              <div className="space-y-3">
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Start Date</label>
                <div className={`relative bg-[#ecedec] flex items-center text-slate-700 text-sm border rounded-none ${dateErrors.startDate ? 'border-rose-300 bg-rose-50/30' : 'border-transparent'
                  }`}>
                  <div className="relative bg-[#ecedec] rounded flex items-center text-slate-500 text-sm">
                    <Calendar size={18} className="absolute left-3.5 text-emerald-800 pointer-events-none" />
                    <input
                      id="startDate"
                      type="datetime-local"
                      name="startDate"
                      value={formData.startDate}
                      min={currentDateTimeString}
                      onChange={handleChange}
                      className="w-full bg-transparent p-3.5 pl-12 outline-none appearance-none cursor-pointer"
                    />
                  </div>
                  {dateErrors.startDate && (
                    <p className="text-xs text-rose-600 font-medium ml-1 mt-1" role="alert">
                      {dateErrors.startDate}
                    </p>
                  )}
                </div>
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Deadline</label>
                <div className={`relative bg-[#ecedec] flex items-center text-slate-700 text-sm border rounded-none ${dateErrors.deadline ? 'border-rose-300 bg-rose-50/30' : 'border-transparent'
                  }`}>
                  <div className="relative bg-[#ecedec] rounded flex items-center text-slate-500 text-sm">
                    <Calendar size={18} className="absolute left-3.5 text-red-700 pointer-events-none" />
                    <input
                      type="datetime-local"
                      name="deadline"
                      value={formData.deadline}
                      min={currentDateTimeString}
                      onChange={handleChange}
                      className="w-full bg-transparent p-3.5 pl-12 outline-none appearance-none cursor-pointer"
                    />
                  </div>
                  {dateErrors.deadline && (
                    <p className="text-xs text-rose-600 font-medium ml-1 mt-1" role="alert">
                      {dateErrors.deadline}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Selection Grid */}
            <div className="grid grid-cols-2 gap-8">
              <div className="space-y-3">
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                  Project Status <span className="text-red-500">*</span>
                </label>
                <Select<StatusOption>
                  instanceId="status-select"
                  options={statusOptions}
                  placeholder="Search status..."
                  styles={customSelectStyles}
                  isSearchable={true}
                  onChange={(option) => {
                    setFormData(prev => ({ ...prev, projectStatus: option?.value || '' }))
                  }}
                  value={statusOptions.find(opt => opt.value === formData.projectStatus) || null}
                />
                {/* Hidden input for HTML validation */}
                <input
                  tabIndex={-1}
                  autoComplete="off"
                  style={{ opacity: 0, height: 0, width: 0, position: 'absolute' }}
                  value={formData.projectStatus}
                  required
                  readOnly
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end items-center gap-10 pt-6">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="text-xs font-bold uppercase tracking-widest text-slate-400 hover:text-slate-600 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="bg-[#064e3b] text-white px-12 py-3.5 rounded-sm font-bold text-sm shadow-lg shadow-emerald-900/20 hover:bg-emerald-900 transition-all active:scale-[0.98] disabled:opacity-70"
              >
                {loading ? 'Creating...' : 'Create Project'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default NewProject
