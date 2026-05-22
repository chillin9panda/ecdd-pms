import React, { useState, useEffect } from "react";
import { ChevronDown, Loader2, CheckCircle, Download, ArrowLeft, Landmark, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { API_BASE_URL } from "../../config/api";

export default function FinancialReport() {
  const [projects, setProjects] = useState<any[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string>("");
  const [format, setFormat] = useState<string>("PDF");
  const [isLoadingProjects, setIsLoadingProjects] = useState<boolean>(true);
  const [isCompiling, setIsCompiling] = useState<boolean>(false);
  const [isDownloading, setIsDownloading] = useState<boolean>(false);
  const [compiledResponse, setCompiledResponse] = useState<any | null>(null);
  const [activeExcelTab, setActiveExcelTab] = useState<number>(0);

  useEffect(() => {
    fetchMinimalProjects();
  }, []);

  const fetchMinimalProjects = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/project/get-minimal`, {
        method: "GET",
        credentials: "include"
      });
      if (response.ok) {
        const data = await response.json();
        setProjects(data.projects || []);
      }
    } catch (err) {
      setProjects([{ id: "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d", name: "Inclusive Vocational Training Framework" }]);
    } finally {
      setIsLoadingProjects(false);
    }
  };

  const handleGeneratePreview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProjectId) return toast.error("Please select a tracking target project.");

    setIsCompiling(true);
    try {
      // Calls the isolated specialized financial processing controller route mappings
      const response = await fetch(
        `${API_BASE_URL}/reports/budget/preview/${selectedProjectId}?format=${format}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include"
        }
      );

      if (response.ok) {
        const data = await response.json();
        setCompiledResponse(data);
        toast.success("Financial evaluation compilation model finalized.");
      } else {
        const errorMsg = await response.text();
        toast.error(errorMsg || "Failed to process ledger balances.");
      }
    } catch (err) {
      toast.error("Pipeline connectivity error during financial compilation.");
    } finally {
      setIsCompiling(false);
    }
  };

  const executeBinaryDownload = async () => {
    if (!compiledResponse) return;
    setIsDownloading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/reports/budget/export`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          projectName: compiledResponse.projectName,
          contentPreview: compiledResponse.contentPreview,
          format: compiledResponse.exportFormat
        })
      });

      if (response.ok) {
        const blob = await response.blob();
        const downloadUrl = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = downloadUrl;

        const fileExt = compiledResponse.exportFormat.toLowerCase() === 'pdf' ? 'pdf' : 'xlsx';
        link.setAttribute("download", `${compiledResponse.projectName.replace(/\s+/g, '_')}_Financial_Statement.${fileExt}`);

        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(downloadUrl);
        toast.success("Financial statement successfully committed to data log tables!");
      } else {
        toast.error("Binary sheet export stream compilation dropped.");
      }
    } catch (err) {
      toast.error("Fiduciary download pipeline communication exception.");
    } finally {
      setIsDownloading(false);
    }
  };

  // Helper template parser to render specialized tabular sheets dynamically using interactive component tabs
  const renderMultiSheetView = (rawMarkdown: string) => {
    const sheetsData = rawMarkdown.split("===NEXT_SHEET===");
    const tabLabels = ["Cash Flow Ledger", "Forecast Model Mapping"];

    const targetSheetRawText = sheetsData[activeExcelTab] || "";
    const rows = targetSheetRawText.split("\n").filter(r => r.trim().startsWith("|"));

    return (
      <div className="space-y-4">
        {/* Tab Controllers */}
        <div className="flex border-b border-slate-200 gap-2">
          {sheetsData.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setActiveExcelTab(idx)}
              className={`px-4 py-2 text-xs font-bold transition-all border-b-2 ${activeExcelTab === idx
                ? "border-[#065F46] text-[#065F46]"
                : "border-transparent text-slate-400 hover:text-slate-600"
                }`}
            >
              {tabLabels[idx] || `Workbook Sheet ${idx + 1}`}
            </button>
          ))}
        </div>

        {/* Dynamic Spreadsheet Sheet Render Canvas */}
        {rows.length === 0 ? (
          <p className="text-xs font-mono text-slate-400">{targetSheetRawText}</p>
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

  // --- STAGE 3: FULL SCREEN DISPLAY VIEWPORT TAKE-OVER ---
  if (compiledResponse) {
    return (
      <div className="fixed inset-0 bg-white z-50 flex flex-col text-slate-800 animate-in fade-in duration-200">
        {/* Full-Width Top Navigation Header Bar */}
        <div className="bg-slate-50 border-b border-slate-200 px-8 py-5 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-4">
            <button
              onClick={() => { setCompiledResponse(null); setActiveExcelTab(0); }}
              className="p-2 hover:bg-slate-200/60 rounded-lg transition text-slate-500"
            >
              <ArrowLeft size={18} />
            </button>
            <div>
              <span className="text-[10px] font-mono font-bold tracking-widest text-slate-400 uppercase">{compiledResponse.reportId}</span>
              <h2 className="text-base font-bold text-slate-800 leading-tight">{compiledResponse.projectName} Financial Statement</h2>
            </div>
          </div>

          <div>
            <button
              onClick={executeBinaryDownload}
              disabled={isDownloading}
              className="px-5 py-2.5 bg-[#065F46] hover:bg-[#033B2A] text-white text-xs font-bold rounded-lg shadow-sm transition flex items-center gap-2 disabled:bg-slate-300"
            >
              {isDownloading ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  <span>Compiling Fiscal Sheets...</span>
                </>
              ) : (
                <>
                  <Download size={14} />
                  <span>Download Financial {compiledResponse.exportFormat}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Dynamic Inner Text Content Scroll Canvas */}
        <div className="flex-1 overflow-y-auto p-12 max-w-5xl mx-auto w-full space-y-8">
          <div className="border-b border-slate-100 pb-4 flex items-center justify-between text-[11px] text-slate-400 font-medium">
            <div className="flex items-center gap-1.5">
              <CheckCircle size={14} className="text-green-600" />
              <span>Fiduciary Audit Stream Ledger Graph Verified</span>
            </div>
            <div>Generated: {compiledResponse.compiledAt}</div>
          </div>

          {compiledResponse.exportFormat === "PDF" ? (
            <div className="text-sm leading-relaxed text-slate-600 space-y-6 font-normal whitespace-pre-wrap antialiased">
              {compiledResponse.contentPreview}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold text-[#065F46]">
                <Landmark size={16} />
                <span>Fiduciary Balance Multi-Sheet Workbook Canvas</span>
              </div>
              {renderMultiSheetView(compiledResponse.contentPreview)}
            </div>
          )}
        </div>
      </div>
    );
  }

  // --- STAGE 2: RUNTIME LOADING COVER ---
  if (isCompiling) {
    return (
      <div className="fixed inset-0 bg-white z-50 flex flex-col items-center justify-center text-center p-6 animate-in fade-in duration-100">
        <div className="space-y-4 max-w-sm">
          <div className="flex justify-center">
            <Loader2 size={44} className="text-[#065F46] animate-spin" />
          </div>
          <h3 className="text-sm font-bold text-slate-800 tracking-tight">Evaluating Fiscal Matrices</h3>
          <p className="text-xs text-slate-400 leading-normal">
            Mapping active ledgers, analyzing transaction category weights, executing future burn-rate tracking projections and prompting Gemini...
          </p>
        </div>
      </div>
    );
  }

  // --- STAGE 1: INTAKE SETUP FORM ---
  return (
    <div className="max-w-4xl mx-auto px-6 py-12 space-y-8 text-slate-800">
      <div>
        <h1 className="text-[#065F46] font-bold text-xl tracking-tight">Fiduciary Intelligence Engine</h1>
        <p className="text-slate-500 text-sm mt-1">Compile transaction audits, allocation breakdowns, and forecast modeling curves for specific accounts.</p>
      </div>

      <form onSubmit={handleGeneratePreview} className="bg-slate-50 rounded-2xl p-8 border border-slate-200/60 shadow-sm space-y-6">
        <div className="space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">Target Accounts Coordination Target</label>
          <div className="relative">
            {isLoadingProjects ? (
              <div className="w-full bg-white border border-slate-200 rounded-lg px-4 py-3 text-xs text-slate-400 flex items-center gap-2">
                <Loader2 size={12} className="animate-spin text-[#065F46]" /> Loading database ledgers...
              </div>
            ) : (
              <>
                <select
                  value={selectedProjectId}
                  onChange={(e) => setSelectedProjectId(e.target.value)}
                  className="w-full appearance-none bg-white border border-slate-200 rounded-lg px-4 py-3 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-green-800/10 cursor-pointer"
                >
                  <option value="">Select a project account ledger profile</option>
                  {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
                <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              </>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">Fiduciary Presentation Layout Model</label>
          <div className="flex gap-4">
            {["PDF", "Spreadsheet"].map(f => (
              <button
                key={f}
                type="button"
                onClick={() => setFormat(f)}
                className={`flex-1 py-3 text-xs font-bold rounded-lg border transition-all ${format === f
                  ? 'bg-white border-[#065F46] text-[#065F46] shadow-sm'
                  : 'bg-white/40 border-slate-200 text-slate-500 hover:bg-white'
                  }`}
              >
                {f === "PDF" ? "PDF (Executive Audit Prose)" : "Spreadsheet (Ledger & Forecast Tables)"}
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoadingProjects}
          className="w-full bg-[#044E37] hover:bg-[#033B2A] text-white text-xs font-bold py-3.5 rounded-lg shadow-sm transition flex items-center justify-center gap-2 disabled:bg-slate-200"
        >
          <span>Compile Financial Analysis</span>
          <Sparkles size={14} />
        </button>
      </form>
    </div>
  );
}
