import { useState, useEffect } from "react";
import { Loader2, CheckCircle, ArrowLeft, Eye, Check, ChevronLeft, ChevronRight, FileText } from "lucide-react";
import { toast } from "sonner";
import { API_BASE_URL } from "../../config/api";

export default function Reports() {
  const [reports, setReports] = useState<any[]>([]);
  const [currentPage, setCurrentPage] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [totalElements, setTotalElements] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const [activePreview, setActivePreview] = useState<any | null>(null);
  const [isFetchPreviewLoading, setIsFetchPreviewLoading] = useState<boolean>(false);
  const [isApproving, setIsApproving] = useState<boolean>(false);
  const [activeExcelTab, setActiveExcelTab] = useState<number>(0);

  useEffect(() => {
    loadReports();
  }, [currentPage]);

  const loadReports = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/reports/list?page=${currentPage}&size=10`, {
        credentials: 'include',
        method: "GET"
      });
      if (response.ok) {
        const data = await response.json();
        setReports(data.reports || []);
        setTotalPages(data.totalPages || 0);
        setTotalElements(data.totalElements || 0);
      }
    } catch (err) {
      toast.error("Failed to read M&E structural report tracking state logs.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenPreview = async (reportId: string) => {
    setIsFetchPreviewLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/reports/preview/${reportId}`, {
        credentials: 'include',
      });
      if (response.ok) {
        const data = await response.json();
        // Keep track of the raw underlying ID for execution operations
        data.actualDbId = reportId;
        setActivePreview(data);
      } else {
        toast.error("Could not fetch inner file layout context string.");
      }
    } catch (err) {
      toast.error("Connection drops reading binary descriptor blocks.");
    } finally {
      setIsFetchPreviewLoading(false);
    }
  };

  const handleApproveReport = async () => {
    if (!activePreview) return;
    setIsApproving(true);
    try {
      const response = await fetch(`${API_BASE_URL}/reports/approve/${activePreview.actualDbId}`, {
        credentials: 'include',
        method: "POST"
      });
      if (response.ok) {
        toast.success("Project report officially approved and locked inside auditing state ledger.");
        setActivePreview({ ...activePreview, isApproved: true });
        loadReports(); // Refresh underlying table record states
      }
    } catch (err) {
      toast.error("Internal processing error logging administrative validation signature.");
    } finally {
      setIsApproving(false);
    }
  };

  const renderPreviewSheets = (rawMarkdown: string) => {
    const sheetsData = rawMarkdown.split("===NEXT_SHEET===");
    const tabLabels = ["Primary Matrix Ledger", "Burn Rate Projections Tracker"];
    const targetSheet = sheetsData[activeExcelTab] || "";
    const rows = targetSheet.split("\n").filter(r => r.trim().startsWith("|"));

    return (
      <div className="space-y-4">
        {sheetsData.length > 1 && (
          <div className="flex border-b border-slate-200 gap-2">
            {sheetsData.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveExcelTab(idx)}
                className={`px-4 py-2 text-xs font-bold border-b-2 transition-all ${activeExcelTab === idx ? "border-[#065F46] text-[#065F46]" : "border-transparent text-slate-400"
                  }`}
              >
                {tabLabels[idx] || `Sheet ${idx + 1}`}
              </button>
            ))}
          </div>
        )}

        {rows.length === 0 ? (
          <p className="text-xs font-mono text-slate-500 whitespace-pre-wrap">{targetSheet}</p>
        ) : (
          <div className="overflow-x-auto border border-slate-200 rounded-xl shadow-sm">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 font-bold text-slate-700">
                  {rows[0].split("|").map((cell, i) => cell.trim() && <th key={i} className="p-4">{cell.trim()}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-600">
                {rows.slice(2).map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-slate-50/80 transition-colors">
                    {row.split("|").map((cell, cIdx) => cell.trim() && <td key={cIdx} className="p-4">{cell.trim()}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  };

  // --- RENDERING CONDITIONAL VIEW: FULL VIEWPORT CANVAS AUDIT SCREEN ---
  if (activePreview) {
    return (
      <div className="fixed inset-0 bg-white z-50 flex flex-col text-slate-800 animate-in fade-in duration-200">
        <div className="bg-slate-50 border-b border-slate-200 px-8 py-5 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-4">
            <button onClick={() => { setActivePreview(null); setActiveExcelTab(0); }} className="p-2 hover:bg-slate-200/60 rounded-lg text-slate-500">
              <ArrowLeft size={18} />
            </button>
            <div>
              <span className="text-[10px] font-mono font-bold text-slate-400 uppercase">REPORT ID: {activePreview.reportId}</span>
              <h2 className="text-base font-bold text-slate-800 leading-tight">{activePreview.projectName} Evaluation Review</h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {activePreview.isApproved ? (
              <div className="px-4 py-2 bg-emerald-50 text-emerald-700 rounded-lg text-xs font-bold flex items-center gap-1.5 border border-emerald-200">
                <CheckCircle size={14} /> Approved & Signed
              </div>
            ) : (
              <button
                onClick={handleApproveReport}
                disabled={isApproving}
                className="px-5 py-2.5 bg-[#065F46] hover:bg-[#033B2A] text-white text-xs font-bold rounded-lg shadow-sm transition flex items-center gap-2 disabled:bg-slate-300"
              >
                {isApproving ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                Sign & Approve Statement
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-12 max-w-5xl mx-auto w-full space-y-8">
          <div className="border-b border-slate-100 pb-4 flex items-center justify-between text-[11px] text-slate-400 font-medium">
            <div className="flex items-center gap-1.5"><FileText size={14} /> Formal File Class Structure Summary</div>
            <div>Compiled System Timestamp: {activePreview.compiledAt}</div>
          </div>

          {activePreview.exportFormat === "PDF" ? (
            <div className="text-sm leading-relaxed text-slate-600 space-y-6 whitespace-pre-wrap antialiased font-normal">
              {activePreview.contentPreview}
            </div>
          ) : (
            <div className="space-y-4">
              {renderPreviewSheets(activePreview.contentPreview)}
            </div>
          )}
        </div>
      </div>
    );
  }

  // --- RENDERING BASE DASHBOARD LIST LAYOUT ---
  return (
    <div className="max-w-6xl mx-auto px-6 py-12 space-y-8 text-slate-800">
      <div>
        <h1 className="text-[#065F46] font-bold text-xl tracking-tight">M&E Quality Assurance Hub</h1>
        <p className="text-slate-500 text-sm mt-1">Audit background compilation pipelines, check data metrics variance tables, and approve tracking forms.</p>
      </div>

      {isLoading || isFetchPreviewLoading ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-20 flex flex-col items-center justify-center text-center space-y-4 shadow-sm min-h-[350px]">
          <Loader2 size={36} className="text-[#065F46] animate-spin" />
          <p className="text-xs font-bold text-slate-400">Synchronizing database log layers...</p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden flex flex-col justify-between min-h-[450px]">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-200/80 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                  <th className="p-4 pl-6">Report File Identifier Name</th>
                  <th className="p-4">Template Layout</th>
                  <th className="p-4">Generation Marker</th>
                  <th className="p-4">Audit Status</th>
                  <th className="p-4 pr-6 text-right">Fiduciary Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-600">
                {reports.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-12 text-center text-slate-400 font-normal">
                      No compiled statement tracks found recorded inside system state.
                    </td>
                  </tr>
                ) : (
                  reports.map((report) => (
                    <tr key={report.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="p-4 pl-6 font-bold text-slate-700 max-w-xs truncate">{report.name}</td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded text-[10px] font-bold ${report.fileType === "PDF" ? "bg-red-50 text-red-700 border border-red-100" : "bg-emerald-50 text-emerald-700 border border-emerald-100"
                          }`}>
                          {report.fileType}
                        </span>
                      </td>
                      <td className="p-4 text-slate-400 text-[11px] font-mono">
                        {new Date(report.createdDate).toLocaleDateString()}
                      </td>
                      <td className="p-4">
                        {report.isApproved ? (
                          <span className="text-emerald-600 flex items-center gap-1 font-bold text-[11px]"><CheckCircle size={14} /> Approved</span>
                        ) : (
                          <span className="text-amber-500 font-bold text-[11px]">Pending Approval</span>
                        )}
                      </td>
                      <td className="p-4 pr-6 text-right space-x-2">
                        <button
                          onClick={() => handleOpenPreview(report.id)}
                          className="p-2 hover:bg-slate-100 border border-slate-200 rounded-lg text-slate-600 inline-flex items-center gap-1.5 transition"
                          title="Open audit validation view"
                        >
                          <Eye size={13} /> <span className="text-[11px] font-bold">Inspect</span>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Table Footer Pagination Controls Bar */}
          {totalPages > 1 && (
            <div className="bg-slate-50/50 border-t border-slate-200/80 px-6 py-4 flex items-center justify-between text-xs font-bold text-slate-500">
              <div>Showing {reports.length} of {totalElements} indexed records</div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(0, prev - 1))}
                  disabled={currentPage === 0}
                  className="p-1.5 bg-white border border-slate-200 rounded-md hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ChevronLeft size={16} />
                </button>
                <span className="font-mono text-slate-700">Page {currentPage + 1} of {totalPages}</span>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(totalPages - 1, prev + 1))}
                  disabled={currentPage === totalPages - 1}
                  className="p-1.5 bg-white border border-slate-200 rounded-md hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
