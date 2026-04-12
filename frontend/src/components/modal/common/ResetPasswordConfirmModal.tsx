import React from "react"

interface ResetPasswordConfirmModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  loading: boolean
  userName: string
}

export const ResetPasswordConfirmModal: React.FC<ResetPasswordConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  loading,
  userName
}) => {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
      <div className="bg-white p-6 rounded-lg shadow-lg">
        <h2 className="text-xl font-bold mb-4">Confirm Password Reset</h2>
        <p>Are you sure you want to reset the password for {userName}?</p>
        <div className="mt-4 flex gap-2">
          <button onClick={onClose} className="bg-gray-500 text-white px-4 py-2 rounded" disabled={loading}>Cancel</button>
          <button onClick={onConfirm} className="bg-red-500 text-white px-4 py-2 rounded" disabled={loading}>
            {loading ? "Resetting..." : "Reset Password"}
          </button>
        </div>
      </div>
    </div>
  )
}