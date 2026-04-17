import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Pencil, ShieldAlert, History, User,
  ShieldCheck, ExternalLink, Loader2,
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
  ipAddress: string
  attemptDate: string
  isSuccess: boolean
}

const UserAdmin = () => {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();

  const [userData, setUserData] = useState<UserDetail | null>(null);
  const [loginHistory, setLoginHistory] = useState<LoginAttempt[]>([]);
  const [loading, setLoading] = useState(true);
  const [resetting, setResetting] = useState(false);

  const getMapValue = (list: Array<Record<string, string>> | null | undefined, key: string) => {
    if (!list) return null;
    const found = list.find(map => map[key]);
    return found ? found[key] : null;
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [userRes, securityRes] = await Promise.all([
        fetch(`${API_BASE_URL}/user/detail/${userId}`, { credentials: "include" }),
        fetch(`${API_BASE_URL}/security/login-attempt/${userId}`, { credentials: "include" })
      ]);

      if (userRes.ok) setUserData(await userRes.json());
      if (securityRes.ok) {
        const data = await securityRes.json();
        setLoginHistory(data.loginAttempts || []);
      }
    } catch (err) {
      toast.error("Failed to load user information");
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleResetPassword = async () => {
    setResetting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/user/ResetPassword/${userId}`, {
        method: 'POST',
        credentials: "include"
      });
      if (res.ok) toast.success("Password reset email/notification sent");
      else toast.error("Failed to reset password");
    } catch {
      toast.error("Network error");
    } finally {
      setResetting(false);
    }
  };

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
      {/* Top Profile Bar */}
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
        {/* Account Identity */}
        <div className="col-span-12 md:col-span-4 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center gap-2 mb-6">
            <User size={16} className="text-gray-400" />
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Account Identity</h3>
          </div>
          <div className="space-y-4">
            <div>
              <p className="text-[10px] text-gray-400 font-bold mb-1">USERNAME</p>
              <p className="text-lg font-bold text-gray-800">{userData.username}</p>
            </div>
            <div>
              <p className="text-[10px] text-gray-400 font-bold mb-2 uppercase">Associated Employee</p>
              {empId ? (
                <div className="flex items-center justify-between p-3 bg-gray-50 border border-gray-100 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="bg-blue-100 p-2 rounded-lg text-blue-600"><User size={16} /></div>
                    <div>
                      <p className="text-xs font-bold text-gray-800 leading-tight">{empName}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => navigate(`/admin/employee/${empId}`)}
                    className="text-gray-300 hover:text-emerald-700 transition-colors"
                  >
                    <ExternalLink size={16} />
                  </button>
                </div>
              ) : (
                <p className="text-xs text-gray-400 italic">No associated employee</p>
              )}
            </div>
          </div>
        </div>

        {/* Audit Trail */}
        <div className="col-span-12 md:col-span-4 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center gap-2 mb-6">
            <History size={16} className="text-gray-400" />
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Audit Trail</h3>
          </div>
          <div className="space-y-6">
            <div>
              <p className="text-[10px] text-gray-400 font-bold mb-1 uppercase">Created Date</p>
              <p className="text-lg font-bold text-gray-800 leading-tight">
                {new Date(userData.createdDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
              </p>
              <p className="text-xs text-gray-400">
                {new Date(userData.createdDate).toLocaleTimeString()}
              </p>
            </div>
            <div>
              <p className="text-[10px] text-gray-400 font-bold mb-2 uppercase">Created By</p>
              <div className="flex items-center gap-2">
                <div className="bg-orange-100 text-orange-600 px-2 py-1 rounded-md text-[10px] font-bold uppercase">
                  {getMapValue(userData.createdBy, "username")?.substring(0, 2) ?? "System"}
                </div>
                <p className="text-xs font-bold text-gray-800">{getMapValue(userData.createdBy, "username")}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Access Status */}
        <div className="col-span-12 md:col-span-4 bg-white rounded-2xl shadow-sm border border-gray-100 p-6 relative overflow-hidden">
          <div className="flex items-center gap-2 mb-6">
            <ShieldAlert size={16} className="text-gray-400" />
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Access Status</h3>
          </div>

          <div className="flex justify-between items-center mb-6">
            <div>
              <p className="text-sm font-bold text-gray-800">Account Status</p>
              <p className="text-[10px] text-gray-400">Status: {userData.isBlocked ? "Blocked" : "Active"}</p>
            </div>
            <div className={`w-10 h-5 rounded-full flex items-center px-1 transition-colors ${userData.isBlocked ? 'bg-red-500' : 'bg-emerald-600'}`}>
              <div className={`w-3.5 h-3.5 bg-white rounded-full transition-all ${userData.isBlocked ? 'ml-0' : 'ml-auto'}`}></div>
            </div>
          </div>

          {userData.isBlocked && (
            <div className="mt-4 border-l-2 border-red-600 pl-4 space-y-3 animate-in slide-in-from-left-2">
              <p className="text-[10px] font-bold text-red-600 uppercase tracking-widest">Restricted</p>
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Block Reason</p>
                <div className="bg-gray-100 p-3 rounded-xl text-xs text-gray-600 leading-relaxed italic">
                  "{userData.blockReason || "No reason provided"}"
                </div>
              </div>
              <div className="flex justify-between">
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase">Blocked Date</p>
                  <p className="text-xs font-bold text-gray-800">
                    {userData.blockedDate ? new Date(userData.blockedDate).toLocaleDateString() : 'N/A'}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-bold text-gray-400 uppercase">Blocked By</p>
                  <p className="text-xs font-bold text-gray-800">{getMapValue(userData.blockedBy, "username") || "System"}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Login History Table */}
        <div className="col-span-12 bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <h2 className="text-lg font-bold text-gray-800 mb-8">Login History</h2>
          {loginHistory.length > 0 ? (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-[10px] text-gray-400 text-left border-b">
                  <th className="pb-4 font-bold uppercase tracking-widest">IP Address</th>
                  <th className="pb-4 font-bold uppercase tracking-widest">Access Date</th>
                  <th className="pb-4 font-bold uppercase tracking-widest text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {loginHistory.map((log, idx) => (
                  <LoginRow
                    key={idx}
                    ip={log.ipAddress}
                    date={log.attemptDate}
                    status={log.isSuccess ? 'SUCCESS' : 'FAILED'}
                  />
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-sm text-gray-400 text-center py-10">No login attempts recorded.</p>
          )}
        </div>
      </div>
    </div>
  );
};

const LoginRow = ({ ip, date, status }: { ip: string; date: string; status: string }) => (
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

export default UserAdmin;
