import { useState, useEffect } from 'react';
import {
  RefreshCw,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { API_BASE_URL } from '../../config/api';

// --- TYPE DEFINITIONS MATCHING SPRING BACKEND RECORDS ---
interface LoginAttemptLog {
  username: string;
  ipAddress: string;
  isSuccess: boolean;
  attemptDate: string;
}

interface TimeChangeLog {
  task: Record<string, string>[] | null;
  project: Record<string, string>[] | null;
  reason: string;
  timeChanged: string;
  changedFrom: string;
  changedTo: string;
  createDate: string;
  createdBy: Record<string, string>[];
}

interface SPChangeLog {
  task: Record<string, string>[] | null;
  project: Record<string, string>[] | null;
  reason: string;
  changedFrom: string;
  changedTo: string;
  createDate: string;
  createdBy: Record<string, string>[];
}

type TabType = 'LOGIN_ATTEMPTS' | 'TIME_CHANGES' | 'STATUS_CHANGES';
type ScopeType = 'PROJECT' | 'TASK';
type StatusSubFilter = 'STATUS' | 'PRIORITY';

export default function SystemLogs() {
  // Navigation & View States
  const [activeTab, setActiveTab] = useState<TabType>('LOGIN_ATTEMPTS');
  const [logScope, setLogScope] = useState<ScopeType>('PROJECT');
  const [statusSubFilter, setStatusSubFilter] = useState<StatusSubFilter>('STATUS');

  // Data Store Arrays
  const [loginLogs, setLoginLogs] = useState<LoginAttemptLog[]>([]);
  const [timeLogs, setTimeLogs] = useState<TimeChangeLog[]>([]);
  const [statusLogs, setSPLogs] = useState<SPChangeLog[]>([]);

  // Pagination Infrastructure
  const [currentPage, setCurrentPage] = useState<number>(0);
  const [pageSize, setPageSize] = useState<number>(10);
  const [totalElements, setTotalElements] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Safely extracts specific metadata strings from your backend List<Map<String, String>> structural response
  const extractNestedMeta = (metaList: Record<string, string>[] | null, lookupKey: string): string => {
    if (!metaList || !metaList.length) return '';
    const match = metaList.find(item => item[lookupKey]);
    return match ? match[lookupKey] : '';
  };

  // --- CORE DATA ASYNC FETCH DISPATCHER ---
  const fetchSystemLogs = async () => {
    setIsLoading(true);
    try {
      let endpoint = '';

      if (activeTab === 'LOGIN_ATTEMPTS') {
        endpoint = `${API_BASE_URL}/security/login-attempts?page=${currentPage}&size=${pageSize}&sort=attemptDate,desc`;
      }
      else if (activeTab === 'TIME_CHANGES') {
        endpoint = logScope === 'PROJECT'
          ? `${API_BASE_URL}/logs/ProjectTimeChange?page=${currentPage}&size=${pageSize}&sort=createdDate,desc`
          : `${API_BASE_URL}/logs/TaskTimeChange?page=${currentPage}&size=${pageSize}&sort=createdDate,desc`;
      }
      else if (activeTab === 'STATUS_CHANGES') {
        if (logScope === 'PROJECT') {
          endpoint = `${API_BASE_URL}/logs/ProjectStatuses?page=${currentPage}&size=${pageSize}&sort=createdDate,desc`;
        } else {
          // If viewing Task scope, dynamically flip between your Status and Priority endpoints
          endpoint = statusSubFilter === 'STATUS'
            ? `${API_BASE_URL}/logs/TaskStatus?page=${currentPage}&size=${pageSize}&sort=createdDate,desc`
            : `${API_BASE_URL}/logs/TaskPriority?page=${currentPage}&size=${pageSize}&sort=createdDate,desc`;
        }
      }

      const response = await fetch(endpoint, {
        credentials: 'include'
      });
      const data = await response.json();

      if (activeTab === 'LOGIN_ATTEMPTS') {
        setLoginLogs(data.loginAttempts || []);
        setTotalElements(data.totalElements || 0);
        setTotalPages(data.totalPages || 1);
      } else if (activeTab === 'TIME_CHANGES') {
        setTimeLogs(data.logs || []);
        setTotalElements(data.totalElements || 0);
        setTotalPages(data.totalPages || 1);
      } else if (activeTab === 'STATUS_CHANGES') {
        setSPLogs(data.logs || []);
        setTotalElements(data.totalElements || 0);
        setTotalPages(data.totalPages || 1);
      }
    } catch (error) {
      console.error("Pipeline failure fetching upstream log array mappings:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSystemLogs();
  }, [activeTab, logScope, statusSubFilter, currentPage, pageSize]);

  // Reset pagination indexes on tab variations
  const handleTabTransition = (tab: TabType) => {
    setActiveTab(tab);
    setCurrentPage(0);
    setTotalElements(0);
    setTotalPages(1);
  };

  return (
    <div className="bg-[#f8fafc] min-h-screen p-8 font-sans antialiased text-slate-600">

      {/* Upper Module Typography Header Section */}
      <div className="max-w-7xl mx-auto mb-8">
        <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-widest block mb-1">
          Enterprise Auditing
        </span>
        <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight mb-2">System Logs</h1>
        <p className="text-sm text-slate-500 max-w-3xl leading-relaxed">
          A complete, unfiltered master timeline overview displaying organizational project data streams,
          baseline adjustments, security authorizations, and workflow changes.
        </p>
      </div>

      {/* Main Table Interface Workspace Card */}
      <div className="max-w-7xl mx-auto bg-white rounded-sm shadow-xs border border-slate-100 overflow-hidden">

        {/* Core Subsystem Tabs Navigation Header */}
        <div className="px-6 pt-4 bg-white border-b border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex gap-8">
            <button
              onClick={() => handleTabTransition('LOGIN_ATTEMPTS')}
              className={`pb-4 text-sm font-semibold tracking-tight transition-all border-b-2 ${activeTab === 'LOGIN_ATTEMPTS' ? 'border-emerald-700 text-emerald-800' : 'border-transparent text-slate-400 hover:text-slate-600'
                }`}
            >
              Login Attempts
            </button>
            <button
              onClick={() => handleTabTransition('TIME_CHANGES')}
              className={`pb-4 text-sm font-semibold tracking-tight transition-all border-b-2 ${activeTab === 'TIME_CHANGES' ? 'border-emerald-700 text-emerald-800' : 'border-transparent text-slate-400 hover:text-slate-600'
                }`}
            >
              Time Changes
            </button>
            <button
              onClick={() => handleTabTransition('STATUS_CHANGES')}
              className={`pb-4 text-sm font-semibold tracking-tight transition-all border-b-2 ${activeTab === 'STATUS_CHANGES' ? 'border-emerald-700 text-emerald-800' : 'border-transparent text-slate-400 hover:text-slate-600'
                }`}
            >
              Status & Priority Changes
            </button>
          </div>

          {/* Dynamic Global Target Filters Dropdown Matrix */}
          {activeTab !== 'LOGIN_ATTEMPTS' && (
            <div className="pb-3 flex items-center flex-wrap gap-3 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="text-slate-400 font-medium">Log Type:</span>
                <select
                  value={logScope}
                  onChange={(e) => { setLogScope(e.target.value as ScopeType); setCurrentPage(0); }}
                  className="bg-slate-50 border border-slate-200 text-slate-700 font-semibold rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                >
                  <option value="PROJECT">All Projects Logs</option>
                  <option value="TASK">All Tasks Logs</option>
                </select>
              </div>

              {/* Auxiliary Sub-Filter specifically context-routed for Task Log Variant Separation */}
              {activeTab === 'STATUS_CHANGES' && logScope === 'TASK' && (
                <div className="flex items-center gap-1.5 border-l border-slate-200 pl-3">
                  <span className="text-slate-400 font-medium">Target Field:</span>
                  <select
                    value={statusSubFilter}
                    onChange={(e) => { setStatusSubFilter(e.target.value as StatusSubFilter); setCurrentPage(0); }}
                    className="bg-slate-50 border border-slate-200 text-slate-700 font-semibold rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                  >
                    <option value="STATUS">Task Status</option>
                    <option value="PRIORITY">Task Priority</option>
                  </select>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Live Rendering Table Data Container Grid */}
        <div className="overflow-x-auto relative min-h-[320px]">
          {isLoading && (
            <div className="absolute inset-0 bg-white/70 flex flex-col justify-center items-center gap-2 z-10">
              <RefreshCw className="animate-spin text-emerald-800" size={24} />
              <span className="text-xs font-semibold text-slate-400 tracking-wider uppercase">Syncing Active Records...</span>
            </div>
          )}

          <table className="w-full text-left border-collapse">

            {/* VIEW 1: LOGIN ATTEMPTS TRACE TIMELINE */}
            {activeTab === 'LOGIN_ATTEMPTS' && (
              <>
                <thead>
                  <tr className="text-[10px] uppercase font-bold text-slate-400 tracking-widest border-b border-slate-50 bg-slate-50/40">
                    <th className="px-6 py-4">Username</th>
                    <th className="px-6 py-4">IP Address</th>
                    <th className="px-6 py-4">Status Mapping</th>
                    <th className="px-6 py-4">Attempt Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 text-[13px]">
                  {loginLogs.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="text-center py-12 text-xs text-slate-400 font-medium">No recorded authentication cycles located.</td>
                    </tr>
                  ) : (
                    loginLogs.map((log, index) => (
                      <tr key={index} className="hover:bg-slate-50/30 transition-colors">
                        <td className="px-6 py-5 font-bold text-slate-800">{log.username}</td>
                        <td className="px-6 py-5 font-mono text-slate-500 text-xs">{log.ipAddress}</td>
                        <td className="px-6 py-5">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold leading-5 ${log.isSuccess ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-600'
                            }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${log.isSuccess ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                            {log.isSuccess ? 'Success' : 'Failed'}
                          </span>
                        </td>
                        <td className="px-6 py-5 text-slate-400 font-medium">{new Date(log.attemptDate).toLocaleString()}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </>
            )}

            {/* VIEW 2: TIME CHANGES AUDIT MASTER LEDGER */}
            {activeTab === 'TIME_CHANGES' && (
              <>
                <thead>
                  <tr className="text-[10px] uppercase font-bold text-slate-400 tracking-widest border-b border-slate-50 bg-slate-50/40">
                    <th className="px-6 py-4">Entity Context Name</th>
                    <th className="px-6 py-4">Delta Reason</th>
                    <th className="px-6 py-4">Duration Vector</th>
                    <th className="px-6 py-4">Shift Timeline Profile</th>
                    <th className="px-6 py-4">Modified By</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 text-[13px]">
                  {timeLogs.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center py-12 text-xs text-slate-400 font-medium">No global project schedule duration baseline modifications logged.</td>
                    </tr>
                  ) : (
                    timeLogs.map((log, index) => {
                      const pName = extractNestedMeta(log.project, 'projectName');
                      const tName = extractNestedMeta(log.task, 'taskName');
                      const operator = extractNestedMeta(log.createdBy, 'username') || 'System Core';

                      return (
                        <tr key={index} className="hover:bg-slate-50/30 transition-colors">
                          <td className="px-6 py-5">
                            <div className="font-bold text-slate-800 leading-tight">
                              {logScope === 'PROJECT' ? (pName || 'All System Projects') : (tName || 'Global Task Context')}
                            </div>
                            <div className="text-[10px] font-mono text-emerald-800 mt-0.5 uppercase tracking-wider font-semibold">
                              {logScope}
                            </div>
                          </td>
                          <td className="px-6 py-5 text-slate-600 max-w-xs truncate" title={log.reason}>
                            {log.reason || <span className="text-slate-300 italic">No statement declared</span>}
                          </td>
                          <td className="px-6 py-5 text-slate-700 font-semibold">{log.timeChanged}</td>
                          <td className="px-6 py-5 text-xs text-slate-500 font-medium">
                            <div className="flex flex-col gap-0.5">
                              <span>From: <strong className="text-slate-700">{new Date(log.changedFrom).toLocaleDateString()}</strong></span>
                              <span>To: <strong className="text-slate-700">{new Date(log.changedTo).toLocaleDateString()}</strong></span>
                            </div>
                          </td>
                          <td className="px-6 py-5">
                            <div className="font-bold text-slate-800">{operator}</div>
                            <div className="text-[10px] text-slate-400 mt-0.5">{new Date(log.createDate).toLocaleString()}</div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </>
            )}

            {/* VIEW 3: PIPELINE WORKFLOW STATUS & PRIORITY CHANGES TRANSITION GRID */}
            {activeTab === 'STATUS_CHANGES' && (
              <>
                <thead>
                  <tr className="text-[10px] uppercase font-bold text-slate-400 tracking-widest border-b border-slate-50 bg-slate-50/40">
                    <th className="px-6 py-4">Entity Context Name</th>
                    <th className="px-6 py-4">Operational Reason</th>
                    <th className="px-6 py-4">Historical State</th>
                    <th className="px-6 py-4">Targeted State</th>
                    <th className="px-6 py-4">Authorization Header</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 text-[13px]">
                  {statusLogs.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center py-12 text-xs text-slate-400 font-medium">No application workflow variations tracked on this stream space.</td>
                    </tr>
                  ) : (
                    statusLogs.map((log, index) => {
                      const pName = extractNestedMeta(log.project, 'projectName');
                      const tName = extractNestedMeta(log.task, 'taskName');
                      const operator = extractNestedMeta(log.createdBy, 'username') || 'System';

                      return (
                        <tr key={index} className="hover:bg-slate-50/30 transition-colors">
                          <td className="px-6 py-5">
                            <div className="font-bold text-slate-800 leading-tight">
                              {logScope === 'PROJECT' ? (pName || 'All System Projects') : (tName || 'Global Task Context')}
                            </div>
                            <div className="text-[10px] font-mono text-emerald-800 mt-0.5 uppercase tracking-wider font-semibold">
                              {logScope} • {logScope === 'TASK' ? statusSubFilter : 'STATUS'}
                            </div>
                          </td>
                          <td className="px-6 py-5 text-slate-600 max-w-xs truncate" title={log.reason}>
                            {log.reason || <span className="text-slate-300 italic">Unassigned trigger execution logic</span>}
                          </td>
                          <td className="px-6 py-5">
                            <span className="px-2 py-1 bg-slate-100 text-slate-600 font-medium rounded text-xs border border-slate-200/60">
                              {log.changedFrom || 'NULL'}
                            </span>
                          </td>
                          <td className="px-6 py-5">
                            <span className="px-2 py-1 bg-emerald-50 text-emerald-800 font-bold rounded text-xs border border-emerald-100/80">
                              {log.changedTo}
                            </span>
                          </td>
                          <td className="px-6 py-5">
                            <div className="font-bold text-slate-800">{operator}</div>
                            <div className="text-[10px] text-slate-400 mt-0.5">{new Date(log.createDate).toLocaleString()}</div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </>
            )}

          </table>
        </div>

        {/* Standard Pagination Framework Footer Navigation segment */}
        <div className="border-t border-slate-50 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 bg-white text-xs text-slate-500 font-medium">
          <div className="flex items-center gap-4">
            <span>Showing <strong className="text-slate-800">{totalElements === 0 ? 0 : (currentPage * pageSize) + 1}-{Math.min((currentPage + 1) * pageSize, totalElements)}</strong> of <strong className="text-slate-800">{totalElements}</strong> entries</span>
            <div className="flex items-center gap-1.5">
              <span>Rows per page:</span>
              <select
                value={pageSize}
                onChange={(e) => { setPageSize(Number(e.target.value)); setCurrentPage(0); }}
                className="bg-slate-50 border border-slate-200 rounded px-1.5 py-1 text-slate-700 font-semibold focus:outline-none"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              disabled={currentPage === 0}
              onClick={() => setCurrentPage(prev => prev - 1)}
              className="p-1.5 rounded border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 transition-colors disabled:pointer-events-none"
            >
              <ChevronLeft size={14} />
            </button>

            {Array.from({ length: totalPages }).map((_, idx) => {
              if (idx === 0 || idx === totalPages - 1 || (idx >= currentPage - 1 && idx <= currentPage + 1)) {
                return (
                  <button
                    key={idx}
                    onClick={() => setCurrentPage(idx)}
                    className={`px-3 py-1.5 rounded font-bold transition-colors ${currentPage === idx ? 'bg-emerald-800 text-white' : 'border border-transparent hover:bg-slate-50 text-slate-600'
                      }`}
                  >
                    {idx + 1}
                  </button>
                );
              }
              if (idx === 1 || idx === totalPages - 2) {
                return <span key={idx} className="px-1 text-slate-300">...</span>;
              }
              return null;
            })}

            <button
              disabled={currentPage === totalPages - 1 || totalPages === 0}
              onClick={() => setCurrentPage(prev => prev + 1)}
              className="p-1.5 rounded border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 transition-colors disabled:pointer-events-none"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
