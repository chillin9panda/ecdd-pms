import React from "react"

interface ManageAccessModalProps {
  userId: string
  username: string
  onClose: () => void
}

const ManageAccessModal: React.FC<ManageAccessModalProps> = ({ userId, username, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
      <div className="bg-white p-6 rounded-lg shadow-lg">
        <h2 className="text-xl font-bold mb-4">Manage Access for {username}</h2>
        <p>User ID: {userId}</p>
        {/* Add access management logic here */}
        <button onClick={onClose} className="mt-4 bg-blue-500 text-white px-4 py-2 rounded">Close</button>
      </div>
    </div>
  )
}

export default ManageAccessModal