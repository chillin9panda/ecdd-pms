import { toast } from "sonner"
import { API_BASE_URL } from "../../config/api"
import { organizationName } from "../../config/Constants"

const Dashboard = () => {
  document.title = `${organizationName} | Dashboard`

  return (
    <div>Admin Dashboard</div>
  )
}

export default Dashboard
