import React, { useState, useEffect } from "react";
import { Sparkles, ChevronDown, Loader2, CheckCircle, Download, ArrowLeft, Table } from "lucide-react";
import { toast } from "sonner";
import { API_BASE_URL } from "../../config/api";

export default function ProjectReport() {
  const [projects, setProjects] = useState<any[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string>("");
  const [format, setFormat] = useState<string>("PDF");
  const [isLoadingProjects, setIsLoadingProjects] = useState<boolean>(true);
  const [isCompiling, setIsCompiling] = useState<boolean>(false);
  const [isDownloading, setIsDownloading] = useState<boolean>(false);
  const [compiledResponse, setCompiledResponse] = useState<any | null>(null);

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
      // Fallback baseline layout for developer testing
      setProjects([{ id: "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d", name: "Inclusive Vocational Training Framework" }]);
    } finally {
      setIsLoadingProjects(false);
    }
  };

  const handleGeneratePreview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProjectId) return toast.error("Please select a project instance.");

    setIsCompiling(true);
    try {
      // Aligns directly with your Controller: /preview/{projectId}?format=VALUE
      const response = await fetch(
        `${API_BASE_URL}/reports/project/preview/${selectedProjectId}?format=${format}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include"
        }
      );

      if (response.ok) {
        const data = await response.json();
        setCompiledResponse(data);
        toast.success("AI Analytics pipeline completed successfully.");
      } else {
        const fallbackError = await response.text();
        toast.error(fallbackError || "Failed to process project data snapshot.");
      }
    } catch (err) {
      toast.error("Pipeline connectivity lost during compilation.");
    } finally {
      setIsCompiling(false);
    }
  };

  const executeBinaryDownload = async () => {
    if (!compiledResponse) return;
    setIsDownloading(true);

    try {
      // Aligns with your controller path: /api/reports/project/export
      const response = await fetch(`${API_BASE_URL}/reports/project/export`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectName: compiledResponse.projectName,
          contentPreview: compiledResponse.contentPreview,
          format: compiledResponse.exportFormat
        }),
        credentials: 'include'
      });

      if (response.ok) {
        const blob = await response.blob();
        const downloadUrl = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = downloadUrl;

        // Handles proper file extensions dynamically based on selections
        const fileExt = compiledResponse.exportFormat.toLowerCase() === 'pdf' ? 'pdf' : 'xlsx';
        link.setAttribute("download", `${compiledResponse.projectName.replace(/\s+/g, '_')}_Report.${fileExt}`);

        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(downloadUrl);
        toast.success("Document downloaded and logged to database tracking table!");
      } else {
        toast.error("Failed to compile binary file stream.");
      }
    } catch (err) {
      toast.error("Network communication exception during file export.");
    } finally {
      setIsDownloading(false);
    }
  };

  // Custom parser to transform raw Gemini Markdown tables into interactive HTML grids
  const renderSpreadsheetView = (markdownText: string) => {
    const rows = markdownText.split("\n").filter(r => r.trim().startsWith("|"));
    if (rows.length === 0) return <p className="text-xs font-mono text-slate-500 whitespace-pre-wrap">{markdownText}</p>;

    return (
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
              onClick={() => setCompiledResponse(null)}
              className="p-2 hover:bg-slate-200/60 rounded-lg transition text-slate-500"
              title="Return to selection"
            >
              <ArrowLeft size={18} />
            </button>
            <div>
              <span className="text-[10px] font-mono font-bold tracking-widest text-slate-400 uppercase">{compiledResponse.reportId}</span>
              <h2 className="text-base font-bold text-slate-800 leading-tight">{compiledResponse.projectName} Summary</h2>
            </div>
          </div>

          {/* Top-Right Compilation/Download Controller Button */}
          <div>
            <button
              onClick={executeBinaryDownload}
              disabled={isDownloading}
              className="px-5 py-2.5 bg-[#065F46] hover:bg-[#033B2A] text-white text-xs font-bold rounded-lg shadow-sm transition flex items-center gap-2 disabled:bg-slate-300 disabled:cursor-not-allowed"
            >
              {isDownloading ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  <span>Compiling Workspace...</span>
                </>
              ) : (
                <>
                  <Download size={14} />
                  <span>Download {compiledResponse.exportFormat} File</span>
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
              <span>Complete System Analysis Verified</span>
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
                <Table size={16} />
                <span>Generated Performance Matrix Grid</span>
              </div>
              {renderSpreadsheetView(compiledResponse.contentPreview)}
            </div>
          )}
        </div>
      </div>
    );
  }

  // --- STAGE 2: PROCESSING / LOADING RUNTIME LAYOUT ---
  if (isCompiling) {
    return (
      <div className="fixed inset-0 bg-white z-50 flex flex-col items-center justify-center text-center p-6 animate-in fade-in duration-100">
        <div className="space-y-4 max-w-sm">
          <div className="flex justify-center">
            <Loader2 size={44} className="text-[#065F46] animate-spin" />
          </div>
          <h3 className="text-sm font-bold text-slate-800 tracking-tight">Aggregating System Models</h3>
          <p className="text-xs text-slate-400 leading-normal">
            Querying active team structures, budget allocations, milestones, and processing target parameters via Gemini...
          </p>
        </div>
      </div>
    );
  }

  // --- STAGE 1: SYSTEM PARAMETER INTAKE FORM ---
  return (
    <div className="max-w-4xl mx-auto px-6 py-12 space-y-8 text-slate-800">
      <div>
        <h1 className="text-[#065F46] font-bold text-xl tracking-tight">Analytical Report Engine</h1>
        <p className="text-slate-500 text-sm mt-1">Compile detailed project metrics through automated background data state mapping loops.</p>
      </div>

      <form onSubmit={handleGeneratePreview} className="bg-slate-50 rounded-2xl p-8 border border-slate-200/60 shadow-sm space-y-6">
        <div className="space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">Select Project Instance</label>
          <div className="relative">
            {isLoadingProjects ? (
              <div className="w-full bg-white border border-slate-200 rounded-lg px-4 py-3 text-xs text-slate-400 flex items-center gap-2">
                <Loader2 size={12} className="animate-spin text-[#065F46]" /> Loading system targets...
              </div>
            ) : (
              <>
                <select
                  value={selectedProjectId}
                  onChange={(e) => setSelectedProjectId(e.target.value)}
                  className="w-full appearance-none bg-white border border-slate-200 rounded-lg px-4 py-3 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-green-800/10 cursor-pointer"
                >
                  <option value="">Choose a tracking coordination target</option>
                  {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
                <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              </>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">Target Output Template</label>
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
                {f === "PDF" ? "PDF (Editorial Prose)" : "Spreadsheet (Tabular Metrics)"}
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoadingProjects}
          className="w-full bg-[#044E37] hover:bg-[#033B2A] text-white text-xs font-bold py-3.5 rounded-lg shadow-sm transition flex items-center justify-center gap-2 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed"
        >
          <span>Process System Analysis</span>
          <Sparkles size={14} />
        </button>
      </form>
    </div>
  );
}
