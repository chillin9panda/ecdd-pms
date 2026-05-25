import React, { useState, useEffect } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import { API_BASE_URL } from '../../config/api'
import {
  Calendar,
  PlusSquare,
  CheckCircle2,
  Clock,
  RotateCcw,
  X,
  Trash2,
  Plus,
  Search,
  ChevronLeft,
  ChevronRight,
  Users,
  MoreVertical,
  CheckSquare,
  Activity,
  Loader2,
  CheckCircle
} from 'lucide-react'
import { toast } from 'sonner'

// --- Interfaces & Backend Record Types ---
interface AssignedBeneficiary {
  id: string
  beneficiary: Array<Record<string, string>> // Contains fields like name, phoneNumber, beneficiaryId
  assignedBy: Array<Record<string, string>>
  assignedDate: string
  isRemoved: boolean
  removedDate: string | null
}

interface UnassignedBeneficiary {
  id: string
  beneficiaryId: string
  name: string
  phoneNumber: string
}

interface ProjectDetail {
  id: string
  name: string
  description: string
  scope: string
  deadline: string
  startDate: string
  completedDate: string | null
  isComplete: boolean
  createdDate: string
  projectStatus: string
}

interface Task {
  id: string
  name: string
  status: string
  deadline: string
  isComplete: boolean
}

interface TasksResponse {
  projects: Task[]
  totalElements: number
  totalPages: number
}

interface AssignedTeam {
  id: string
  team: Array<Record<string, string>>
  isRemoved: boolean
  removedDate: string | null
  assignedDate: string
  assignedBy: Array<Record<string, string>>
}

interface AssignedTeamsResponse {
  assignedTeams: AssignedTeam[]
  totalElements: number
  totalPages: number
}

interface UnassignedTeam {
  teamId: string
  teamName: string
}

interface UnassignedTeamsResponse {
  assignedTeams: UnassignedTeam[]
}

