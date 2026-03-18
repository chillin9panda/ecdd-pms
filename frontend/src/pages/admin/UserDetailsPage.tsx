import { ArrowLeft, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  ProfileSidebar,
  UserInformation,
  HistoryTable,
} from "../../components/employee/EmployeeDetails";
import ManageAccessModal from "../../components/modal/ManageAccessModal";
import { SERVER_URL } from "../../config/api";
import { ResetPasswordConfirmModal } from "../../components/modal/common";

interface EmployeeDetailsProps {
  userId: string;
}

const UserDetailsPage: React.FC<EmployeeDetailsProps> = ({ userId }) => {
  const [employee, setEmployee] = useState<any | null>(null);
  const [lastLogin, setLastLogin] = useState<string | null>(null);
  const [historyData, setHistoryData] = useState<any | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [initialLoading, setInitialLoading] = useState(true);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [isAccessModalOpen, setIsAccessModalOpen] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  const navigate = useNavigate();

  const fetchData = async () => {
    setInitialLoading(true);
    try {
      const [empRes, lastLogRes] = await Promise.all([
        fetch(`${SERVER_URL}/api/employee/details/${userId}`, {
          credentials: "include",
        }),
        fetch(`${SERVER_URL}/api/login-history/last-login/${userId}`, {
          credentials: "include",
        }),
      ]);

      if (empRes.ok) setEmployee(await empRes.json());
      if (lastLogRes.ok) setLastLogin(await lastLogRes.json());
    } catch (error) {
      toast.error("Failed to load profile data");
    } finally {
      setInitialLoading(false);
    }
  };

  useEffect(() => {
    if (userId) fetchData();
  }, [userId]);

  const fetchHistory = async () => {
    setHistoryLoading(true);
    try {
      const res = await fetch(
        `${SERVER_URL}/api/login-history/history/${userId}?page=${currentPage}&size=5`,
        { credentials: "include" },
      );
      if (res.ok) setHistoryData(await res.json());
    } catch (error) {
      console.error("Failed to load history");
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    if (userId) fetchHistory();
  }, [userId, currentPage]);

  const handleResetPassword = async () => {
    setIsResetting(true);
    try {
      const response = await fetch(
        `${SERVER_URL}/api/auth/reset-password/${employee.id}`,
        {
          method: "POST",
          credentials: "include",
        },
      );

      if (response.ok) {
        toast.success("Password has been reset successfully");
      } else {
        toast.error("Failed to reset password");
      }
    } catch (error) {
      toast.error("Network error occurred");
    } finally {
      setIsResetting(false);
      setIsResetModalOpen(false);
    }
  };

  if (initialLoading)
    return (
      <div className="p-20 flex justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-green-800" />
      </div>
    );

  if (!employee) return null;

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      {/* Navigation Header */}
      <button
        onClick={() => navigate("/admin/users")}
        className="flex items-center gap-2 text-gray-400 hover:text-green-800 transition-colors group"
      >
        <ArrowLeft
          size={18}
          className="group-hover:-translate-x-1 transition-transform"
        />
        <span className="font-bold text-xs uppercase tracking-widest">
          Back to Users
        </span>
      </button>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <ProfileSidebar employee={employee} lastLogin={lastLogin} />

        <div className="lg:col-span-2 space-y-6">
          <UserInformation employee={employee} />
          {localStorage.getItem("role") === "Admin" && (
            <>
              <div className="relative">
                {historyLoading && (
                  <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/50 backdrop-blur-[1px]">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-800" />
                  </div>
                )}
                <HistoryTable
                  data={historyData}
                  page={currentPage}
                  setPage={setCurrentPage}
                />
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4">
                <button className="flex-1 bg-green-800 text-white py-3 rounded-xl font-bold hover:bg-green-900 transition-colors shadow-lg shadow-green-900/10">
                  Edit Profile
                </button>

                <button
                  onClick={() => setIsResetModalOpen(true)}
                  className="flex-1 flex items-center justify-center gap-2 border border-red-100 text-red-600 py-3 rounded-xl font-bold hover:bg-red-50 transition-colors"
                >
                  <RefreshCw size={16} />
                  Reset Password
                </button>

                <button
                  onClick={() => setIsAccessModalOpen(true)}
                  className="flex-1 border border-gray-200 text-gray-600 py-3 rounded-xl font-bold hover:bg-gray-50 transition-colors"
                >
                  Manage Access
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* --- Manage Access Modal --- */}
      {isAccessModalOpen && (
        <ManageAccessModal
          userId={employee.id}
          username={employee.username}
          onClose={() => setIsAccessModalOpen(false)}
        />
      )}

      <ResetPasswordConfirmModal
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
        onConfirm={handleResetPassword}
        loading={isResetting}
        userName={`${employee.firstName} ${employee.lastName}`}
      />
    </div>
  );
};

export default UserDetailsPage;
