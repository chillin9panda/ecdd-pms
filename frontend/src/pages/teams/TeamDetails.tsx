import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import {
  UserPlus,
  ChevronRight,
  Trash2,
  UserMinus,
  Calendar,
  Download,
  ChevronLeft,
  X,
  Check,
  Search,
} from 'lucide-react'
import { API_BASE_URL } from '../../config/api'
import { toast } from 'sonner'

interface TeamDetail {
  id: string
  memberCount: number
  name: string
  createdDate: string
  createdBy: Array<Record<string, string>>
  isActive: boolean
  leadBy: Array<Record<string, string>>
}

interface TeamMember {
  id: string
  employee: Array<Record<string, string>>
  isLeader: boolean
  joinedDate: string
  removedDate: string | null
}

interface ActiveProject {
  projectId: string
  projectName: string
  deadline: string
}

interface ActiveTask {
  taskId: string
  taskName: string
  taskPriority: string
  deadline: string
}

const TeamDetails = () => {
  const { teamId } = useParams<{ teamId: string }>()

  const [detail, setDetail] = useState<TeamDetail | null>(null)
  const [members, setMembers] = useState<TeamMember[]>([])
  const [projects, setProjects] = useState<ActiveProject[]>([])
  const [tasks, setTasks] = useState<ActiveTask[]>([])
  const [loading, setLoading] = useState(true)
  const [isLeaderModalOpen, setIsLeaderModalOpen] = useState(false);
  const [nonLeaders, setNonLeaders] = useState<{ id: string, name: string }[]>([]);
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAssigning, setIsAssigning] = useState(false);
  const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);
  const [nonMembers, setNonMembers] = useState<{ employeeId: string, name: string }[]>([]);
  const [selectedEmployeeIds, setSelectedEmployeeIds] = useState<string[]>([]);
  const [memberSearchTerm, setMemberSearchTerm] = useState('');
  const [isAssigningMembers, setIsAssigningMembers] = useState(false);
  const [leaders, setLeaders] = useState<{ id: string, name: string }[]>([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0)
  const memberPerPage = 5;

  const goToNextPage = () => setCurrentPage((prev) => Math.min(prev + 1, totalPages - 1));
  const goToPrevPage = () => setCurrentPage((prev) => Math.max(prev - 1, 0));

  const getVal = (arr: Array<Record<string, string>>, key: string) => {
    const obj = arr.find(item => item[key]);
    return obj ? obj[key] : 'N/A';
  }

  const fetchMembers = async (page: number) => {
    try {
      const res = await fetch(
        `${API_BASE_URL}/TeamMember/${teamId}/members?size=${memberPerPage}&page=${page}`,
        { credentials: "include" }
      );
      const data = await res.json();
      setMembers(data.teamMembers);
      setTotalPages(data.totalPages);
    } catch (err) {
      toast.error("Failed to load members");
    }
  }

  const fetchAllData = async () => {
    try {
      const [detailRes, projectsRes, tasksRes] = await Promise.all([
        fetch(`${API_BASE_URL}/team/detail/${teamId}`, { credentials: "include" }),
        fetch(`${API_BASE_URL}/ProjectAssignedTeam/active-projects/${teamId}`, { credentials: "include" }),
        fetch(`${API_BASE_URL}/ProjectAssignedTeam/active-tasks/${teamId}`, { credentials: "include" })
      ]);

      const detailData = await detailRes.json();
      const projectsData = await projectsRes.json();
      const tasksData = await tasksRes.json();

      setDetail(detailData);
      setProjects(projectsData.projects);
      setTasks(tasksData.tasks);
    } catch (err) {
      console.error("Error loading team details:", err);
    } finally {
      setLoading(false)
    }
  };

  const fetchLeaders = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/TeamMember/${teamId}/true`, {
        credentials: "include"
      });
      if (!res.ok) throw new Error("Failed to fetch leaders");
      const data = await res.json();
      setLeaders(data);
    } catch (error) {
      console.error("Error loading leaders:", error);
    }
  };

  useEffect(() => {
    if (teamId) fetchAllData();
    fetchLeaders()
  }, [teamId]);

  useEffect(() => {
    if (teamId) fetchMembers(currentPage);
  }, [teamId, currentPage]);

  const handleOpenLeaderModal = async () => {
    if (members.length === 0) {
      toast.error("No eligeable members found on team");
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/TeamMember/${teamId}/false`, { credentials: "include" })
      const data = await res.json();
      setNonLeaders(data);
      setIsLeaderModalOpen(true);
    } catch (error) {
      toast.error("Failed to load eligible members")
    }
  };

  const handleAssignLeaders = async () => {
    setIsAssigning(true);
    try {
      const response = await fetch(`${API_BASE_URL}/TeamMember/assign/leaders`, {
        credentials: "include",
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teamMemberIds: selectedMemberIds }),
      })

      if (response.ok) {
        toast.success("Leaders assigned successfully")
        setIsLeaderModalOpen(false)
        setSelectedMemberIds([])
        fetchAllData()
      }
    } catch (error) {
      toast.error("Failed to assign leaders")
    } finally {
      setIsAssigning(false)
    }
  }

  const handleOpenMemberModal = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/TeamMember/${teamId}/non-members`, {
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include'
      });
      const data = await res.json();
      setNonMembers(data);
      setIsMemberModalOpen(true);
    } catch (error) {
      toast.error("Failed to load available employees");
    }
  }

  const handleAssignMembers = async () => {
    setIsAssigningMembers(true);
    try {
      const response = await fetch(`${API_BASE_URL}/TeamMember/assign`, {
        credentials: 'include',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teamId: teamId,
          employeeIds: selectedEmployeeIds
        }),
      });

      if (response.ok) {
        toast.success("Personnel assigned to team");
        setIsMemberModalOpen(false);
        setSelectedEmployeeIds([]);
        setMemberSearchTerm('');
        fetchAllData();
      } else {
        const errorData = await response.json();
        toast.error(errorData.message || "Failed to add members");
      }
    } catch (error) {
      toast.error("Failed to assign members");
    } finally {
      setIsAssigningMembers(false);
    }
  };


  const handleRemoveMember = async (teamMemberId: string, employeeName: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/TeamMember/remove/${teamMemberId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });

      if (response.ok) {
        toast.success(`${employeeName} removed from team`);
        if (currentPage > 0 && members.length === 1) {
          setCurrentPage(prev => prev - 1);
        } else {
          fetchMembers(currentPage);
        }
        fetchAllData()
      } else {
        const errorData = await response.json();
        toast.error(errorData.message || "Failed to remove member");
      }
    } catch (error) {
      console.error("Removal error:", error);
      toast.error("Network error while removing member");
    }
  };

  const handleRemoveLeader = async (teamMemberId: string, employeeName: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/TeamMember/remove/leader/${teamMemberId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });

      if (response.ok) {
        toast.success(`${employeeName} removed from leaders`);
        if (currentPage > 0 && members.length === 1) {
          setCurrentPage(prev => prev - 1);
        } else {
          fetchMembers(currentPage);
        }
        fetchAllData()
        fetchLeaders()
      } else {
        const errorData = await response.json();
        toast.error(errorData.message || "Failed to remove leader");
      }
    } catch (error) {
      console.error("Removal error:", error);
      toast.error("Network error while removing member");
    }
  };

  if (loading || !detail) return <div className="p-12 text-center font-bold">Loading Team Systems...</div>

  return (
    <div className="min-h-screen bg-[#F5F7F6] p-4 md:p-12 font-sans text-slate-900">
      <div className="max-w-7xl mx-auto">

        {/* Header Section */}
        <header className="flex flex-col md:flex-row justify-between items-start mb-12 gap-6">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="bg-[#D9E6E0] text-[#4F7A66] px-3 py-1 rounded text-[10px] font-bold uppercase tracking-wider">
                Team Profile
              </span>
              <div className="flex items-center gap-1.5">
                <div className={`w-2 h-2 ${detail.isActive ? 'bg-[#1B5E20]' : 'bg-red-500'} rounded-full`}></div>
                <span className={`text-[11px] font-bold ${detail.isActive ? 'text-[#1B5E20]' : 'text-red-500'}`}>
                  {detail.isActive ? 'Is Active' : 'Inactive'}
                </span>
              </div>
            </div>
            <h1 className="text-5xl font-bold text-[#1A1A1A] tracking-tight">
              {detail.name}
            </h1>
            <div className="flex gap-10">
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Created Date</p>
                <p className="text-sm font-bold text-slate-700">{new Date(detail.createdDate).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Created By</p>
                <p className="text-sm font-bold text-slate-700">@{getVal(detail.createdBy, 'username')}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Member Count</p>
                <p className="text-sm font-bold text-slate-700">{detail.memberCount} Staff Members</p>
              </div>
            </div>
          </div>

          <button
            onClick={async () => {
              try {

                const response = await fetch(
                  `${API_BASE_URL}/team/export-activity/${teamId}`,
                  {
                    method: 'GET',
                    credentials: 'include'
                  }
                )

                if (!response.ok) {
                  throw new Error('Failed to export report')
                }

                const blob = await response.blob()

                const url = window.URL.createObjectURL(blob)

                const link = document.createElement('a')
                link.href = url
                link.download = 'team-activity-report.xlsx'

                document.body.appendChild(link)
                link.click()

                link.remove()
                window.URL.revokeObjectURL(url)

                toast.success('Report exported successfully')

              } catch (err) {
                console.error(err)
                toast.error('Failed to export report')
              }
            }}
            className="bg-[#064E3B] text-white px-8 py-3 rounded-md font-bold flex items-center justify-center gap-3 hover:bg-[#043d2e] transition-colors shadow-lg"
          >
            <Download size={18} />
            Export Report
          </button>

        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          {/* Left Column */}
          <div className="lg:col-span-4 space-y-8">

            {/* Team Leaders Card */}
            <section className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Team Leaders</h3>
                  <p className="text-xs text-slate-400 font-medium mt-0.5">Primary operational authorities</p>
                </div>
                <button
                  onClick={handleOpenLeaderModal}
                  title="Add team leader"
                  aria-label="Add team leader"
                  className="text-[#2E7D32] hover:text-[#1B5E20] transition-colors"
                >
                  <UserPlus size={16} strokeWidth={3} />
                </button>
              </div>

              <div className="space-y-3">
                {leaders && leaders.length > 0 ? (
                  leaders.map((leader) => (
                    <div key={leader.id} className="flex items-center justify-between p-4 bg-[#F1F4F2] rounded-xl group hover:bg-[#E9EDE9] transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="bg-[#C5E1E5] w-10 h-10 rounded-md flex items-center justify-center text-[10px] font-bold text-slate-700">
                          {leader.name ? leader.name.split(' ').map(n => n[0]).join('') : '??'}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-800">{leader.name}</p>
                          <p className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">Leadership</p>
                        </div>
                      </div>
                      <button
                        title="Remove Leader"
                        onClick={() => handleRemoveLeader(leader.id, leader.name)}
                      >
                        <UserMinus
                          size={18}
                          className="text-slate-300 group-hover:text-red-500 cursor-pointer transition-colors"
                        />
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="py-6 flex flex-col items-center justify-center border-2 border-dashed border-slate-100 rounded-xl">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">No Leaders Assigned</p>
                    <p className="text-[10px] text-slate-300 mt-1">Assign a member to lead this team.</p>
                  </div>
                )}
              </div>
            </section>

            {/* Active Projects Card - Only shows if projects exist */}
            {projects.length > 0 && (
              <section className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
                <h3 className="text-lg font-bold text-slate-900 mb-6">Active Projects</h3>
                <div className="space-y-6">
                  {projects.map((proj) => (
                    <div key={proj.projectId} className="flex items-center justify-between group">
                      <div className="flex gap-4">
                        <div className="w-1 rounded-full bg-[#66BB6A]"></div>
                        <div>
                          <p className="text-sm font-bold text-slate-800">{proj.projectName}</p>
                          <div className="flex items-center gap-1.5 text-slate-400 font-bold text-[9px] tracking-widest mt-1">
                            <Calendar size={12} /> ENDS {new Date(proj.deadline).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      <ChevronRight
                        size={20} className="text-slate-300 group-hover:text-slate-900 transition-all cursor-pointer" />
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Active Tasks Card - Only shows if tasks exist */}
            {tasks.length > 0 && (
              <section className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
                <h3 className="text-lg font-bold text-slate-900 mb-6">Active Tasks</h3>
                <div className="space-y-6">
                  {tasks.map((task) => (
                    <div key={task.taskId} className="flex items-center justify-between group">
                      <div className="flex gap-4">
                        <div className="w-1 rounded-full bg-[#A5D6A7]"></div>
                        <div>
                          <p className="text-sm font-bold text-slate-800">{task.taskName}</p>
                          <span
                            className="bg-[#37474F] text-white px-2 py-0.5 rounded text-[8px] font-bold uppercase mt-1 inline-block">
                            {task.taskPriority}
                          </span>
                        </div>
                      </div>
                      <ChevronRight size={20} className="text-slate-300 group-hover:text-slate-900 transition-all cursor-pointer" />
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Right Column - Team Members Table */}
          <div className="lg:col-span-8 bg-[#E9EDE9] rounded-2xl overflow-hidden shadow-sm flex flex-col">
            <div className="p-8 pb-4 flex justify-between items-end">
              <div>
                <h3 className="text-2xl font-bold text-slate-900">Team Members</h3>
                <p className="text-sm text-slate-500 font-medium mt-1">Full roster of assigned personnel</p>
              </div>
              <button
                onClick={handleOpenMemberModal}
                className="bg-[#BBD9C8] hover:bg-[#A9CCB8] text-[#1B5E20] px-4 py-2 rounded-lg font-bold text-xs flex items-center gap-2 transition-colors"
              >
                <UserPlus size={16} strokeWidth={3} /> + Add Member
              </button>
            </div>
            <div className="mt-8 bg-white flex-1 flex flex-col min-h-[450px]">
              {members.length > 0 ? (
                <>
                  <div className="overflow-x-auto flex-1">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-[#F1F4F2] text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                          <th className="px-8 py-4">Employee Name</th>
                          <th className="px-8 py-4">Joined Date</th>
                          <th className="px-8 py-4">Status</th>
                          <th className="px-8 py-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {members.map((m) => {
                          const empName = getVal(m.employee, 'name');
                          const isRemoved = !!m.removedDate;

                          return (
                            <tr key={m.id} className="group hover:bg-slate-50/50 transition-colors">
                              <td className="px-8 py-5">
                                <div className="flex items-center gap-4">
                                  <div className="w-8 h-8 bg-slate-100 rounded flex items-center justify-center text-[10px] font-bold text-slate-600">
                                    {empName.split(' ').map((n: string) => n[0]).join('')}
                                  </div>
                                  <div>
                                    <p className="text-sm font-bold text-slate-800">{empName}</p>
                                    <p className="text-[10px] font-medium text-slate-400 uppercase">
                                      {m.isLeader ? 'Team Leader' : 'Staff Member'}
                                    </p>
                                  </div>
                                </div>
                              </td>
                              <td className="px-8 py-5 text-sm font-medium text-slate-500">
                                {new Date(m.joinedDate).toLocaleDateString()}
                              </td>
                              <td className="px-8 py-5">
                                <span className={`text-[9px] font-bold uppercase px-2 py-1 rounded ${!isRemoved ? 'bg-[#E8F5E9] text-[#2E7D32]' : 'bg-[#FFEBEE] text-[#C62828]'
                                  }`}>
                                  {!isRemoved ? 'Active' : 'Removed'}
                                </span>
                              </td>
                              <td className="px-8 py-5 text-right">
                                {!isRemoved && (
                                  <button
                                    onClick={() => handleRemoveMember(m.id, empName)}
                                    className="p-2 text-slate-300 hover:text-red-500 transition-colors ml-auto block"
                                    title="Remove Member"
                                  >
                                    <Trash2 size={16} />
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Footer Section */}
                  <div className="mt-auto p-6 flex flex-col gap-4 bg-[#F1F4F2]">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-medium text-slate-500">
                        Showing page <span className="font-bold text-slate-900">
                          {currentPage + 1}
                        </span> of <span className="font-bold text-slate-900">{totalPages}</span>
                      </p>

                      <div className="flex gap-2">
                        <button
                          onClick={goToPrevPage}
                          disabled={currentPage === 0}
                          title="Previous page"
                          aria-label="Previous page"
                          className="..."
                        >
                          <ChevronLeft size={16} />
                        </button>
                        <button
                          onClick={goToNextPage}
                          disabled={currentPage >= totalPages - 1}
                          title="Next page"
                          aria-label="Next page"
                          className="..."
                        >
                          <ChevronRight size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
                  <div className="w-20 h-20 bg-[#F1F4F2] rounded-full flex items-center justify-center mb-4">
                    <UserMinus size={32} className="text-slate-300" />
                  </div>
                  <h4 className="text-lg font-bold text-slate-800">No Members found</h4>
                  <p className="text-sm text-slate-400 mt-1 max-w-[250px]">
                    There are currently no staff members assigned to this team.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div >

      {isLeaderModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsLeaderModalOpen(false)} />

          <div className="relative bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-white">
              <div>
                <h3 className="text-xl font-bold text-slate-800">Assign Leaders</h3>
                <p className="text-xs text-slate-400 font-medium">Select one or more members to promote</p>
              </div>
              <button
                onClick={() => setIsLeaderModalOpen(false)}
                className="text-slate-400 hover:text-slate-600">
                title="Close leader modal"
                aria-label="Close leader modal"
                <X size={20} />
              </button>
            </div>

            {/* Search Input */}
            <div className="p-4 bg-slate-50 border-b border-slate-100">
              <input
                type="text"
                placeholder="Search members..."
                className="w-full px-4 py-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-500/20 outline-none"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Scrollable List */}
            <div className="flex-1 overflow-y-auto p-2">
              {nonLeaders
                .filter(nl => nl.name.toLowerCase().includes(searchTerm.toLowerCase()))
                .map(member => (
                  <div
                    key={member.id}
                    onClick={() => {
                      setSelectedMemberIds(prev =>
                        prev.includes(member.id) ? prev.filter(id => id !== member.id) : [...prev, member.id]
                      )
                    }}
                    className={`flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all mb-1 ${selectedMemberIds.includes(member.id) ? 'bg-emerald-50 border-emerald-100 border' : 'hover:bg-slate-50 border border-transparent'
                      }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold ${selectedMemberIds.includes(member.id) ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-600'
                        }`}>
                        {member.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <span className={`text-sm font-bold ${selectedMemberIds.includes(member.id) ? 'text-emerald-900' : 'text-slate-700'}`}>
                        {member.name}
                      </span>
                    </div>
                    <div className={`w-5 h-5 rounded-md border flex items-center justify-center ${selectedMemberIds.includes(member.id) ? 'bg-emerald-600 border-emerald-600' : 'border-slate-300'
                      }`}>
                      {selectedMemberIds.includes(member.id) && <Check size={14} className="text-white" />}
                    </div>
                  </div>
                ))}
            </div>

            {/* Submit Section */}
            <div className="p-6 border-t border-slate-100 bg-slate-50 flex gap-3">
              <button
                onClick={() => setIsLeaderModalOpen(false)}
                className="flex-1 px-4 py-2.5 font-bold text-slate-500 hover:text-slate-700 transition-colors"
              >
                Cancel
              </button>
              <button
                disabled={selectedMemberIds.length === 0 || isAssigning}
                onClick={handleAssignLeaders}
                className="flex-1 bg-[#065F46] hover:bg-[#064E3B] text-white py-2.5 rounded-xl font-bold disabled:bg-slate-200 transition-all"
              >
                {isAssigning ? 'Assigning...' : `Assign ${selectedMemberIds.length} Leader${selectedMemberIds.length > 1 ? 's' : ''}`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/**Assign memebrs modal**/}
      {
        isMemberModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsMemberModalOpen(false)} />

            <div className="relative bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in fade-in zoom-in duration-200">
              <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-white">
                <div>
                  <h3 className="text-xl font-bold text-slate-800">Add Team Members</h3>
                  <p className="text-xs text-slate-400 font-medium">Select personnel to join the architecture</p>
                </div>
                <button onClick={() => setIsMemberModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                  title="Close member modal"
                  aria-label="Close member modal"
                  <X size={20} />
                </button>
              </div>

              {/* Search Input */}
              <div className="p-4 bg-slate-50 border-b border-slate-100">
                <div className="relative">
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search employees by name..."
                    className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
                    value={memberSearchTerm}
                    onChange={(e) => setMemberSearchTerm(e.target.value)}
                  />
                </div>
              </div>

              {/* Employee List */}
              <div className="flex-1 overflow-y-auto p-4 space-y-1">
                {nonMembers
                  .filter(nm => nm.name.toLowerCase().includes(memberSearchTerm.toLowerCase()))
                  .map(emp => (
                    <div
                      key={emp.employeeId}
                      onClick={() => {
                        setSelectedEmployeeIds(prev =>
                          prev.includes(emp.employeeId) ? prev.filter(id => id !== emp.employeeId) : [...prev, emp.employeeId]
                        )
                      }}
                      className={`flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all border ${selectedEmployeeIds.includes(emp.employeeId)
                        ? 'bg-emerald-50 border-emerald-200'
                        : 'hover:bg-slate-50 border-transparent'
                        }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-xs font-bold transition-colors ${selectedEmployeeIds.includes(emp.employeeId) ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-500'
                          }`}>
                          {emp.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <span className={`text-sm font-bold ${selectedEmployeeIds.includes(emp.employeeId) ? 'text-emerald-900' : 'text-slate-700'}`}>
                          {emp.name}
                        </span>
                      </div>
                      <div className={`w-5 h-5 rounded flex items-center justify-center transition-all border ${selectedEmployeeIds.includes(emp.employeeId) ? 'bg-emerald-600 border-emerald-600' : 'border-slate-300'
                        }`}>
                        {selectedEmployeeIds.includes(emp.employeeId) && <Check size={14} className="text-white" strokeWidth={3} />}
                      </div>
                    </div>
                  ))}

                {nonMembers.length === 0 && (
                  <div className="py-10 text-center text-slate-400 text-xs font-medium">
                    No available employees found.
                  </div>
                )}
              </div>

              {/* Action Footer */}
              <div className="p-6 border-t border-slate-100 bg-slate-50 flex gap-3">
                <button
                  onClick={() => setIsMemberModalOpen(false)}
                  className="flex-1 px-4 py-2.5 font-bold text-slate-500 hover:text-slate-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  disabled={selectedEmployeeIds.length === 0 || isAssigningMembers}
                  onClick={handleAssignMembers}
                  className="flex-1 bg-[#065F46] hover:bg-[#064E3B] text-white py-2.5 rounded-xl font-bold disabled:bg-slate-200 disabled:text-slate-400 transition-all shadow-md shadow-emerald-900/10"
                >
                  {isAssigningMembers ? 'Processing...' : `Add ${selectedEmployeeIds.length} Member${selectedEmployeeIds.length !== 1 ? 's' : ''}`}
                </button>
              </div>
            </div>
          </div>
        )
      }
    </div >
  )
}

export default TeamDetails
