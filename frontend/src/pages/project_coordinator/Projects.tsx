import { useState, useEffect } from 'react'
import {
  Plus,
  LayoutGrid,
  CheckCircle2,
  TrendingUp,
  ChevronLeft,
  ChevronRight,
  Info,
  BanknoteArrowDown
} from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { API_BASE_URL } from '../../config/api'


interface Project {
  id: string
  name: string
  status: string
  deadline: string
  isComplete: boolean
}

interface ProjectsResponse {
  projects: Project[]
  totalElements: number
  totalPages: number
}


const StatCard = ({ icon: Icon, label, value, subLabel, variant = 'light' }: any) => (
  <div className={`p-6 rounded-sm flex flex-col justify-between h-44 ${variant === 'dark' ? 'bg-[#064e3b] text-white' : 'bg-white shadow-sm'}`}>
    <div className="flex justify-between items-start">
      <div className={`p-2 rounded ${variant === 'dark' ? 'bg-emerald-800' : 'bg-emerald-50'}`}>
        <Icon size={20} className={variant === 'dark' ? 'text-emerald-300' : 'text-emerald-700'} />
      </div>
      <span className={`text-[10px] font-bold uppercase tracking-wider ${variant === 'dark' ? 'text-emerald-200' : 'text-slate-500'}`}>
        {subLabel}
      </span>
    </div>
    <div>
      <div className="text-4xl font-semibold">{value}</div>
      <div className={`text-[11px] font-bold uppercase tracking-widest mt-1 ${variant === 'dark' ? 'text-emerald-300' : 'text-slate-400'}`}>
        {label}
      </div>
    </div>
  </div>
)

const StatusBadge = ({ status, isComplete }: { status: string, isComplete: boolean }) => {
  const isActuallyDone = isComplete || status === 'Completed'
  return (
    <span className={`px-3 py-1 rounded-full text-xs font-medium ${isActuallyDone ? 'bg-emerald-100 text-emerald-700' : 'bg-cyan-50 text-cyan-700'}`}>
      {isActuallyDone ? 'Completed' : status}
    </span>
  )
}


function ProjectDashboard() {
  const [projectData, setProjectData] = useState<ProjectsResponse>({ projects: [], totalElements: 0, totalPages: 0 })
  const [currentPage, setCurrentPage] = useState(0)
  const [stats, setStats] = useState({
    completedProjects: 0,
    totalProjects: 0,
    taskCompletionRate: 0
  })

  const fetchWithCredentials = (url: string) =>
    fetch(url, { credentials: 'include' }).then(res => res.json())

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const projectList: ProjectsResponse = await fetchWithCredentials(
          `${API_BASE_URL}/project/get-all?page=${currentPage}&size=4`)
        setProjectData(projectList)

        const completedCount = await fetchWithCredentials(`${API_BASE_URL}/project/count/true`)
        const activeCount = await fetchWithCredentials(`${API_BASE_URL}/project/count/false`)

        const completedTasks = await fetchWithCredentials(`${API_BASE_URL}/task/count/true`)
        const activeTasks = await fetchWithCredentials(`${API_BASE_URL}/task/count/false`)
        const totalTasks = completedTasks + activeTasks
        const taskPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

        setStats({
          completedProjects: completedCount,
          totalProjects: completedCount + activeCount,
          taskCompletionRate: taskPercentage
        })
      } catch (error) {
        console.error("Error loading dashboard data:", error)
      }
    }

    loadDashboardData()
  }, [currentPage])

  const location = useLocation();
  const rolePath = location.pathname.split('/')[1];

  return (
    <div className="min-h-screen bg-[#f1f3f1] p-8 font-sans text-slate-800">
      <header className="flex justify-between items-start mb-10">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Projects</h1>
          <p className="text-slate-500 mt-1">Overseeing the growth infrastructure.</p>
        </div>
        {(rolePath === "project-coordinator") ?
          <Link to={`/${rolePath}/project/create`}>
            <button className="bg-[#064e3b] text-white px-5 py-2.5 rounded-sm flex items-center gap-2 hover:bg-emerald-900 transition-colors font-medium">
              <Plus size={18} />
              Create New Project
            </button>
          </Link>
          : ""
        }
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <StatCard icon={LayoutGrid} label="Total Projects" value={stats.totalProjects} subLabel="Active Growth" />
        <StatCard icon={CheckCircle2} label="Completed Projects" value={stats.completedProjects} subLabel="Archived Results" />
        <StatCard icon={TrendingUp} label="Task Completion" value={`${stats.taskCompletionRate}%`} subLabel="Global Pace" variant="dark" />
      </div>

      <div className="bg-[#f8f9f8] rounded-md p-8 shadow-sm">

        <div className="flex justify-between items-center mb-8">
          <h2 className="text-xl font-bold">Ongoing Initiatives</h2>
        </div>

        <div className="grid grid-cols-12 px-4 mb-4 text-[11px] font-bold uppercase tracking-widest text-slate-400">
          <div className="col-span-4">Project Name</div>
          <div className="col-span-2">Status</div>
          <div className="col-span-3">Deadline</div>
          <div className="col-span-1 text-right">Actions</div>
        </div>

        <div className="space-y-3">
          {projectData.projects.map((project) => (
            <div key={project.id} className="grid grid-cols-12 items-center bg-white p-4 rounded shadow-sm border border-slate-50">
              <div className="col-span-4">
                <div className="font-bold text-slate-800">{project.name}</div>
              </div>
              <div className="col-span-2">
                <StatusBadge status={project.status} isComplete={project.isComplete} />
              </div>
              <div className="col-span-3 flex items-center gap-4 pr-8">
                <span className="text-xs text-slate-500">
                  {new Date(project.deadline).toLocaleDateString()}
                </span>
              </div>
              <div className="col-span-1 flex justify-end gap-3 ">
                {rolePath === "finance-manager" || rolePath === "finance-officer" ?
                  <Link to={`/${rolePath}/budget/${project.id}`}>
                    <button className="text-slate-400 hover:text-slate-800">
                      <BanknoteArrowDown size={20} />
                    </button>
                  </Link>
                  : ""
                }

                <Link to={`/${rolePath}/project/${project.id}`}>
                  <button className="text-slate-400 hover:text-slate-800">
                    <Info size={20} />
                  </button>
                </Link>
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-between items-center mt-10">
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Showing {projectData.projects.length} of {projectData.totalElements} Projects
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage(prev => Math.max(0, prev - 1))}
              disabled={currentPage === 0}
              className="p-2 text-slate-400 hover:text-slate-800 bg-white rounded border border-slate-100 shadow-sm disabled:opacity-50"
            >
              <ChevronLeft size={16} />
            </button>

            {[...Array(projectData.totalPages)].map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentPage(i)}
                className={`w-8 h-8 flex items-center justify-center text-xs font-bold rounded ${currentPage === i ? 'bg-[#064e3b] text-white' : 'text-slate-500 hover:bg-slate-100'}`}
              >
                {i + 1}
              </button>
            ))}

            <button
              onClick={() => setCurrentPage(prev => Math.min(projectData.totalPages - 1, prev + 1))}
              disabled={currentPage >= projectData.totalPages - 1}
              className="p-2 text-slate-400 hover:text-slate-800 bg-white rounded border border-slate-100 shadow-sm disabled:opacity-50"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProjectDashboard
