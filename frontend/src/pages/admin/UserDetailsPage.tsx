import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Pencil, ShieldAlert, History, User,
  ShieldCheck, ExternalLink, Loader2,
  Trash2, Plus, X, ChevronLeft, ChevronRight
} from 'lucide-react';
import { API_BASE_URL } from '../../config/api';
import { toast } from 'sonner';

interface UserDetail {
  id: string;
  username: string;
  isBlocked: boolean;
  blockReason: string | null;
  createdDate: string;
  employee: Array<Record<string, string>> | null;
  createdBy: Array<Record<string, string>>;
  blockedDate: string | null;
  blockedBy: Array<Record<string, string>> | null;
}

interface LoginAttempt {
  ipAddress: string;
  attemptDate: string;
  isSuccess: boolean;
}

interface Role {
  id: string;
  name: string;
  createdDate: string;
}

interface AssignedRole {
  id: string;
  user: Array<Record<string, string>>;
  role: Array<Record<string, string>>;
  assignedBy: Array<Record<string, string>> | null;
  assignedDate: string;
}

const LoginRow: React.FC<{ ip: string; date: string; status: string }> = ({ ip, date, status }) => (
  <tr className="group hover:bg-gray-50/50 transition-colors">
    <td className="py-4 font-mono text-gray-400 font-medium text-xs">{ip}</td>
    <td className="py-4 text-gray-600 font-medium">{new Date(date).toLocaleString()}</td>
    <td className="py-4 text-right">
      <span className={`text-[8px] font-bold px-3 py-1 rounded-full border ${status === 'SUCCESS'
        ? 'bg-emerald-50 text-emerald-600 border-emerald-100'
        : 'bg-red-50 text-red-500 border-red-100'
        }`}>
        • {status}
      </span>
    </td>
  </tr>
);

