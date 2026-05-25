import React from "react"

interface Employee {
  id: string
  firstName: string
  lastName: string
  username: string
  email: string
  roles: string[]
  active: boolean
  [key: string]: unknown
}

interface HistoryData {
  content: unknown[]
  totalPages: number
  totalElements: number
}

interface ProfileSidebarProps {
  employee: Employee
  lastLogin: string | null
}

export const ProfileSidebar: React.FC<ProfileSidebarProps> = ({ employee, lastLogin }) => {
  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h2 className="text-xl font-bold mb-4">Profile</h2>
      <p><strong>Name:</strong> {employee.firstName} {employee.lastName}</p>
      <p><strong>Username:</strong> {employee.username}</p>
      <p><strong>Email:</strong> {employee.email}</p>
      <p><strong>Roles:</strong> {employee.roles.join(", ")}</p>
      <p><strong>Active:</strong> {employee.active ? "Yes" : "No"}</p>
      {lastLogin && <p><strong>Last Login:</strong> {lastLogin}</p>}
    </div>
  )
}

interface UserInformationProps {
  employee: Employee
}

export const UserInformation: React.FC<UserInformationProps> = ({ employee }) => {
  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h2 className="text-xl font-bold mb-4">User Information</h2>
      <p><strong>ID:</strong> {employee.id}</p>
      <p><strong>Name:</strong> {employee.firstName} {employee.lastName}</p>
      <p><strong>Username:</strong> {employee.username}</p>
      <p><strong>Email:</strong> {employee.email}</p>
      <p><strong>Roles:</strong> {employee.roles.join(", ")}</p>
      <p><strong>Active:</strong> {employee.active ? "Yes" : "No"}</p>
    </div>
  )
}

interface HistoryTableProps {
  data: HistoryData | null
  page: number
  setPage: (page: number) => void
}

export const HistoryTable: React.FC<HistoryTableProps> = ({ data, page, setPage }) => {
  if (!data) {
    return <div>Loading history...</div>
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h2 className="text-xl font-bold mb-4">Login History</h2>
      <table className="w-full">
        <thead>
          <tr>
            <th>Event</th>
            <th>Time</th>
          </tr>
        </thead>
        <tbody>
          {data.content.map((item, index) => (
            <tr key={index}>
              <td>Login</td>
              <td>{typeof item === "string" ? item : JSON.stringify(item)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-4">
        <button onClick={() => setPage(page - 1)} disabled={page === 0}>Previous</button>
        <span>Page {page + 1} of {data.totalPages}</span>
        <button onClick={() => setPage(page + 1)} disabled={page >= data.totalPages - 1}>Next</button>
      </div>
    </div>
  )
}