export default function ProjectDetailPage() {
  const { projectId } = useParams<{ projectId: string }>()

  // --- UI & Application Data States ---
  const [project, setProject] = useState<ProjectDetail | null>(null)
  const [tasks, setTasks] = useState<Task[]>([])
  const [taskPagination, setTaskPagination] = useState({ current: 0, totalPages: 0, totalElements: 0 })
  const [beneficiaries, setBeneficiaries] = useState<AssignedBeneficiary[]>([])
  const [unassignedBeneficiaries, setUnassignedBeneficiaries] = useState<UnassignedBeneficiary[]>([])
  const [assignedTeamsCount, setAssignedTeamsCount] = useState<number>(0)
  const [completionPercentage, setCompletionPercentage] = useState<number>(0)
  const [daysRemaining, setDaysRemaining] = useState<number | string>(0)
  const [availableBudget, setAvailableBudget] = useState<number>(0);

  // --- Modal Visibility Flags ---
  const [isTeamModalOpen, setIsTeamModalOpen] = useState<boolean>(false)
  const [isTaskModalOpen, setIsTaskModalOpen] = useState<boolean>(false)
  const [isBeneficiaryModalOpen, setIsBeneficiaryModalOpen] = useState<boolean>(false)

  // --- Modal Functional Operation States ---
  const [activeTeams, setActiveTeams] = useState<AssignedTeam[]>([])
  const [unassignedTeams, setUnassignedTeams] = useState<UnassignedTeam[]>([])
  const [selectedTeamIds, setSelectedTeamIds] = useState<string[]>([])

  const [selectedBeneficiaryIds, setSelectedBeneficiaryIds] = useState<string[]>([])
  const [beneficiarySearchTerm, setBeneficiarySearchTerm] = useState<string>('')

  // Task Creation Fields
  const [newTaskName, setNewTaskName] = useState<string>('')
  const [newTaskDesc, setNewTaskDesc] = useState<string>('')
  const [newTaskScope, setNewTaskScope] = useState<string>('')
  const [newTaskPriority, setNewTaskPriority] = useState<string>('Routine')
  const [newTaskDeadline, setNewTaskDeadline] = useState<string>('')
  const [newTaskStartDate, setNewTaskStartDate] = useState<string>('')

  const [isSubmitting, setIsSubmitting] = useState(false);

  const location = useLocation();
  const currentRolePath = location.pathname.split('/')[1];
  const isAuthorizedToEdit = currentRolePath === "project-coordinator" || currentRolePath === "project-officer";

  const [activeMenuTaskId, setActiveMenuTaskId] = useState<string | null>(null);

  // --- Action Modal Toggles ---
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [activeModal, setActiveModal] = useState<"STATUS" | "DEADLINE" | null>(null);

  // --- Modal Form Values ---
  const [modalReason, setModalReason] = useState("");
  const [newStatus, setNewStatus] = useState("In Progress");
  const [newDeadlineDate, setNewDeadlineDate] = useState("");

  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [selectedNewStatus, setSelectedNewStatus] = useState("");
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [statusChangeReason, setStatusChangeReason] = useState("");

  const triggerRefresh = () => {
    fetchPaginatedTasks(0);
    fetchAllTasksForProgress();
  };

  // --- Fetch Operations ---
  const extractMeta = (mapList: Array<Record<string, string>> | undefined, targetKey: string): string => {
    if (!mapList || mapList.length === 0) return ""
    for (const entry of mapList) {
      if (entry[targetKey]) return entry[targetKey]
    }
    return Object.values(mapList[0])[0] || ""
  }

  const fetchProjectDetail = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/project/detail/${projectId}`, {
        method: 'GET',
        credentials: "include",
      })
      if (response.ok) {
        const data: ProjectDetail = await response.json()
        setProject(data)

        // Compute remaining date matrix timeline values
        if (data.deadline) {
          const diffTime = new Date(data.deadline).getTime() - new Date().getTime()
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
          setDaysRemaining(diffDays > 0 ? `${diffDays} days remaining` : 'Deadline passed')
        }
      }
    } catch (err) {
      console.error('Error fetching basic details summary data payload:', err)
    }
  }

  const fetchAllTasksForProgress = async () => {
    try {
      // Bypassing normal layout pagination size parameters to evaluate comprehensive progress
      const response = await fetch(`${API_BASE_URL}/task/getAll/${projectId}?size=500`, {
        method: 'GET',
        credentials: "include",
      })
      if (response.ok) {
        const data: TasksResponse = await response.json()
        const total = data.projects.length
        if (total === 0) {
          setCompletionPercentage(0)
          return
        }
        const completedCount = data.projects.filter(t => t.isComplete).length
        setCompletionPercentage(Math.round((completedCount / total) * 100))
      }
    } catch (err) {
      console.error('Progress calculating routine sync failed:', err)
    }
  }

  const fetchAvailableProjectBudget = async () => {
    if (!projectId) return;
    try {
      const response = await fetch(`${API_BASE_URL}/ProjectBudgetEntry/total/${projectId}`, {
        method: 'GET',
        credentials: "include",
      });
      if (response.ok) {
        const data = await response.json();
        setAvailableBudget(data);
      }
    } catch (err) {
      console.error('Error tracking target budget endpoint matrix balance:', err);
    }
  };

  const fetchPaginatedTasks = async (page: number) => {
    try {
      const response = await fetch(`${API_BASE_URL}/task/getAll/${projectId}?page=${page}&size=25&sort=createdDate,desc`, {
        method: 'GET',
        credentials: "include",
      })
      if (response.ok) {
        const data: TasksResponse = await response.json()
        setTasks(data.projects)
        setTaskPagination({
          current: page,
          totalPages: data.totalPages,
          totalElements: data.totalElements
        })
      }
    } catch (err) {
      console.error('Failed indexing paginated project workflow tasks table ledger:', err)
    }
  }

  const fetchTotalAssignedTeams = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/ProjectAssignedTeam/assigned-project-teams/${projectId}?size=500`, {
        method: 'GET',
        credentials: "include",
      })
      if (response.ok) {
        const data: AssignedTeamsResponse = await response.json()
        const active = data.assignedTeams.filter(t => !t.isRemoved)
        setActiveTeams(active)
        setAssignedTeamsCount(active.length)
      }
    } catch (err) {
      console.error('Error retrieving contextual cluster operations metrics structure:', err)
    }
  }

  const fetchUnassignedTeamsList = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/ProjectAssignedTeam/unassigned-project-teams/${projectId}`, {
        method: 'GET',
        credentials: "include",
      })
      if (response.ok) {
        const data: UnassignedTeamsResponse = await response.json()
        setUnassignedTeams(data.assignedTeams)
      }
    } catch (err) {
      console.error('Error listing unassigned company team elements registry:', err)
    }
  }

  const fetchUnAssignedBeneficiaries = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/ProjectBeneficiary/get-unassigned/${projectId}`, {
        method: 'GET',
        credentials: "include",
      })
      if (response.ok) {
        const data: { projectBeneficiaries: UnassignedBeneficiary[] } = await response.json()
        setUnassignedBeneficiaries(data.projectBeneficiaries)
      }
    } catch (err) {
      console.error('Beneficiary resolution pipelines structural mapping failure:', err)
    }
  }

  const fetchAssignedBeneficiaries = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/ProjectBeneficiary/get/${projectId}`, {
        method: 'GET',
        credentials: "include",
      })
      if (response.ok) {
        const data: { projectBeneficiaries: AssignedBeneficiary[] } = await response.json()
        // Filter out records where isRemoved is true
        const active = data.projectBeneficiaries.filter(b => !b.isRemoved)
        setBeneficiaries(active)
      }
    } catch (err) {
      console.error('Beneficiary resolution pipelines structural mapping failure:', err)
    }
  }
  // --- Orchestrated Structural Lifecycles ---

  useEffect(() => {
    if (!projectId) return
    fetchProjectDetail()
    fetchAllTasksForProgress()
    fetchPaginatedTasks(0)
    fetchTotalAssignedTeams()
    fetchUnAssignedBeneficiaries()
    fetchAssignedBeneficiaries()
    fetchAvailableProjectBudget()
  }, [projectId])

  // --- Business Logic Action Dispatchers ---

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault()
    const payload = {
      projectId,
      taskStatus: 'In Progress',
      name: newTaskName,
      description: newTaskDesc,
      scope: newTaskScope,
      priority: newTaskPriority,
      deadline: newTaskDeadline ? new Date(newTaskDeadline).toISOString() : null,
      startDate: newTaskStartDate ? new Date(newTaskStartDate).toISOString() : null
    }

    try {
      const response = await fetch(`${API_BASE_URL}/task/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        credentials: "include",
      })

      const data = await response.json()

      if (response.ok) {
        setIsTaskModalOpen(false)
        setNewTaskName('')
        setNewTaskDesc('')
        setNewTaskScope('')
        setNewTaskDeadline('')
        setNewTaskStartDate('')
        fetchPaginatedTasks(taskPagination.current)
        fetchAllTasksForProgress()

        toast.success(data.message)
      } else {
        toast.error(data.message || 'Failed to create task')
      }
    } catch (err) {
      console.error('Task logging storage command rejected:', err)
      toast.error('Something went wrong while creating task')
    }
  }

  const handleRemoveTeam = async (assignedTeamId: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/ProjectAssignedTeam/delete/${assignedTeamId}`, {
        method: 'DELETE',
        credentials: "include",
      })
      if (response.ok) {
        fetchTotalAssignedTeams()
        fetchUnassignedTeamsList()
      }
    } catch (err) {
      console.error('Disposal team pipeline operation aborted:', err)
    }
  }

  const handleAssignTeams = async () => {
    if (selectedTeamIds.length === 0) return
    const payload = { projectId, teamIds: selectedTeamIds }

    try {
      const response = await fetch(`${API_BASE_URL}/ProjectAssignedTeam/assign/project`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: "include",
        body: JSON.stringify(payload)
      })
      if (response.ok) {
        setSelectedTeamIds([])
        fetchTotalAssignedTeams()
        fetchUnassignedTeamsList()
      }
    } catch (err) {
      console.error('Batch structural team context deployment failed:', err)
    }
  }

  const handleAssignBeneficiaries = async () => {
    if (selectedBeneficiaryIds.length === 0) return
    const payload = { projectId, beneficiaryIds: selectedBeneficiaryIds }
    try {
      const response = await fetch(`${API_BASE_URL}/ProjectBeneficiary/assign`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: "include",
        body: JSON.stringify(payload)
      })
      if (response.ok) {
        setSelectedBeneficiaryIds([])
        setIsBeneficiaryModalOpen(false)
        fetchAssignedBeneficiaries()
        fetchUnAssignedBeneficiaries()
        toast.success("Beneficiaries assigned successfully")
      }
    } catch (err) {
      console.error('Error assigning beneficiary cluster lists payload to data node:', err)
    }
  }

  const handleRemoveBeneficiary = async (assignedBeneficiaryId: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/ProjectBeneficiary/remove/${assignedBeneficiaryId}`, {
        method: 'DELETE',
        credentials: "include",
      })
      if (response.ok) {
        fetchAssignedBeneficiaries()
        fetchUnAssignedBeneficiaries()
        toast.success("Beneficiary removed successfully")
      } else {
        toast.error("Failed to remove beneficiary")
      }
    } catch (err) {
      console.error('Error processing disposal loop for beneficiary entry:', err)
    }
  }


  // Toggle selection markers in state arrays cleanly
  const toggleTeamSelection = (id: string) => {
    setSelectedTeamIds(prev => prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id])
  }

  const toggleBeneficiarySelection = (id: string) => {
    setSelectedBeneficiaryIds(prev => prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id])
  }

  // --- Dynamic String Parsing Format Routines ---

  const extractTeamMetadata = (teamList: Array<Record<string, string>>, key: 'teamId' | 'teamName') => {
    if (!teamList) return ''
    const match = teamList.find(m => m[key] !== undefined)
    return match ? match[key] : ''
  }

  const formatUIDatea = (isoStr: string) => {
    if (!isoStr) return 'N/A'
    return new Date(isoStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  }

  // --- Internal Filtering Logic ---
  const filteredUnassignedBeneficiaries = unassignedBeneficiaries.filter(b =>
    b.name?.toLowerCase().includes(beneficiarySearchTerm.toLowerCase())
  )

  const formatUIDate = (dateStr: string | null | undefined): string => {
    if (!dateStr) return "No Deadline Set";
    return new Date(dateStr).toLocaleDateString(undefined, {
      year: 'numeric', month: 'short', day: 'numeric'
    });
  };

  const handleCompleteTask = async (taskId: string) => {
    setActiveMenuTaskId(null);
    try {
      const response = await fetch(`${API_BASE_URL}/task/complete/${taskId}`, {
        method: "POST",
        credentials: "include"
      });
      const data = await response.json();
      if (response.ok) {
        toast.success(data.message || "Task flagged completed successfully");
        triggerRefresh();
      } else {
        toast.error(data.message || "Failed to mark task complete");
      }
    } catch (err) {
      console.error(err);
      toast.error("Network interface pipeline dropped processing request.");
    }
  };

  const handleChangeStatusSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTask || !modalReason.trim()) {
      toast.error("An execution audit reason description is strictly required");
      return;
    }

    setIsSubmitting(true);
    const payload = {
      taskId: selectedTask.id,
      reason: modalReason,
      newStatus: newStatus
    };

    try {
      const response = await fetch(`${API_BASE_URL}/task/change/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        credentials: "include"
      });
      if (response.ok) {
        toast.success("Workflow processing state altered successfully");
        setActiveModal(null);
        setModalReason("");
        triggerRefresh();
      } else {
        toast.error("State command rejected by upstream business controls");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChangeDeadlineSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTask || !modalReason.trim() || !newDeadlineDate) {
      toast.error("All parameters are required to append dynamic milestone dates");
      return;
    }

    setIsSubmitting(true);
    const payload = {
      taskId: selectedTask.id,
      reason: modalReason,
      newTime: new Date(newDeadlineDate).toISOString()
    };

    try {
      const response = await fetch(`${API_BASE_URL}/task/change/deadline`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        credentials: "include"
      });
      if (response.ok) {
        toast.success("Milestone execution deadline shifted");
        setActiveModal(null);
        setModalReason("");
        setNewDeadlineDate("");
        triggerRefresh();
      } else {
        toast.error("Failed updating execution timeframe window");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCompleteProject = async () => {
    setIsSubmitting(true);
    try {
      const response = await fetch(`${API_BASE_URL}/project/complete/${projectId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include"
      });

      const data = await response.json();

      if (response.ok) {
        toast.success(data.message || "Project architecture finalized and locked successfully.");
        fetchProjectDetail()
      } else {
        toast.error(data.message || "Upstream server rejected project finalization sequence.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Network interface dropped while updating project status pipeline.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8faf8] p-12 font-sans text-slate-800">
      <div className="max-w-6xl mx-auto">

        {/* Header Summary Telemetry Status Module Block */}
        <div className="flex flex-col md:flex-row justify-between items-start mb-12 gap-6">
          <div className="max-w-2xl">
            <div className="flex items-center gap-4 mb-4">

              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-800">
                  {project?.projectStatus || 'Active Initiative'}
                </span>

                {/* Conditional Change Status Link */}
                {(project?.projectStatus === 'Planned' || project?.projectStatus === 'Active') && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedNewStatus(project.projectStatus === 'Planned' ? 'Active' : 'Planned');
                      setIsStatusModalOpen(true);
                    }}
                    className="text-[10px] font-bold uppercase tracking-wider text-slate-400 hover:text-emerald-700 underline underline-offset-2 transition"
                  >
                    (Change)
                  </button>
                )}
              </div>

              <div className="w-12 h-[1px] bg-slate-300"></div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                ID: {projectId?.substring(0, 8).toUpperCase() || 'LOADING...'}
              </span>
            </div>
            <h1 className="text-5xl font-bold text-slate-900 mb-6 tracking-tight leading-tight">
              {project?.name || 'Loading Project Blueprint Details...'}
            </h1>
            <p className="text-slate-500 text-lg leading-relaxed">
              {project?.description || 'Synchronizing remote infrastructure configuration blocks matrix context...'}
            </p>
          </div>

          <div className="text-left md:text-right flex flex-col items-start md:items-end min-w-[240px]">
            <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-widest mb-4">Completion Progress</span>
            <div className="w-64 h-1.5 bg-slate-200 rounded-full overflow-hidden mb-2">
              <div
                className="bg-[#064e3b] h-full transition-all duration-500 ease-out"
                style={{ width: `${completionPercentage}%` }}
              ></div>
            </div>
            {completionPercentage >= 100 && project?.isComplete !== true && (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleCompleteProject}
                className="w-64 mb-3 flex items-center justify-center gap-2 px-4 py-2 bg-emerald-800 hover:bg-emerald-950 text-white font-bold text-xs uppercase tracking-wider rounded-sm shadow-md transition-all duration-200 ease-in-out transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:pointer-events-none animate-fadeIn"
              >
                {isSubmitting ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <CheckCircle size={14} />
                )}
                <span>Finalize Project</span>
              </button>
            )}
            <span className="text-5xl font-bold text-slate-900">{completionPercentage}%</span>
          </div>
        </div>

        {/* Information Analytical Grid Configuration Matrices Cards */}
        <div className="grid grid-cols-12 gap-6 mb-12">
          {/* Deadline Metric Block Component */}

          <div className="col-span-12 md:col-span-3 bg-white p-6 rounded-sm shadow-sm border border-slate-100 flex flex-col gap-6 min-h-[220px]">
            <div className="w-10 h-10 bg-emerald-50 rounded flex items-center justify-center">
              <Calendar className="text-emerald-800" size={24} />
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">Target Deadline</div>
              <div className="text-2xl font-bold text-slate-900">{formatUIDatea(project?.deadline || '')}</div>
              <div className="text-xs text-emerald-700 font-medium mt-1">{daysRemaining}</div>
            </div>
          </div>

          {/* Aggregated Project Workspace Resource Node Parameter Allocation Card */}
          {/* Resource Allocation Card */}
          <div className="col-span-12 md:col-span-9 bg-[#f1f4f1] p-8 rounded-sm flex flex-col gap-8 min-h-[220px]">
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">Resource Allocation</span>

              {isAuthorizedToEdit &&
                <button
                  onClick={() => {
                    fetchUnassignedTeamsList()
                    setIsTeamModalOpen(true)
                  }}
                  className="text-[11px] font-bold text-emerald-900 border-b border-emerald-900 pb-0.5 tracking-wider hover:text-emerald-700 hover:border-emerald-700 transition-colors"
                >
                  Manage Teams
                </button>
              }
            </div>

            <div className="flex flex-col sm:flex-row gap-8 sm:gap-16">
              <div>
                <div className="text-3xl md:text-4xl font-semibold text-slate-900 leading-none">{assignedTeamsCount}</div>
                <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-1">Assigned Operational Teams</div>
              </div>

              <div>
                <div className="text-3xl md:text-4xl font-semibold text-slate-900 leading-none">
                  {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'ETB' }).format(availableBudget)}
                </div>
                <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-1">Available Budget</div>
              </div>

              <div>
                <div className="text-4xl font-semibold text-slate-900 leading-none">
                  {project?.scope ? (project.scope.length > 8 ? `${project.scope.substring(0, 6)}...` : project.scope) : 'Matrix'}
                </div>
                <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-1">Project Scope Metric</div>
              </div>
            </div>
          </div>
        </div>


        {/* Main Double Dashboard Table Configuration Display Area Grid layout */}
        <div className="grid grid-cols-12 gap-8 items-start">

          {/* Left Table Data Ledger Frame Component: Core Workspace Workflows */}
          <div className="col-span-12 lg:col-span-7 bg-white rounded-sm shadow-sm border border-slate-100 overflow-hidden flex flex-col justify-between">
            <div>
              <div className="p-6 border-b border-slate-50 flex justify-between items-center">
                <h3 className="text-lg font-bold text-slate-800 tracking-tight">Initiative Tasks</h3>
                {isAuthorizedToEdit ?
                  <button
                    onClick={() => setIsTaskModalOpen(true)}
                    className="flex items-center gap-2 px-3 py-1.5 bg-[#064e3b] text-[11px] font-bold uppercase text-white rounded hover:bg-emerald-900 transition-colors shadow-xs"
                  >
                    <PlusSquare size={14} /> Append
                  </button>
                  : ""}
              </div>

              <div className="overflow-x-auto relative min-h-[180px]">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="text-[10px] uppercase font-bold text-slate-400 tracking-widest border-b border-slate-50 bg-slate-50/40">
                      <th className="px-6 py-4">Task Detail</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4">Deadline</th>
                      {isAuthorizedToEdit && <th className="px-6 py-4 text-right w-16">Actions</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {tasks.length === 0 ? (
                      <tr>
                        <td colSpan={isAuthorizedToEdit ? 4 : 3} className="text-center py-8 text-xs font-medium text-slate-400">
                          No internal workflow items found inside current database node slice.
                        </td>
                      </tr>
                    ) : (
                      tasks.map((task, index) => (
                        <tr key={task.id} className="hover:bg-slate-50/30 transition-colors relative group">
                          <td className="px-6 py-5">
                            <div className="font-bold text-slate-800 text-[13px] leading-tight">{task.name}</div>
                          </td>
                          <td className="px-6 py-5">
                            <div className="flex items-center gap-2 text-[11px] font-medium text-slate-600">
                              {task.isComplete ? (
                                <>
                                  <CheckCircle2 size={14} className="text-emerald-700" />
                                  <span>Completed</span>
                                </>
                              ) : task.status === 'In Progress' ? (
                                <>
                                  <RotateCcw size={14} className="text-emerald-700 animate-spin" style={{ animationDuration: '3s' }} />
                                  <span>{task.status}</span>
                                </>
                              ) : (
                                <>
                                  <Clock size={14} className="text-slate-400" />
                                  <span>{task.status || 'Pending'}</span>
                                </>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-5 text-slate-500 font-medium text-xs">
                            {formatUIDate(task.deadline)}
                          </td>

                          {/* Secure Column Render for Authorized Roles */}
                          {isAuthorizedToEdit && (
                            <td className="px-6 py-5 text-right relative">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveMenuTaskId(activeMenuTaskId === task.id ? null : task.id);
                                }}
                                className="p-1 text-slate-400 hover:text-slate-700 rounded-md hover:bg-slate-100 transition"
                              >
                                <MoreVertical size={16} />
                              </button>

                              {/* Inline Float Dropdown Context Frame Menu */}
                              {activeMenuTaskId === task.id && (
                                <>
                                  <div className="fixed inset-0 z-30" onClick={() => setActiveMenuTaskId(null)} />
                                  <div className={`absolute right-6 bg-white border border-slate-200 rounded-lg shadow-xl py-1.5 w-44 text-left z-40 text-xs font-semibold text-slate-600 divide-y divide-slate-100 animate-fadeIn ${
                                    // If it is the last or second-to-last item, flip it upwards
                                    index >= tasks.length - 2 && tasks.length > 2
                                      ? "bottom-12"
                                      : "top-12"
                                    }`}>
                                    {!task.isComplete && (
                                      <button
                                        onClick={() => handleCompleteTask(task.id)}
                                        className="w-full px-3.5 py-2 hover:bg-slate-50 text-emerald-800 flex items-center gap-2"
                                      >
                                        <CheckSquare size={13} /> Complete Task
                                      </button>
                                    )}
                                    <button
                                      onClick={() => {
                                        setSelectedTask(task);
                                        setNewStatus(task.status || "In Progress");
                                        setActiveModal("STATUS");
                                        setActiveMenuTaskId(null);
                                      }}
                                      className="w-full px-3.5 py-2 hover:bg-slate-50 flex items-center gap-2"
                                    >
                                      <Activity size={13} /> Change Status
                                    </button>
                                    <button
                                      onClick={() => {
                                        setSelectedTask(task);
                                        setActiveModal("DEADLINE");
                                        setActiveMenuTaskId(null);
                                      }}
                                      className="w-full px-3.5 py-2 hover:bg-slate-50 flex items-center gap-2"
                                    >
                                      <Calendar size={13} /> Shift Deadline
                                    </button>
                                  </div>
                                </>
                              )}
                            </td>
                          )}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Tasks Pagination Control Node Matrix footer component (Cleanly locked inside left column block) */}
            {taskPagination.totalPages > 1 && (
              <div className="border-t border-slate-50 px-6 py-4 flex items-center justify-between bg-slate-50/20 text-xs text-slate-500 font-medium">
                <span>Showing page {taskPagination.current + 1} of {taskPagination.totalPages}</span>
                <div className="flex items-center gap-1">
                  <button
                    disabled={taskPagination.current === 0}
                    onClick={() => fetchPaginatedTasks(taskPagination.current - 1)}
                    className="p-1 rounded border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 transition-colors"
                  >
                    <ChevronLeft size={14} />
                  </button>
                  <button
                    disabled={taskPagination.current === taskPagination.totalPages - 1}
                    onClick={() => fetchPaginatedTasks(taskPagination.current + 1)}
                    className="p-1 rounded border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 transition-colors"
                  >
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Table Data Layout Frame: Stakeholder/Consumer Target Nodes List */}
          <div className="col-span-12 lg:col-span-5 bg-white rounded-sm shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-6 border-b border-slate-50 flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-800 tracking-tight">Project Beneficiaries</h3>

              {isAuthorizedToEdit ?
                <button
                  onClick={() => setIsBeneficiaryModalOpen(true)}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 border border-slate-200 text-[11px] font-bold uppercase text-slate-600 rounded bg-white hover:bg-slate-50 shadow-2xs transition-colors"
                >
                  <Plus size={12} /> Add Allocation
                </button>
                : ""
              }
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="text-[10px] uppercase font-bold text-slate-400 tracking-widest border-b border-slate-50 bg-slate-50/40">
                    <th className="px-6 py-4 w-12">Seq</th>
                    <th className="px-6 py-4">Name</th>

                    {isAuthorizedToEdit &&
                      <th className="px-6 py-4 text-right">Actions</th>
                    }
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 text-slate-700">
                  {beneficiaries.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="text-center py-12 text-xs font-medium text-slate-400">
                        No active targets mapped onto this system initiative space core.
                      </td>
                    </tr>
                  ) : (
                    beneficiaries.map((b, idx) => {
                      const name = extractMeta(b.beneficiary, "name");

                      return (
                        <tr key={b.id || idx} className="hover:bg-slate-50/30 transition-colors">
                          <td className="px-6 py-6 font-mono text-slate-400 text-xs">
                            {idx + 1}
                          </td>
                          <td className="px-6 py-6 font-bold text-slate-800 text-[13px] leading-tight">
                            <div>{name || "Unnamed Beneficiary"}</div>
                          </td>

                          {isAuthorizedToEdit &&
                            <td className="px-6 py-6 text-right">
                              <button
                                onClick={() => handleRemoveBeneficiary(b.id)}
                                className="text-slate-300 hover:text-red-600 p-1 rounded hover:bg-red-50 transition-colors inline-block"
                                title="Remove assignment"
                              >
                                <Trash2 size={14} />
                              </button>
                            </td>
                          }
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>


        {/* ========================================================================= */}
        {/* --- MODULE POPUP CONTAINER VIEW COMPONENT BLOCKS: POPUP LAYOUT MANAGEMENT --- */}
        {/* ========================================================================= */}

        {/* Modal Block 1: Operation Team Cluster Registry Allocation Manager Dashboard overlay window */}
        {
          isTeamModalOpen && (
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded shadow-xl w-full max-w-xl border border-slate-100 flex flex-col max-h-[85vh] animate-in fade-in zoom-in-95 duration-150">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/60">
                  <h4 className="font-bold text-slate-800 text-base flex items-center gap-2">
                    <Users size={18} className="text-emerald-800" /> Manage Team Deployments
                  </h4>
                  <button onClick={() => setIsTeamModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X size={16} /></button>
                </div>

                <div className="p-6 overflow-y-auto space-y-6 flex-1">
                  {/* Assign Unallocated Operational Team Elements Grid Row Form UI element */}
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Deploy Available Cross-Functional Clusters</span>
                    {unassignedTeams.length === 0 ? (
                      <p className="text-xs text-slate-400 italic bg-slate-50 p-3 rounded text-center border border-dashed border-slate-200">
                        All existing company team units are presently allocated to this workflow environment blueprint.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto border border-slate-200 p-2 rounded">
                          {unassignedTeams.map((ut) => (
                            <label
                              key={ut.teamId}
                              className={`flex items-center gap-2 p-2 rounded border cursor-pointer select-none text-xs font-semibold transition-colors ${selectedTeamIds.includes(ut.teamId) ? 'bg-emerald-50/60 border-emerald-300 text-emerald-900' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                                }`}
                            >
                              <input
                                type="checkbox"
                                checked={selectedTeamIds.includes(ut.teamId)}
                                onChange={() => toggleTeamSelection(ut.teamId)}
                                className="rounded text-emerald-700 focus:ring-emerald-600"
                              />
                              <span className="truncate">{ut.teamName}</span>
                            </label>
                          ))}
                        </div>
                        <button
                          onClick={handleAssignTeams}
                          disabled={selectedTeamIds.length === 0}
                          className="w-full bg-[#064e3b] text-white font-bold text-xs uppercase py-2 rounded shadow-xs tracking-wider hover:bg-emerald-900 disabled:opacity-40 transition-colors"
                        >
                          Commit Clusters Execution Deployment
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Present Assigned Working Matrices Tracking Table List Section Component Block */}
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Presently Active Resources Assignments ({activeTeams.length})</span>
                    <div className="border border-slate-100 rounded overflow-hidden">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="bg-slate-50 text-[10px] font-bold uppercase text-slate-400 border-b border-slate-100 tracking-wider">
                            <th className="p-3">Team Namespace</th>
                            <th className="p-3 text-right">Remove</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                          {activeTeams.length === 0 ? (
                            <tr>
                              <td colSpan={2} className="text-center py-6 text-slate-400 italic">No clusters attached.</td>
                            </tr>
                          ) : (
                            activeTeams.map((at) => (
                              <tr key={at.id} className="hover:bg-slate-50/50 transition-colors">
                                <td className="p-3 font-bold text-slate-800">
                                  {extractTeamMetadata(at.team, 'teamName')}
                                </td>
                                <td className="p-3 text-right">
                                  <button
                                    onClick={() => handleRemoveTeam(at.id)}
                                    className="text-slate-400 hover:text-red-600 transition-colors"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )
        }

        {/* Modal Block 2: Comprehensive Form Component Workflow node for creation of Task element rows */}
        {
          isTaskModalOpen && (
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded shadow-xl w-full max-w-lg border border-slate-100 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/60">
                  <h4 className="font-bold text-slate-800 text-base">Append Initiative Task Structure</h4>
                  <button onClick={() => setIsTaskModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X size={16} /></button>
                </div>

                <form onSubmit={handleCreateTask} className="p-6 space-y-4 text-sm text-slate-700">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Task Namespace Title</label>
                    <input
                      type="text" required placeholder="Provide task operational header name..."
                      value={newTaskName} onChange={(e) => setNewTaskName(e.target.value)}
                      className="w-full bg-slate-50/80 border border-slate-200 rounded p-2.5 outline-hidden text-slate-800 focus:bg-white focus:border-emerald-700 transition-colors font-medium"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Execution Allocation Priority</label>
                      <select
                        value={newTaskPriority} onChange={(e) => setNewTaskPriority(e.target.value)}
                        className="w-full bg-slate-50/80 border border-slate-200 rounded p-2.5 outline-hidden text-slate-800 focus:bg-white focus:border-emerald-700 transition-colors font-semibold"
                      >
                        <option value="Routine">Routine</option>
                        <option value="High">High</option>
                        <option value="Critical">Critical</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Start Timeline Buffer</label>
                      <input
                        type="date" value={newTaskStartDate} onChange={(e) => setNewTaskStartDate(e.target.value)}
                        className="w-full bg-slate-50/80 border border-slate-200 rounded p-2.5 outline-hidden text-slate-800 focus:bg-white focus:border-emerald-700 transition-colors font-medium"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Target Disposal Timeline Deadline</label>
                    <input
                      type="date" value={newTaskDeadline} onChange={(e) => setNewTaskDeadline(e.target.value)}
                      className="w-full bg-slate-50/80 border border-slate-200 rounded p-2.5 outline-hidden text-slate-800 focus:bg-white focus:border-emerald-700 transition-colors font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Operational Workspace Scope Parameters</label>
                    <input
                      type="text" required placeholder="Specify coordinating boards or parameters metrics..."
                      value={newTaskScope} onChange={(e) => setNewTaskScope(e.target.value)}
                      className="w-full bg-slate-50/80 border border-slate-200 rounded p-2.5 outline-hidden text-slate-800 focus:bg-white focus:border-emerald-700 transition-colors font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Descriptive Specification Statement Documentation</label>
                    <textarea
                      rows={3} required placeholder="State actionable objectives and processing workflows guidelines..."
                      value={newTaskDesc} onChange={(e) => setNewTaskDesc(e.target.value)}
                      className="w-full bg-slate-50/80 border border-slate-200 rounded p-2.5 outline-hidden text-slate-800 focus:bg-white focus:border-emerald-700 transition-colors resize-none font-medium"
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
                    <button
                      type="button" onClick={() => setIsTaskModalOpen(false)}
                      className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-500 font-bold text-xs uppercase tracking-wider rounded"
                    >
                      Abandons Entries
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 bg-[#064e3b] text-white font-bold text-xs uppercase tracking-wider rounded hover:bg-emerald-900 transition-colors shadow-sm"
                    >
                      Commit Entry Object
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )
        }

        {
          activeModal === "STATUS" && selectedTask && (
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fadeIn">
              <div className="bg-white rounded-xl border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden">
                <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/80">
                  <div>
                    <h4 className="text-sm font-bold text-slate-800">Modify Workflow Status</h4>
                    <p className="text-[11px] font-medium text-slate-400 mt-0.5 truncate max-w-[300px]">{selectedTask.name}</p>
                  </div>
                  <button onClick={() => setActiveModal(null)} className="p-1 hover:bg-slate-200 rounded-md transition text-slate-400 hover:text-slate-600">
                    <X size={16} />
                  </button>
                </div>
                <form onSubmit={handleChangeStatusSubmit} className="p-5 space-y-4 text-xs font-semibold">
                  <div className="space-y-1.5">
                    <label className="block text-slate-500 uppercase tracking-wide text-[10px]">Select Target Parameter Step</label>
                    <select
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-md text-slate-700 font-bold focus:outline-none focus:border-emerald-800"
                    >
                      <option value="In Progress">In Progress</option>
                      <option value="Deferred">Deferred</option>
                      <option value="Under Review">Under Review</option>
                      <option value="Pending">Pending</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-slate-500 uppercase tracking-wide text-[10px]">Operational Alteration Reason</label>
                    <textarea
                      value={modalReason}
                      onChange={(e) => setModalReason(e.target.value)}
                      placeholder="Provide precise justification logs for auditing metrics..."
                      rows={3}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-md text-slate-700 font-normal focus:outline-none focus:border-emerald-800"
                      required
                    />
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                    <button type="button" onClick={() => setActiveModal(null)} className="px-4 py-2 bg-slate-100 text-slate-600 rounded-md hover:bg-slate-200 transition">
                      Cancel
                    </button>
                    <button type="submit" disabled={isSubmitting} className="px-4 py-2 bg-[#064e3b] text-white rounded-md hover:bg-emerald-900 transition flex items-center gap-1.5 shadow-sm disabled:opacity-50">
                      {isSubmitting && <Loader2 size={12} className="animate-spin" />}
                      Save Modification
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )
        }

        {/* 2. MILESTONE TIME DEADLINE MANAGEMENT WINDOW */}
        {
          activeModal === "DEADLINE" && selectedTask && (
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fadeIn">
              <div className="bg-white rounded-xl border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden">
                <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/80">
                  <div>
                    <h4 className="text-sm font-bold text-slate-800">Shift Milestone Timeframe</h4>
                    <p className="text-[11px] font-medium text-slate-400 mt-0.5 truncate max-w-[300px]">{selectedTask.name}</p>
                  </div>
                  <button onClick={() => setActiveModal(null)} className="p-1 hover:bg-slate-200 rounded-md transition text-slate-400 hover:text-slate-600">
                    <X size={16} />
                  </button>
                </div>
                <form onSubmit={handleChangeDeadlineSubmit} className="p-5 space-y-4 text-xs font-semibold">
                  <div className="space-y-1.5">
                    <label className="block text-slate-500 uppercase tracking-wide text-[10px]">New Targets Execution Timeframe</label>
                    <input
                      type="datetime-local"
                      value={newDeadlineDate}
                      onChange={(e) => setNewDeadlineDate(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-md text-slate-700 font-bold focus:outline-none focus:border-emerald-800"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-slate-500 uppercase tracking-wide text-[10px]">Extension Adjustments Reasoning</label>
                    <textarea
                      value={modalReason}
                      onChange={(e) => setModalReason(e.target.value)}
                      placeholder="Why is this workspace target deadline window shifting?"
                      rows={3}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-md text-slate-700 font-normal focus:outline-none focus:border-emerald-800"
                      required
                    />
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                    <button type="button" onClick={() => setActiveModal(null)} className="px-4 py-2 bg-slate-100 text-slate-600 rounded-md hover:bg-slate-200 transition">
                      Cancel
                    </button>
                    <button type="submit" disabled={isSubmitting} className="px-4 py-2 bg-[#064e3b] text-white rounded-md hover:bg-emerald-900 transition flex items-center gap-1.5 shadow-sm disabled:opacity-50">
                      {isSubmitting && <Loader2 size={12} className="animate-spin" />}
                      Re-schedule Pipeline
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )
        }

        {/* Modal Block 3: Searchable multiple-selection setup for allocating Project Target Consumers/Beneficiaries */}
        {
          isBeneficiaryModalOpen && (
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded shadow-xl w-full max-w-md border border-slate-100 flex flex-col max-h-[80vh] animate-in fade-in zoom-in-95 duration-150">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/60">
                  <h4 className="font-bold text-slate-800 text-base">Allocate Target Stakeholder Vectors</h4>
                  <button onClick={() => setIsBeneficiaryModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X size={16} /></button>
                </div>

                <div className="p-5 bg-slate-50/50 border-b border-slate-100">
                  <div className="relative">
                    <Search className="absolute left-3 top-3 text-slate-400" size={16} />
                    <input
                      type="text"
                      placeholder="Filter records lookup list by namespace name key..."
                      value={beneficiarySearchTerm}
                      onChange={(e) => setBeneficiarySearchTerm(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded pl-9 pr-4 py-2 text-xs font-semibold outline-hidden text-slate-700 focus:border-emerald-700 focus:ring-1 focus:ring-emerald-700"
                    />
                  </div>
                </div>

                <div className="p-6 overflow-y-auto flex-1">
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2.5">Selectable Unallocated Stakeholders ({filteredUnassignedBeneficiaries.length})</span>

                  {filteredUnassignedBeneficiaries.length === 0 ? (
                    <p className="text-xs text-slate-400 italic text-center py-8 border border-dashed border-slate-200 rounded bg-slate-50/50">
                      No matching unallocated client registers found.
                    </p>
                  ) : (
                    <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
                      {filteredUnassignedBeneficiaries.map((b) => (
                        <div
                          key={b.beneficiaryId}
                          onClick={() => toggleBeneficiarySelection(b.beneficiaryId)}
                          className={`flex items-start gap-3 p-3 rounded border cursor-pointer select-none transition-colors ${selectedBeneficiaryIds.includes(b.beneficiaryId)
                            ? 'bg-emerald-50/60 border-emerald-300 text-emerald-950'
                            : 'bg-white border-slate-150 text-slate-700 hover:bg-slate-50/70'
                            }`}
                        >
                          <input
                            type="checkbox"
                            checked={selectedBeneficiaryIds.includes(b.beneficiaryId)}
                            onChange={() => { }} // Controlled via parent row container click handler interface structure wrapper
                            className="rounded text-emerald-700 focus:ring-emerald-600 mt-0.5 pointer-events-none"
                          />
                          <div className="text-xs">
                            <div className="font-bold tracking-tight">{b.name}</div>
                            {b.phoneNumber && <span className="text-[10px] text-slate-400 font-medium block mt-0.5">{b.phoneNumber}</span>}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="p-6 border-t border-slate-100 flex justify-end gap-2 bg-slate-50/40">
                  <button
                    type="button" onClick={() => setIsBeneficiaryModalOpen(false)}
                    className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-500 font-bold text-xs uppercase tracking-wider rounded"
                  >
                    Abort
                  </button>
                  <button
                    type="button"
                    disabled={selectedBeneficiaryIds.length === 0}
                    onClick={handleAssignBeneficiaries}
                    className="px-5 py-2 bg-[#064e3b] text-white font-bold text-xs uppercase tracking-wider rounded hover:bg-emerald-900 transition-colors disabled:opacity-40"
                  >
                    Link Target Nodes ({selectedBeneficiaryIds.length})
                  </button>
                </div>
              </div>
            </div>
          )
        }

      </div >
      {/* Project Status Mutation Modal Panel */}
      {isStatusModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center antialiased">
          {/* Dark Backdrop Mask */}
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm"
            onClick={() => !isUpdatingStatus && setIsStatusModalOpen(false)}
          />

          {/* Core Modal Sheet Container */}
          <div className="bg-white border border-slate-200 shadow-xl w-full max-w-md p-6 relative z-10 rounded-none space-y-5">
            <div className="space-y-1">
              <h3 className="text-base font-bold text-slate-900">Update Project Status</h3>
              <p className="text-xs text-slate-500">Modify the active operational phase parameter for this record profile.</p>
            </div>

            <div className="space-y-4">
              {/* Row Element: Current Context */}
              <div className="space-y-1.5 rounded-none">
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block">Current Status</label>
                <input
                  type="text"
                  disabled
                  value={project?.projectStatus || ""}
                  className="w-full bg-slate-100 border border-slate-200 text-slate-500 text-xs font-semibold uppercase tracking-wider p-3 select-none rounded-none cursor-not-allowed"
                />
              </div>

              {/* Row Element: Interactive Selection Target */}
              <div className="space-y-1.5 rounded-none">
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block">Target Phase Status</label>
                <select
                  value={selectedNewStatus}
                  onChange={(e) => setSelectedNewStatus(e.target.value)}
                  className="w-full bg-white border border-slate-200 text-slate-800 text-xs font-semibold p-3 outline-none focus:border-emerald-800 rounded-none cursor-pointer"
                >
                  {project?.projectStatus === 'Planned' && <option value="Active">Active</option>}
                  {project?.projectStatus === 'Active' && <option value="Planned">Planned</option>}
                </select>
              </div>

              {/* New Input Row Element: Reason field required by Spring Backend Record */}
              <div className="space-y-1.5 rounded-none">
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block">Reason for Change</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Provide brief justification statement context..."
                  value={statusChangeReason}
                  onChange={(e) => setStatusChangeReason(e.target.value)}
                  className="w-full bg-white border border-slate-200 text-slate-800 text-xs font-medium p-3 outline-none focus:border-emerald-800 rounded-none resize-none placeholder:text-slate-400"
                />
              </div>
            </div>

            {/* Trigger CTA Control Strip */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={isUpdatingStatus}
                onClick={() => {
                  setIsStatusModalOpen(false);
                  setStatusChangeReason(""); // Clear buffer string
                }}
                className="px-4 py-2.5 border border-slate-200 text-slate-600 hover:text-slate-800 font-semibold text-xs transition disabled:opacity-50 rounded-none"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isUpdatingStatus || !statusChangeReason.trim()}
                onClick={async () => {
                  if (!projectId) return;
                  setIsUpdatingStatus(true);
                  try {
                    // Matches your API map endpoint: /change-status
                    const response = await fetch(`${API_BASE_URL}/project/change-status`, {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      credentials: "include",
                      body: JSON.stringify({
                        projectId,
                        newStatus: selectedNewStatus,
                        reason: statusChangeReason.trim() // Maps smoothly to updateStatus.reason
                      })
                    });

                    if (response.ok) {
                      toast.success("Project status successfully updated");
                      if (project) project.projectStatus = selectedNewStatus;
                      setIsStatusModalOpen(false);
                      setStatusChangeReason(""); // Clear state reference on successful execution
                    } else {
                      toast.error("Failed to commit modified status payload context");
                    }
                  } catch (err) {
                    console.error(err);
                    toast.error("Network error saving new tracking tier value");
                  } finally {
                    setIsUpdatingStatus(false);
                  }
                }}
                className="px-4 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white font-semibold text-xs transition disabled:opacity-50 rounded-none disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed"
              >
                {isUpdatingStatus ? "Saving..." : "Apply Status Changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div >
  )
}
