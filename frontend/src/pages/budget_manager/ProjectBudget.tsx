import React, { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { API_BASE_URL } from '../../config/api'
import {
  Plus,
  Building,
  TrendingUp,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  ArrowDownLeft,
  X,
  Briefcase,
  Trash2
} from 'lucide-react'
import { toast } from 'sonner'

// --- Interfaces & Types ---

type BudgetEntryType = 'Addition' | 'Deduction' | 'RETURN_TO_ORIGIN' | 'ASSIGN_TO_TASK'

interface Entry {
  id: string
  amount: number
  reason: string
  entryType: string
  createdDate: string
  createdBy: Array<Record<string, string>>
}

interface EntriesResponse {
  entries: Entry[]
  totalElements: number
  totalPages: number
}

interface TaskMinimal {
  id: string
  name: string
}

interface TasksMinimalResponse {
  projects: TaskMinimal[]
}

export default function ProjectBudget() {
  const { projectId } = useParams<{ projectId: string }>()

  // --- Core States ---
  const [availableCapital, setAvailableCapital] = useState<number>(0)
  const [totalCollectedFunds, setTotalCollectedFunds] = useState<number>(0)
  const [historyData, setHistoryData] = useState<EntriesResponse>({ entries: [], totalElements: 0, totalPages: 0 })
  const [currentPage, setCurrentPage] = useState<number>(0)
  const [pageSize] = useState<number>(25)
  const [isLoading, setIsLoading] = useState<boolean>(true)

  // --- Modal States ---
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false)
  const [entryType, setEntryType] = useState<BudgetEntryType>('Addition')
  const [amount, setAmount] = useState<string>('')
  const [reason, setReason] = useState<string>('')
  const [tasks, setTasks] = useState<TaskMinimal[]>([])
  const [selectedTaskId, setSelectedTaskId] = useState<string>('')
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false)

  // --- API Fetch Routines ---

  const fetchAvailableCapital = async () => {
    if (!projectId) return
    try {
      const response = await fetch(`${API_BASE_URL}/ProjectBudgetEntry/total/${projectId}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include'
      })
      if (response.ok) {
        const data = await response.json()
        setAvailableCapital(data)
      }
    } catch (error) {
      console.error('Error fetching project available capital:', error)
    }
  }

  const fetchTotalCollectedFunds = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/FundIncome/available`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include'
      })
      if (response.ok) {
        const data = await response.json()
        setTotalCollectedFunds(data)
      }
    } catch (error) {
      console.error('Error fetching global collected funds:', error)
    }
  }

  const fetchBudgetEntries = async (page: number) => {
    if (!projectId) return
    setIsLoading(true)
    try {
      const response = await fetch(`${API_BASE_URL}/ProjectBudgetEntry/entries/${projectId}?page=${page}&size=${pageSize}&sort=createdDate,desc`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include'
      })
      if (response.ok) {
        const data: EntriesResponse = await response.json()
        setHistoryData(data)
      }
    } catch (error) {
      console.error('Error fetching budget registry entries:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const fetchTasksMinimal = async () => {
    if (!projectId) return
    try {
      const response = await fetch(`${API_BASE_URL}/task/minimal/${projectId}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include'
      })
      if (response.ok) {
        const data: TasksMinimalResponse = await response.json()
        setTasks(data.projects || [])
      }
    } catch (error) {
      console.error('Error fetching tasks dropdown listing:', error)
    }
  }

  // --- Hook Synchronization ---

  useEffect(() => {
    fetchAvailableCapital()
    fetchTotalCollectedFunds()
    fetchBudgetEntries(currentPage)
  }, [projectId, currentPage])

  useEffect(() => {
    if (entryType === 'ASSIGN_TO_TASK' && tasks.length === 0) {
      fetchTasksMinimal()
    }
  }, [entryType])

  // Automatically sync task structural values inside text input field on change
  useEffect(() => {
    if (entryType === 'ASSIGN_TO_TASK' && selectedTaskId) {
      const targetTask = tasks.find(t => t.id === selectedTaskId)
      if (targetTask) {
        setReason(`Assigned to task ${targetTask.name}`)
      }
    }
  }, [selectedTaskId, entryType, tasks])

  // --- Form Action Operations ---
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!projectId || isSubmitting) return

    setIsSubmitting(true)

    let endpoint = `${API_BASE_URL}/ProjectBudgetEntry`

    let payload: Record<string, any> = {
      amount: parseFloat(amount),
      reason: reason,
      projectId: projectId
    }

    if (entryType === 'Addition') {
      endpoint += '/create'
    } else if (entryType === 'Deduction') {
      endpoint += '/deduct'
    } else if (entryType === 'RETURN_TO_ORIGIN') {
      endpoint += '/return'
    } else if (entryType === 'ASSIGN_TO_TASK') {
      endpoint += '/assignToTask'
      payload.taskId = selectedTaskId
    }

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        credentials: 'include'
      })

      const data = await response.json()

      if (response.ok) {

        toast.success(data.message || 'Budget entry processed successfully')

        setIsModalOpen(false)
        setAmount('')
        setReason('')
        setSelectedTaskId('')
        setEntryType('Addition')

        await fetchAvailableCapital()
        await fetchTotalCollectedFunds()
        await fetchBudgetEntries(currentPage)

      } else {
        toast.error(data.message || 'Failed to process budget entry')
      }

    } catch (error) {
      console.error('Failed processing administrative allocation query:', error)
      toast.error('Something went wrong while processing request')
    } finally {
      setIsSubmitting(false)
    }
  }

  // --- Formatting Helpers ---

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'ETB'
    }).format(val)
  }

  const parseUsername = (createdByList: Array<Record<string, string>>) => {
    if (!createdByList || createdByList.length < 2) return 'Unknown'
    const userMap = createdByList.find(m => m.username !== undefined)
    return userMap ? userMap.username : 'Unknown'
  }

  const formatReadableDate = (isoStr: string) => {
    if (!isoStr) return ''
    return new Date(isoStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })
  }

  return (
    <div className="min-h-screen bg-neutral-50 p-8 font-sans text-neutral-800">

      {/* Top Bar Context */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-neutral-900 tracking-tight">Project Expenditure</h1>
          <p className="text-neutral-500 mt-1">Overview of fiscal year operations and project allocations.</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-2 bg-emerald-800 hover:bg-emerald-900 text-white font-medium px-5 py-2.5 rounded-lg shadow-sm transition-colors self-start md:self-center text-sm"
        >
          <Plus className="w-4 h-4" />
          Add Budget Entry
        </button>
      </div>

      {/* Grid Summary Boards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Available Budget Unit */}
        <div className="lg:col-span-2 bg-emerald-700 p-6 rounded-2xl shadow-sm text-white flex justify-between items-start relative overflow-hidden">
          <div className="z-10">
            <span className="text-xs font-semibold text-emerald-100 tracking-wider uppercase block mb-3">Total Available Capital</span>
            <h2 className="text-4xl font-bold tracking-tight mb-6">{formatCurrency(availableCapital)}</h2>

          </div>
          <Building className="w-32 h-32 text-emerald-600/20 absolute right-4 bottom-2 pointer-events-none" />
        </div>

        {/* Global Total Context System Unit */}
        <div className="bg-white border border-neutral-200 p-6 rounded-2xl shadow-sm flex flex-col justify-between">
          <div>
            <span className="text-xs font-semibold text-neutral-400 tracking-wider uppercase block mb-2">Total System Available Budget</span>
            <h2 className="text-3xl font-bold text-neutral-900 tracking-tight">{formatCurrency(totalCollectedFunds)}</h2>
            <p className="text-neutral-400 text-xs mt-2">Aggregated capital balances across all registration fund streams</p>
          </div>
          <div className="mt-4 pt-4 border-t border-neutral-100 flex items-center gap-2 text-emerald-600 text-xs font-semibold">
            <TrendingUp className="w-4 h-4" />
            <span>Active Financial Horizon tracking</span>
          </div>
        </div>
      </div>

      {/* Grid Database Context Ledger Table */}
      <div className="bg-white border border-neutral-200 rounded-xl shadow-sm overflow-hidden">
        <div className="p-5 border-b border-neutral-100">
          <h3 className="text-base font-bold text-neutral-900">Budget History</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-neutral-50 border-b border-neutral-200 text-[11px] font-bold tracking-wider text-neutral-400 uppercase">
                <th className="py-3 px-6 w-20">Index</th>
                <th className="py-3 px-6">Description</th>
                <th className="py-3 px-6">Amount</th>
                <th className="py-3 px-6">Type</th>
                <th className="py-3 px-6">Created Date</th>
                <th className="py-3 px-6">Created By</th>
                <th className="py-3 px-6">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 text-sm text-neutral-600">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-neutral-400 text-xs font-medium">
                    Fetching budget logs...
                  </td>
                </tr>
              ) : historyData.entries.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-neutral-400 text-xs font-medium">
                    No transaction events processed.
                  </td>
                </tr>
              ) : (
                historyData.entries.map((entry, idx) => {
                  const isExpense = entry.entryType.toLowerCase().includes('deduct') || entry.entryType.toLowerCase().includes('task')
                  return (
                    <tr key={entry.id} className="hover:bg-neutral-50/40 transition-colors">
                      <td className="py-4 px-6 font-medium text-neutral-400">
                        {String((currentPage * pageSize) + idx + 1).padStart(3, '0')}
                      </td>
                      <td className="py-4 px-6">
                        <span className="font-semibold text-neutral-900 block max-w-sm truncate">{entry.reason}</span>
                      </td>
                      <td className="py-4 px-6">
                        <div className={`flex items-center gap-1.5 font-semibold ${isExpense ? 'text-red-600' : 'text-emerald-600'}`}>
                          {isExpense ? <ArrowDownLeft className="w-3.5 h-3.5" /> : <ArrowUpRight className="w-3.5 h-3.5" />}
                          <span>{formatCurrency(entry.amount)}</span>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${isExpense
                          ? 'bg-red-50 text-red-700 border-red-100'
                          : 'bg-emerald-50 text-emerald-700 border-emerald-100'
                          }`}>
                          {entry.entryType}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-neutral-500 text-xs">
                        {formatReadableDate(entry.createdDate)}
                      </td>
                      <td className="py-4 px-6">
                        <span className="font-medium text-neutral-800 text-xs">{parseUsername(entry.createdBy)}</span>
                      </td>
                      <td className="py-4 px-6">
                        <button
                          onClick={async () => {
                            try {

                              const response = await fetch(
                                `${API_BASE_URL}/ProjectBudgetEntry/delete/${entry.id}`,
                                {
                                  method: 'DELETE',
                                  credentials: 'include'
                                }
                              )

                              const data = await response.json()

                              if (response.ok) {

                                toast.success(data.message || 'Budget entry deleted successfully')

                                await fetchAvailableCapital()
                                await fetchTotalCollectedFunds()
                                await fetchBudgetEntries(currentPage)

                              } else {
                                toast.error(data.message || 'Failed to delete budget entry')
                              }

                            } catch (err) {
                              console.error('Error executing delete action operation request:', err)
                              toast.error('Something went wrong while deleting entry')
                            }
                          }}
                          className="text-neutral-300 hover:text-red-600 p-1 rounded hover:bg-red-50 transition-colors inline-flex items-center justify-center"
                          title="Delete transaction record"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footnotes Component Context Control */}
        {historyData.totalPages > 1 && (
          <div className="bg-neutral-50/50 border-t border-neutral-100 px-6 py-4 flex items-center justify-between">
            <div className="text-xs text-neutral-500 font-medium">
              Showing {(currentPage * pageSize) + 1}–{Math.min((currentPage + 1) * pageSize, historyData.totalElements)} of {historyData.totalElements} lines
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentPage(p => Math.max(0, p - 1))}
                disabled={currentPage === 0 || isLoading}
                className="p-1 border border-neutral-200 bg-white rounded-md text-neutral-500 disabled:opacity-50 transition-colors hover:bg-neutral-50"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              {Array.from({ length: historyData.totalPages }, (_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentPage(i)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md ${currentPage === i ? 'bg-emerald-800 text-white shadow-sm' : 'border border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50'
                    }`}
                >
                  {i + 1}
                </button>
              ))}
              <button
                onClick={() => setCurrentPage(p => Math.min(historyData.totalPages - 1, p + 1))}
                disabled={currentPage === historyData.totalPages - 1 || isLoading}
                className="p-1 border border-neutral-200 bg-white rounded-md text-neutral-500 disabled:opacity-50 transition-colors hover:bg-neutral-50"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* --- Allocation Operations Modal Entry Structure --- */}
      {
        isModalOpen && (
          <div className="fixed inset-0 bg-neutral-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-md border border-neutral-100 overflow-hidden animate-in fade-in zoom-in-95 duration-150">

              <div className="p-5 border-b border-neutral-100 flex items-center justify-between">
                <div className="flex items-center gap-2 text-emerald-900">
                  <Briefcase className="w-5 h-5" />
                  <h4 className="font-bold text-base">Process Budget Allocation</h4>
                </div>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="text-neutral-400 hover:text-neutral-600 p-1 rounded-md transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleFormSubmit} className="p-5 space-y-4">

                {/* Type Selection Dropdown Input */}
                <div>
                  <label className="block text-xs font-bold text-neutral-400 uppercase tracking-wider mb-1.5">Entry Target Action</label>
                  <select
                    value={entryType}
                    onChange={(e) => {
                      setEntryType(e.target.value as BudgetEntryType)
                      setReason('')
                      setSelectedTaskId('')
                    }}
                    className="w-full text-sm rounded-lg border border-neutral-200 bg-neutral-50 p-2.5 font-medium text-neutral-800 outline-none focus:border-emerald-600 focus:bg-white transition-colors"
                  >
                    <option value="Addition">Addition</option>
                    <option value="Deduction">Deduction</option>
                    <option value="RETURN_TO_ORIGIN">Return to Origin</option>
                    <option value="ASSIGN_TO_TASK">Assign to Task</option>
                  </select>
                </div>

                {/* Task Selection Contextual Field Block */}
                {entryType === 'ASSIGN_TO_TASK' && (
                  <div>
                    <label className="block text-xs font-bold text-neutral-400 uppercase tracking-wider mb-1.5">Target Task Selection</label>
                    <select
                      required
                      value={selectedTaskId}
                      onChange={(e) => setSelectedTaskId(e.target.value)}
                      className="w-full text-sm rounded-lg border border-neutral-200 bg-neutral-50 p-2.5 font-medium text-neutral-800 outline-none focus:border-emerald-600 focus:bg-white transition-colors"
                    >
                      <option value="" disabled>Choose target task project thread...</option>
                      {tasks.map(t => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Amount Variable Text Field */}
                <div>
                  <label className="block text-xs font-bold text-neutral-400 uppercase tracking-wider mb-1.5">Allocation Amount ($)</label>
                  <input
                    required
                    type="number"
                    step="any"
                    min="0"
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full text-sm rounded-lg border border-neutral-200 bg-neutral-50 p-2.5 font-medium text-neutral-800 outline-none focus:border-emerald-600 focus:bg-white transition-colors"
                  />
                </div>

                {/* Descriptive Explanatory Input Column field */}
                <div>
                  <label className="block text-xs font-bold text-neutral-400 uppercase tracking-wider mb-1.5">Allocation Context / Reason</label>
                  <textarea
                    required
                    rows={3}
                    placeholder={entryType === 'ASSIGN_TO_TASK' ? 'Auto-filled contextual task descriptor' : 'Provide detailed explanatory description tracking reason...'}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    className="w-full text-sm rounded-lg border border-neutral-200 bg-neutral-50 p-2.5 font-medium text-neutral-800 outline-none focus:border-emerald-600 focus:bg-white transition-colors resize-none"
                  />
                </div>

                {/* Operational Trigger Action row context buttons */}
                <div className="flex items-center justify-end gap-2 pt-2 border-t border-neutral-100 mt-4">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-neutral-500 hover:bg-neutral-50 rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-4 py-2 text-xs font-semibold bg-emerald-800 hover:bg-emerald-900 text-white rounded-lg transition-colors disabled:opacity-50"
                  >
                    {isSubmitting ? 'Processing Transaction...' : 'Commit Transaction'}
                  </button>
                </div>

              </form>
            </div>
          </div>
        )
      }

    </div >
  )
}
