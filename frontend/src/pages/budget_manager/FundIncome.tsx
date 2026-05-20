import React, { useState, useEffect } from 'react'
import { Plus, Calendar, Coins, Landmark, DollarSign, FileText, CheckCircle, RefreshCw, X } from 'lucide-react'
import { API_BASE_URL } from '../../config/api'
import { toast } from 'sonner'

interface SourceMinimal {
  id: string
  name: string
  phoneNumber?: string
}

interface CurrencyMinimal {
  id: string
  name: string
  code: string
  symbol: string
}

interface MainFormState {
  fundSourceId: string
  amount: string
  currencyId: string
  receiveDate: string
  receiveTime: string
  remark: string
}

export default function CreateBudgetIncome() {
  const [form, setForm] = useState<MainFormState>({
    fundSourceId: '',
    amount: '',
    currencyId: '',
    receiveDate: '',
    receiveTime: '',
    remark: ''
  })

  // Dropdown data state
  const [sources, setSources] = useState<SourceMinimal[]>([])
  const [currencies, setCurrencies] = useState<CurrencyMinimal[]>([])

  // Loading & feedback states
  const [loading, setLoading] = useState(false)
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  // Modal visibility states
  const [isSourceModalOpen, setIsSourceModalOpen] = useState(false)
  const [isCurrencyModalOpen, setIsCurrencyModalOpen] = useState(false)

  // --- Fetch Dropdown Data ---
  const fetchDropdownData = async () => {
    try {
      const [sourcesRes, currenciesRes] = await Promise.all([
        fetch(`${API_BASE_URL}/FundSource/minimal`, { credentials: 'include' }),
        fetch(`${API_BASE_URL}/currency/minimal`, { credentials: 'include' })
      ])

      if (sourcesRes.ok) {
        const data = await sourcesRes.json()
        setSources(data.sourcesMinimal || [])
      }
      if (currenciesRes.ok) {
        const data = await currenciesRes.json()
        setCurrencies(data.currenciesMinimal || [])
      }
    } catch (err) {
      console.error('Failed to fetch dropdown options', err)
    }
  }

  useEffect(() => {
    fetchDropdownData()
  }, [])

  // --- Main Form Submission ---
  const handleMainSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.fundSourceId || !form.amount || !form.currencyId || !form.receiveDate || !form.receiveTime) {
      setStatusMsg({ type: 'error', text: 'All fields marked with an asterisk (*) are mandatory.' })
      return
    }

    setLoading(true)
    setStatusMsg(null)

    const recievedDate = `${form.receiveDate}T${form.receiveTime}:00`

    const payload = {
      fundSourceId: form.fundSourceId,
      amount: parseFloat(form.amount),
      currencyId: form.currencyId,
      remark: form.remark || null,
      recievedDate
    }

    try {
      const response = await fetch(`${API_BASE_URL}/FundIncome/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload)
      })

      if (response.ok) {
        toast.success("Income entry registered successfully!")
        setForm({
          fundSourceId: '',
          amount: '',
          currencyId: '',
          receiveDate: '',
          receiveTime: '',
          remark: ''
        })
      } else {
        setStatusMsg({ type: 'error', text: 'Failed to save transaction entry.' })
      }
    } catch (err) {
      setStatusMsg({ type: 'error', text: 'A network error occurred. Please try again.' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col justify-between font-sans antialiased">
      <main className="max-w-6xl w-full mx-auto p-6 grid grid-cols-1 md:grid-cols-3 gap-8 items-start my-auto">

        {/* Left Informational Panel */}
        <div className="md:col-span-1 space-y-6">
          <div>
            <span className="text-xs font-bold tracking-wider uppercase text-emerald-800/60 block mb-1">
              Finance Module
            </span>
            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 leading-tight">
              Register New <span className="text-emerald-700 block">Capital Inflow</span>
            </h1>
            <p className="mt-3 text-sm text-slate-600 leading-relaxed">
              Ensure precise documentation of corporate fund sources to maintain the integrity of the botanical executive portfolio.
            </p>
          </div>

          <div className="bg-white border-l-4 border-emerald-600 p-4 rounded-r-xl shadow-sm space-y-2">
            <div className="flex items-center gap-2 text-emerald-800 font-semibold text-sm">
              <CheckCircle className="w-4 h-4" />
              <span>Audit Compliance</span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              All fields marked with an asterisk (<span className="text-rose-500">*</span>) are mandatory under corporate fiscal policy constraints.
            </p>
          </div>

          {statusMsg && (
            <div className={`p-4 rounded-xl text-sm border ${statusMsg.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
              }`}>
              {statusMsg.text}
            </div>
          )}
        </div>

        {/* Right Form Card Panel */}
        <form onSubmit={handleMainSubmit} className="md:col-span-2 bg-white rounded-2xl border border-slate-200/80 shadow-sm p-8 space-y-6">

          {/* Fund Source Selection with inline + icon */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                Fund Source <span className="text-rose-500">*</span>
              </label>
              <button
                type="button"
                onClick={() => setIsSourceModalOpen(true)}
                className="inline-flex items-center justify-center p-1 rounded bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors"
                title="Add new fund source"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <div className="relative">
              <Landmark className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              <select
                value={form.fundSourceId}
                onChange={(e) => setForm({ ...form, fundSourceId: e.target.value })}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 appearance-none text-slate-700"
              >
                <option value="">Select origin of funds</option>
                {sources.map((src) => (
                  <option key={src.id} value={src.id}>
                    {src.name} {src.phoneNumber ? `(${src.phoneNumber})` : ''}
                  </option>
                ))}
              </select>
              <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none border-l-4 border-r-4 border-t-4 border-transparent border-t-slate-500 w-0 h-0" />
            </div>
          </div>

          {/* Amount & Currency Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Amount <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 font-mono text-slate-700"
                />
              </div>
            </div>

            {/* Currency with inline + icon */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                  Currency <span className="text-rose-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={() => setIsCurrencyModalOpen(true)}
                  className="inline-flex items-center justify-center p-1 rounded bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors"
                  title="Add new currency"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <div className="relative">
                <Coins className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                <select
                  value={form.currencyId}
                  onChange={(e) => setForm({ ...form, currencyId: e.target.value })}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 appearance-none text-slate-700"
                >
                  <option value="">Select currency context</option>
                  {currencies.map((curr) => (
                    <option key={curr.id} value={curr.id}>
                      {curr.code} - {curr.name} ({curr.symbol})
                    </option>
                  ))}
                </select>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none border-l-4 border-r-4 border-t-4 border-transparent border-t-slate-500 w-0 h-0" />
              </div>
            </div>
          </div>

          {/* Receive Date & Time Inputs */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Receive Date & Time <span className="text-rose-500">*</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                <input
                  type="date"
                  value={form.receiveDate}
                  onChange={(e) => setForm({ ...form, receiveDate: e.target.value })}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 text-slate-700"
                />
              </div>
              <div className="relative">
                <input
                  type="time"
                  value={form.receiveTime}
                  onChange={(e) => setForm({ ...form, receiveTime: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 text-slate-700"
                />
              </div>
            </div>
          </div>

          {/* Remark / Additional Context */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Remark
            </label>
            <div className="relative">
              <FileText className="absolute left-3 top-3 w-4 h-4 text-slate-400 pointer-events-none" />
              <textarea
                rows={3}
                placeholder="Additional contextual details regarding this inflow..."
                value={form.remark}
                onChange={(e) => setForm({ ...form, remark: e.target.value })}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 text-slate-700 resize-none"
              />
            </div>
          </div>

          {/* Form Trigger Buttons */}
          <div className="flex items-center justify-end gap-4 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setForm({ fundSourceId: '', amount: '', currencyId: '', receiveDate: '', receiveTime: '', remark: '' })}
              className="px-5 py-2 text-sm font-semibold text-slate-500 hover:text-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-emerald-800 hover:bg-emerald-900 text-white font-medium text-sm rounded-lg shadow-sm transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {loading && <RefreshCw className="w-4 h-4 animate-spin" />}
              Save Income
            </button>
          </div>
        </form>
      </main>

      {/* --- Modals Render Layers --- */}
      <AddSourceModal
        isOpen={isSourceModalOpen}
        onClose={() => setIsSourceModalOpen(false)}
        onSuccess={fetchDropdownData}
      />
      <AddCurrencyModal
        isOpen={isCurrencyModalOpen}
        onClose={() => setIsCurrencyModalOpen(false)}
        onSuccess={fetchDropdownData}
      />
    </div>
  )
}

// --- Subcomponent: Add Fund Source Modal ---
interface ModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

function AddSourceModal({ isOpen, onClose, onSuccess }: ModalProps) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name || !description) {
      setError('Name and Description are required.')
      return
    }

    setLoading(true)
    setError('')

    try {
      const response = await fetch(`${API_BASE_URL}/FundSource/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ name, description, phoneNumber: phoneNumber || null, email: email || null })
      })

      if (response.ok) {
        toast.success("New fund source created successfully!")
        onSuccess()
        onClose()
        setName('')
        setDescription('')
        setPhoneNumber('')
        setEmail('')
      } else {
        setError('Failed to create fund source setup.')
      }
    } catch (err) {
      setError('A connection problem occurred.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 bg-slate-50/50">
          <h3 className="font-bold text-slate-800 text-sm tracking-wide uppercase">Add Fund Source</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X className="w-4 h-4" /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && <p className="text-xs text-rose-600 bg-rose-50 p-2.5 rounded-lg border border-rose-100">{error}</p>}

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Name *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-slate-200 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 text-slate-700"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Description *</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border border-slate-200 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 text-slate-700"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Phone Number</label>
            <input
              type="text"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              className="w-full border border-slate-200 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 text-slate-700"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-slate-200 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 text-slate-700"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800">Cancel</button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-1.5 bg-emerald-800 text-white rounded-lg text-xs font-semibold hover:bg-emerald-900 disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save Source'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// --- Subcomponent: Add Currency Modal ---
function AddCurrencyModal({ isOpen, onClose, onSuccess }: ModalProps) {
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [country, setCountry] = useState('')
  const [symbol, setSymbol] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name || !code || !country) {
      setError('Name, Code, and Country parameters are required.')
      return
    }

    setLoading(true)
    setError('')

    try {
      const response = await fetch(`${API_BASE_URL}/currency/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ name, code, country, symbol: symbol || null })
      })

      if (response.ok) {
        toast.success("New Currency added successfully!")
        onSuccess()
        onClose()
        setName('')
        setCode('')
        setCountry('')
        setSymbol('')
      } else {
        setError('Failed to setup alternative currency context.')
      }
    } catch (err) {
      setError('A connection problem occurred.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 bg-slate-50/50">
          <h3 className="font-bold text-slate-800 text-sm tracking-wide uppercase">Add Currency Profile</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X className="w-4 h-4" /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && <p className="text-xs text-rose-600 bg-rose-50 p-2.5 rounded-lg border border-rose-100">{error}</p>}

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Currency Name *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-slate-200 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 text-slate-700"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">ISO Code *</label>
            <input
              type="text"
              placeholder="e.g. USD"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="w-full border border-slate-200 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 uppercase font-mono text-slate-700"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Country *</label>
            <input
              type="text"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="w-full border border-slate-200 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 text-slate-700"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Symbol</label>
            <input
              type="text"
              placeholder="e.g. $"
              value={symbol}
              onChange={(e) => setSymbol(e.target.value)}
              className="w-full border border-slate-200 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 text-slate-700"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800">Cancel</button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-1.5 bg-emerald-800 text-white rounded-lg text-xs font-semibold hover:bg-emerald-900 disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save Currency'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
