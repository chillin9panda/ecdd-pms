import { organizationName } from "../../config/Constants"

const UserManagement = () => {

  document.title = `${organizationName} | User Management`


  return (
    <div className="min-h-screen bg-gray-50/50">
      <h1>User Management</h1>
    </div>
  )
}

export default UserManagement;
