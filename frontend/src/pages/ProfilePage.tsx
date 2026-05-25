import React, { useState, useEffect } from 'react'
import { User, Shield, Calendar, Info, UserCheck, Lock, Edit3, Eye, EyeOff, X, Loader2 } from 'lucide-react'
import { API_BASE_URL } from '../config/api'
import { toast } from 'sonner'

interface UserDetail {
  id: string
  employee: Array<Record<string, string>> | null
  username: string
  isBlocked: boolean
  blockReason: string | null
  createdDate: string
  createdBy: Array<Record<string, string>> | null
  blockedDate: string | null
  blockedBy: Array<Record<string, string>> | null
}

export default function UserProfile() {
  const [user, setUser] = useState<UserDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Modal visibility toggles
  const [isUsernameModalOpen, setIsUsernameModalOpen] = useState(false)
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false)

  // Fetch initial profile details
  const fetchProfileDetails = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/user/logged-in-detail`, { credentials: 'include' })
      if (!response.ok) throw new Error('Could not fetch user profile details')
      const data = await response.json()
      setUser(data)
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProfileDetails()
  }, [])

  const getEmployeeField = (key: string): string => {
    if (!user?.employee) return 'N/A'
    const found = user.employee.find(map => key in map)
    return found ? found[key] : 'N/A'
  }

  const getCreatedByField = (key: string): string => {
    if (!user?.createdBy) return 'System / Auto'
    const found = user.createdBy.find(map => key in map)
    return found ? found[key] : 'System'
  }

  // Format timestamp readability
  const formatTimestamp = (isoString?: string) => {
    if (!isoString) return 'N/A'
    const dateObj = new Date(isoString)
    return dateObj.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }) + ' at ' + dateObj.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-8 h-8 text-emerald-700 animate-spin" />
      </div>
    )
  }

  if (error || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-xl max-w-md w-full text-center">
          <p className="font-semibold">Profile Loading Failed</p>
          <p className="text-xs mt-1 text-rose-600">{error || 'User profile target could not be compiled.'}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-800 antialiased font-sans p-6 md:p-12">
      <div className="max-w-4xl mx-auto space-y-8">

        {/* Profile Header Header Layout */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 bg-white p-6 rounded-2xl border border-slate-200/60 shadow-sm">
          <div className="w-24 h-24 rounded-2xl bg-emerald-800 flex items-center justify-center text-white shadow-inner shrink-0">
            <User className="w-12 h-12 stroke-[1.5]" />
          </div>
          <div className="text-center sm:text-left space-y-1.5 grow">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <span className="px-2.5 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase bg-emerald-50 text-emerald-800 border border-emerald-200/50">
                Executive Access
              </span>
              {user.isBlocked && (
                <span className="px-2.5 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase bg-rose-50 text-rose-700 border border-rose-200/50">
                  Account Blocked
                </span>
              )}
            </div>
            <h1 className="text-2xl font-bold text-slate-900">{getEmployeeField('name')}</h1>
            <p className="text-sm font-mono text-slate-500">@{user.username}</p>
          </div>
        </div>

        {/* Form Metric / Detail Blocks Grid */}
        <div className="space-y-6">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
              <Info className="w-4 h-4 text-slate-400" /> Personal Information
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-white p-4 rounded-xl border border-slate-200/60 shadow-sm space-y-1">
                <span className="text-[10px] font-bold tracking-wider uppercase text-slate-400 block">Full Name</span>
                <span className="text-sm font-semibold text-slate-700">{getEmployeeField('name')}</span>
              </div>
              <div className="bg-white p-4 rounded-xl border border-slate-200/60 shadow-sm space-y-1">
                <span className="text-[10px] font-bold tracking-wider uppercase text-slate-400 block">Account Identifier</span>
                <span className="text-sm font-mono text-slate-600">{user.id}</span>
              </div>
            </div>
          </div>

          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
              <Shield className="w-4 h-4 text-slate-400" /> Audit Information
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-white p-4 rounded-xl border border-slate-200/60 shadow-sm space-y-1">
                <span className="text-[10px] font-bold tracking-wider uppercase text-slate-400 block">Created Date</span>
                <span className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" /> {formatTimestamp(user.createdDate)}
                </span>
              </div>
              <div className="bg-white p-4 rounded-xl border border-slate-200/60 shadow-sm space-y-1">
                <span className="text-[10px] font-bold tracking-wider uppercase text-slate-400 block">Created By</span>
                <span className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                  <UserCheck className="w-3.5 h-3.5 text-slate-400" /> {getCreatedByField('username')}
                </span>
              </div>
            </div>

            {user.isBlocked && (
              <div className="mt-4 bg-rose-50/50 border border-rose-100 p-4 rounded-xl space-y-1 text-xs">
                <span className="font-bold text-rose-800 block uppercase tracking-wider text-[10px]">Suspension Context</span>
                <p className="text-rose-700 font-medium">Reason: {user.blockReason || 'No specific metadata flagged'}</p>
                {user.blockedDate && <p className="text-slate-500 mt-0.5">Timestamp: {formatTimestamp(user.blockedDate)}</p>}
              </div>
            )}
          </div>

          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
              <Lock className="w-4 h-4 text-slate-400" /> Account Management
            </h2>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => setIsUsernameModalOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-wider bg-white hover:bg-slate-50 text-slate-700 rounded-xl border border-slate-200 shadow-sm transition-colors"
              >
                <Edit3 className="w-3.5 h-3.5" /> Change Username
              </button>
              <button
                type="button"
                onClick={() => setIsPasswordModalOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-wider bg-emerald-850 hover:bg-emerald-900 bg-emerald-800 text-white rounded-xl shadow-sm transition-colors"
              >
                <Lock className="w-3.5 h-3.5" /> Change Password
              </button>
            </div>
          </div>
        </div>

      </div>

      {/* --- Dynamic Actions Overlay Layers --- */}
      <ChangeUsernameModal
        isOpen={isUsernameModalOpen}
        userId={user.id}
        currentUsername={user.username}
        onClose={() => setIsUsernameModalOpen(false)}
        onUpdated={fetchProfileDetails}
      />

      <ChangePasswordModal
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
      />
    </div>
  )
}

// --- Subcomponent: Username Mutator Overlay ---
interface UsernameModalProps {
  isOpen: boolean
  userId: string
  currentUsername: string
  onClose: () => void
  onUpdated: () => void
}

function ChangeUsernameModal({ isOpen, userId, currentUsername, onClose, onUpdated }: UsernameModalProps) {
  const [newUsername, setNewUsername] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(null)

  if (!isOpen) return null

  const handleUsernameSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newUsername.trim()) {
      setFeedback({ type: 'error', text: 'Target username selection cannot be blank.' })
      return
    }

    setIsSubmitting(true)
    setFeedback(null)

    try {
      const response = await fetch(`${API_BASE_URL}/user/ChangeUsername/${userId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ username: newUsername.trim() })
      })

      const data = await response.json()
      if (response.ok) {
        toast.success(data.message || 'Username changed successfully');
        setFeedback({ type: 'success', text: 'Username adjusted cleanly.' })
        setTimeout(() => {
          onUpdated()
          onClose()
          setNewUsername('')
          setFeedback(null)
        }, 1000)
      } else {
        setFeedback({ type: 'error', text: data.message || 'Failed to change username' })
      }
    } catch (err) {
      setFeedback({ type: 'error', text: 'A network communication break occurred.' })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-sm shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5 bg-slate-50/50">
          <h3 className="font-bold text-slate-800 text-xs tracking-wide uppercase">Modify Alias</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X className="w-4 h-4" /></button>
        </div>

        <form onSubmit={handleUsernameSubmit} className="p-5 space-y-4">
          {feedback && (
            <p className={`text-xs p-2.5 rounded-lg border ${feedback.type === 'success' ? 'bg-emerald-50 border-emerald-100 text-emerald-800' : 'bg-rose-50 border-rose-100 text-rose-700'
              }`}>
              {feedback.text}
            </p>
          )}

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Current Account Handle</label>
            <input
              type="text"
              disabled
              value={currentUsername}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-sm font-mono text-slate-400 select-none cursor-not-allowed"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">New Username *</label>
            <input
              type="text"
              value={newUsername}
              onChange={(e) => setNewUsername(e.target.value)}
              className="w-full border border-slate-200 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 text-slate-700 font-mono"
              placeholder="e.g. ethorne_new"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800">Cancel</button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-1.5 bg-emerald-800 text-white rounded-lg text-xs font-semibold hover:bg-emerald-900 disabled:opacity-50 inline-flex items-center gap-1.5"
            >
              {isSubmitting && <Loader2 className="w-3 h-3 animate-spin" />} Update Alias
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// --- Subcomponent: Cryptographic Credentials Reset Layer ---
interface PasswordModalProps {
  isOpen: boolean
  onClose: () => void
}

function ChangePasswordModal({ isOpen, onClose }: PasswordModalProps) {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [showPass, setShowPass] = useState({ current: false, next: false, confirm: false })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(null)

  if (!isOpen) return null

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.currentPassword || !form.newPassword || !form.confirmPassword) {
      setFeedback({ type: 'error', text: 'All credentials tracking fields must be populated.' })
      return
    }
    if (form.newPassword !== form.confirmPassword) {
      setFeedback({ type: 'error', text: 'Token match mismatch. Verify confirmation sequence.' })
      return
    }

    setIsSubmitting(true)
    setFeedback(null)

    try {
      const response = await fetch(`${API_BASE_URL}/user/ChangePassword`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(form)
      })

      if (response.ok) {
        setFeedback({ type: 'success', text: 'Security credentials tracking updated.' })
        setTimeout(() => {
          onClose()
          setForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
          setFeedback(null)
        }, 1200)
      } else {
        setFeedback({ type: 'error', text: 'Prior confirmation credentials rejected by system authority.' })
      }
    } catch (err) {
      setFeedback({ type: 'error', text: 'Loss of route target during submission sequence.' })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-sm shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5 bg-slate-50/50">
          <h3 className="font-bold text-slate-800 text-xs tracking-wide uppercase">Change Passphrase</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X className="w-4 h-4" /></button>
        </div>

        <form onSubmit={handlePasswordSubmit} className="p-5 space-y-4">
          {feedback && (
            <p className={`text-xs p-2.5 rounded-lg border ${feedback.type === 'success' ? 'bg-emerald-50 border-emerald-100 text-emerald-800' : 'bg-rose-50 border-rose-100 text-rose-700'
              }`}>
              {feedback.text}
            </p>
          )}

          {/* Current Password Field */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Current Password *</label>
            <div className="relative">
              <input
                type={showPass.current ? 'text' : 'password'}
                value={form.currentPassword}
                onChange={(e) => setForm({ ...form, currentPassword: e.target.value })}
                className="w-full border border-slate-200 rounded-lg p-2 pr-9 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 text-slate-700"
              />
              <button
                type="button"
                onClick={() => setShowPass({ ...showPass, current: !showPass.current })}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPass.current ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* New Password Field */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">New Password *</label>
            <div className="relative">
              <input
                type={showPass.next ? 'text' : 'password'}
                value={form.newPassword}
                onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
                className="w-full border border-slate-200 rounded-lg p-2 pr-9 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 text-slate-700"
              />
              <button
                type="button"
                onClick={() => setShowPass({ ...showPass, next: !showPass.next })}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPass.next ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Confirm Password Field */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Confirm New Password *</label>
            <div className="relative">
              <input
                type={showPass.confirm ? 'text' : 'password'}
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                className="w-full border border-slate-200 rounded-lg p-2 pr-9 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 text-slate-700"
              />
              <button
                type="button"
                onClick={() => setShowPass({ ...showPass, confirm: !showPass.confirm })}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPass.confirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800">Cancel</button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-1.5 bg-emerald-800 text-white rounded-lg text-xs font-semibold hover:bg-emerald-900 disabled:opacity-50 inline-flex items-center gap-1.5"
            >
              {isSubmitting && <Loader2 className="w-3 h-3 animate-spin" />} Commit Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