const UserAdmin: React.FC = () => {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();

  const [isBlockModalOpen, setIsBlockModalOpen] = useState(false)
  const [blockReason, setBlockReason] = useState('')
  const [pendingBlockUserId, setPendingBlockUserId] = useState<string | null>(null)

  const [userData, setUserData] = useState<UserDetail | null>(null);
  const [loginHistory, setLoginHistory] = useState<LoginAttempt[]>([]);
  const [loading, setLoading] = useState(true);
  const [resetting, setResetting] = useState(false);
  const [assignedRoles, setAssignedRoles] = useState<AssignedRole[]>([]);
  const [availableRoles, setAvailableRoles] = useState<Role[]>([]);
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [selectedRoleIds, setSelectedRoleIds] = useState<string[]>([]);
  const [isAssigning, setIsAssigning] = useState(false);
  const [currentPage, setCurrentPage] = useState<number>(0);
  const pageSize: number = 5;

  const getMapValue = (list: Array<Record<string, string>> | null | undefined, key: string): string => {
    if (!list || !Array.isArray(list)) return "";
    const found = list.find(map => map && map[key] !== undefined);
    return found ? found[key] : "";
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [userRes, securityRes, rolesRes, assignedRolesRes] = await Promise.all([
        fetch(`${API_BASE_URL}/user/detail/${userId}`, { credentials: "include" }),
        fetch(`${API_BASE_URL}/security/login-attempt/${userId}`, { credentials: "include" }),
        fetch(`${API_BASE_URL}/role/non-assigned/${userId}`, { credentials: "include" }),
        fetch(`${API_BASE_URL}/AssignedRole/roles/${userId}`, { credentials: "include" })
      ]);

      if (userRes.ok) setUserData(await userRes.json());
      if (securityRes.ok) {
        const data = await securityRes.json();
        setLoginHistory(data.loginAttempts || []);
      }
      if (rolesRes.ok) {
        const data = await rolesRes.json();
        setAvailableRoles(data.roles || []);
      }
      if (assignedRolesRes.ok) {
        const data = await assignedRolesRes.json();
        setAssignedRoles(data.assignedRoles || []);
      }
    } catch (err) {
      toast.error("Error fetching data");
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleToggleBlock = async () => {
    if (!userData) return

    // CASE 1: currently blocked → unblock directly
    if (userData.isBlocked) {
      try {
        const response = await fetch(
          `${API_BASE_URL}/user/toggle-block/${userData.id}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ blockReason: null })
          }
        )

        const data = await response.json()

        if (response.ok) {
          toast.success(data.message || 'User unblocked')
          fetchData()
        } else {
          toast.error(data.message || 'Failed to unblock user')
        }
      } catch (err) {
        console.error(err)
        toast.error('Something went wrong')
      }

      return
    }

    // CASE 2: active → open modal for block reason
    setPendingBlockUserId(userData.id)
    setIsBlockModalOpen(true)
  }

  const handleConfirmBlock = async () => {
    if (!pendingBlockUserId) return

    try {
      const response = await fetch(
        `${API_BASE_URL}/user/toggle-block/${pendingBlockUserId}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            blockReason: blockReason
          })
        }
      )

      const data = await response.json()

      if (response.ok) {
        toast.success(data.message || 'User blocked')

        setIsBlockModalOpen(false)
        setBlockReason('')
        setPendingBlockUserId(null)

        fetchData()
      } else {
        toast.error(data.message || 'Failed to block user')
      }
    } catch (err) {
      console.error(err)
      toast.error('Something went wrong')
    }
  }

  const handleAssignRoles = async () => {
    if (selectedRoleIds.length === 0) return;
    setIsAssigning(true);
    try {
      const res = await fetch(`${API_BASE_URL}/AssignedRole/assign/multiple/${userId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roleIds: selectedRoleIds }),
        credentials: "include"
      });
      if (res.ok) {
        toast.success("Roles assigned successfully");
        setIsRoleModalOpen(false);
        setSelectedRoleIds([]);
        fetchData();
      }
    } finally {
      setIsAssigning(false);
    }
  };

  const handleRevokeRole = async (roleId: string) => {
    if (!roleId || !userId) return;
    try {
      const res = await fetch(`${API_BASE_URL}/AssignedRole/revoke`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roleId, userId }),
        credentials: "include"
      });
      if (res.ok) {
        toast.success("Role revoked");
        fetchData();
      } else {
        toast.error("Failed to revoke role");
      }
    } catch {
      toast.error("Network error");
    }
  };

  const handleResetPassword = async () => {
    setResetting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/user/ResetPassword/${userId}`, {
        method: 'POST',
        credentials: "include"
      });
      const data = await res.json()
      if (res.ok) toast.success(data.message || "Password reset successfull");
      else toast.error(data.message || "Failed to reset password");
    } catch {
      toast.error("Network error");
    } finally {
      setResetting(false);
    }
  };

  const totalPages = Math.ceil(loginHistory.length / pageSize);
  const paginatedHistory = useMemo(() => {
    const start = currentPage * pageSize;
    return loginHistory.slice(start, start + pageSize);
  }, [loginHistory, currentPage]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4">
        <Loader2 className="animate-spin text-emerald-900" size={40} />
        <p className="text-sm font-medium text-gray-500 uppercase tracking-widest">Loading User Profile...</p>
      </div>
    );
  }

  if (!userData) return <div className="p-8 text-center">User not found.</div>;

  const empId = getMapValue(userData.employee, "employeeId");
  const empName = getMapValue(userData.employee, "name");

  return (
    <div className="max-w-6xl mx-auto p-8 bg-gray-50 min-h-screen font-sans">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-emerald-900 rounded-lg flex items-center justify-center text-white font-bold text-lg uppercase">
            {userData.username.substring(0, 2)}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{userData.username}</h1>
            <p className="text-[10px] font-mono text-gray-400 flex items-center gap-1 uppercase">
              <span className={`w-2 h-2 rounded-full ${userData.isBlocked ? 'bg-red-400' : 'bg-emerald-400'}`}></span> {userData.id}
            </p>
          </div>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 bg-white border border-gray-200 text-gray-700 px-4 py-1.5 rounded-lg text-sm font-semibold hover:bg-gray-50">
            <Pencil size={14} className="text-emerald-700" /> Edit Profile
          </button>
          <button
            onClick={handleResetPassword}
            disabled={resetting}
            className="flex items-center gap-2 bg-emerald-900 text-white px-4 py-1.5 rounded-lg text-sm font-semibold hover:bg-emerald-950 disabled:opacity-50"
          >
            {resetting ? <Loader2 size={14} className="animate-spin" /> : <ShieldCheck size={14} />}
            Reset Password
          </button>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Info Cards */}
        <div className="col-span-12 md:col-span-4 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center gap-2 mb-6">
            <User size={16} className="text-gray-400" />
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Account Identity</h3>
          </div>
          <div className="space-y-4">
            <div>
              <p className="text-[10px] text-gray-400 font-bold mb-1 uppercase tracking-widest">Username</p>
              <p className="text-lg font-bold text-gray-800">{userData.username}</p>
            </div>
            <div>
              <p className="text-[10px] text-gray-400 font-bold mb-2 uppercase tracking-widest">Associated Employee</p>
              {empId ? (
                <div className="flex items-center justify-between p-3 bg-gray-50 border border-gray-100 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="bg-blue-100 p-2 rounded-lg text-blue-600"><User size={16} /></div>
                    <p className="text-xs font-bold text-gray-800 leading-tight">{empName}</p>
                  </div>
                  <button onClick={() => navigate(`/admin/employees/${empId}`)} className="text-gray-300 hover:text-emerald-700 transition-colors">
                    <ExternalLink size={16} />
                  </button>
                </div>
              ) : <p className="text-xs text-gray-400 italic">No associated employee</p>}
            </div>
          </div>
        </div>

        <div className="col-span-12 md:col-span-4 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center gap-2 mb-6">
            <History size={16} className="text-gray-400" />
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Audit Trail</h3>
          </div>
          <div className="space-y-6">
            <div>
              <p className="text-[10px] text-gray-400 font-bold mb-1 uppercase tracking-widest">Created Date</p>
              <p className="text-lg font-bold text-gray-800 leading-tight">
                {new Date(userData.createdDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
              </p>
              <p className="text-xs text-gray-400">{new Date(userData.createdDate).toLocaleTimeString()}</p>
            </div>
            <div>
              <p className="text-[10px] text-gray-400 font-bold mb-2 uppercase tracking-widest">Created By</p>
              <div className="flex items-center gap-2">
                <div className="bg-orange-100 text-orange-600 px-2 py-1 rounded-md text-[10px] font-bold uppercase">
                  {getMapValue(userData.createdBy, "username")?.substring(0, 2) || "SY"}
                </div>
                <p className="text-xs font-bold text-gray-800">{getMapValue(userData.createdBy, "username") || "System"}</p>
              </div>
            </div>
          </div>
        </div>


        <div className="col-span-12 md:col-span-4 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">

          {/* Header */}
          <div className="flex items-center gap-2 mb-6">
            <ShieldAlert size={16} className="text-gray-400" />
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">
              Access Status
            </h3>
          </div>

          {/* Main toggle row */}
          <div
            onClick={handleToggleBlock}
            className="flex justify-between items-center mb-6 cursor-pointer"
          >
            <div>
              <p className="text-sm font-bold text-gray-800">Account Status</p>
              <p className="text-[10px] text-gray-400 uppercase">
                Current: {userData?.isBlocked ? "Blocked" : "Active"}
              </p>
            </div>

            {/* Toggle */}
            <div
              className={`w-10 h-5 rounded-full flex items-center px-1 transition-colors duration-200 ${userData?.isBlocked ? "bg-red-500" : "bg-emerald-600"
                }`}
            >
              <div
                className={`w-3.5 h-3.5 bg-white rounded-full transition-all duration-200 ${userData?.isBlocked ? "ml-0" : "ml-auto"
                  }`}
              />
            </div>
          </div>

          {/* Block reason */}
          {userData?.isBlocked && (
            <div className="mt-4 border-l-2 border-red-600 pl-4 space-y-3">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                Block Reason
              </p>

              <div className="bg-gray-100 p-3 rounded-xl text-xs text-gray-600 italic break-words">
                "{userData?.blockReason || "No reason provided"}"
              </div>
            </div>
          )}
        </div>


        {/* Roles and History Row */}
        <div className="grid grid-cols-12 gap-6 col-span-12">
          {/* Roles */}
          <div className="col-span-12 lg:col-span-4 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-2">
                <ShieldCheck size={18} className="text-emerald-700" />
                <h2 className="text-lg font-bold text-gray-800">Assigned Roles</h2>
              </div>
              <button onClick={() => setIsRoleModalOpen(true)} className="p-1.5 bg-emerald-50 text-emerald-700 rounded-lg hover:bg-emerald-100 transition">
                <Plus size={18} />
              </button>
            </div>
            <div className="space-y-2">
              {assignedRoles.length > 0 ? assignedRoles.map((ar) => (
                <div key={ar.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-100 group">
                  <span className="text-sm font-bold text-gray-700">{getMapValue(ar.role, "name") || "Unnamed Role"}</span>
                  <button onClick={() => handleRevokeRole(getMapValue(ar.role, "id"))} className="opacity-0 group-hover:opacity-100 p-1 text-red-400 hover:text-red-600 transition">
                    <Trash2 size={14} />
                  </button>
                </div>
              )) : <p className="text-xs text-gray-400 italic py-4">No roles assigned.</p>}
            </div>
          </div>

          {/* Login History */}
          <div className="col-span-12 lg:col-span-8 bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
            <h2 className="text-lg font-bold text-gray-800 mb-8">Login History</h2>
            {loginHistory.length > 0 ? (
              <div className="flex flex-col h-full">
                <div className="overflow-x-auto grow">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-[10px] text-gray-400 text-left border-b">
                        <th className="pb-4 font-bold uppercase tracking-widest">IP Address</th>
                        <th className="pb-4 font-bold uppercase tracking-widest">Access Date</th>
                        <th className="pb-4 font-bold uppercase tracking-widest text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {paginatedHistory.map((log, idx) => (
                        <LoginRow key={`${log.attemptDate}-${idx}`} ip={log.ipAddress} date={log.attemptDate} status={log.isSuccess ? 'SUCCESS' : 'FAILED'} />
                      ))}
                    </tbody>
                  </table>
                  {/* Pagination */}
                  <div className="mt-6 pt-6 border-t border-gray-50 flex items-center justify-between">
                    <p className="text-xs text-gray-500">Page {currentPage + 1} of {totalPages}</p>
                    <div className="flex gap-2">
                      <button onClick={() => setCurrentPage(p => p - 1)} disabled={currentPage === 0} className="p-1 border rounded-lg disabled:opacity-30"><ChevronLeft size={16} /></button>
                      <button onClick={() => setCurrentPage(p => p + 1)} disabled={currentPage + 1 >= totalPages} className="p-1 border rounded-lg disabled:opacity-30"><ChevronRight size={16} /></button>
                    </div>
                  </div>
                </div>
              </div>
            ) : <p className="text-sm text-gray-400 text-center py-10">No records.</p>}
          </div>
        </div>
      </div>

      {/* Modal */}
      {isBlockModalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white w-full max-w-md p-6 rounded-xl shadow-lg">

            <h2 className="text-sm font-bold mb-4">Block User</h2>

            <textarea
              className="w-full border rounded-lg p-3 text-sm"
              placeholder="Enter block reason..."
              value={blockReason}
              onChange={(e) => setBlockReason(e.target.value)}
            />

            <div className="flex justify-end gap-2 mt-4">
              <button
                onClick={() => {
                  setIsBlockModalOpen(false)
                  setBlockReason('')
                  setPendingBlockUserId(null)
                }}
                className="px-3 py-1 text-sm"
              >
                Cancel
              </button>

              <button
                onClick={handleConfirmBlock}
                className="px-3 py-1 bg-red-600 text-white rounded text-sm"
              >
                Block
              </button>
            </div>

          </div>
        </div>
      )}
      {isRoleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b flex justify-between items-center">
              <h3 className="font-bold">Assign Roles</h3>
              <button onClick={() => setIsRoleModalOpen(false)}><X size={20} /></button>
            </div>
            <div className="p-6 space-y-4 max-h-96 overflow-y-auto">
              {availableRoles.map(role => (
                <label key={role.id} className={`flex items-center gap-3 p-3 bg-gray-50 rounded-xl cursor-pointer hover:bg-emerald-50 transition border ${selectedRoleIds.includes(role.id) ? 'border-emerald-200' : 'border-transparent'}`}>
                  <input type="checkbox" className="w-4 h-4 accent-emerald-900" checked={selectedRoleIds.includes(role.id)} onChange={(e) => {
                    if (e.target.checked) setSelectedRoleIds([...selectedRoleIds, role.id]);
                    else setSelectedRoleIds(selectedRoleIds.filter(id => id !== role.id));
                  }} />
                  <span className="text-sm font-bold text-gray-700">{role.name}</span>
                </label>
              ))}
            </div>
            <div className="px-6 py-4 bg-gray-50 border-t flex justify-end gap-3">
              <button onClick={() => handleAssignRoles()} disabled={isAssigning || selectedRoleIds.length === 0} className="px-6 py-2 bg-emerald-900 text-white rounded-xl text-sm font-bold">
                {isAssigning ? "Assigning..." : `Assign (${selectedRoleIds.length})`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserAdmin;
