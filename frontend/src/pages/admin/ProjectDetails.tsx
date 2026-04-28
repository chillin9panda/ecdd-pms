import {
  Calendar,
  Filter,
  PlusSquare,
  Download,
  Info,
  CheckCircle2,
  Clock,
  RotateCcw,
  ChevronDown
} from 'lucide-react';

const Stat = ({ label, value, subLabel }: { label: string, value: string, subLabel?: string }) => (
  <div>
    <div className="text-4xl font-semibold text-slate-900">{value}</div>
    <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-1">
      {label} {subLabel && <span className="block normal-case font-medium text-slate-400">{subLabel}</span>}
    </div>
  </div>
);

const Avatar = ({ initials, color }: { initials: string, color: string }) => (
  <div className={`w-8 h-8 rounded-full ${color} flex items-center justify-center text-[10px] font-bold border-2 border-white -ml-2 first:ml-0`}>
    {initials}
  </div>
);

export default function ProjectDetailPage() {
  return (
    <div className="min-h-screen bg-[#f8faf8] p-12 font-sans text-slate-800">
      <div className="max-w-6xl mx-auto">

        {/* Header Section */}
        <div className="flex justify-between items-start mb-12">
          <div className="max-w-2xl">
            <div className="flex items-center gap-4 mb-4">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-800">Active Initiative</span>
              <div className="w-12 h-[1px] bg-slate-300"></div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">ID: EXE-2024-089</span>
            </div>
            <h1 className="text-5xl font-bold text-slate-900 mb-6 tracking-tight leading-tight">
              Arboreal Expansion Framework
            </h1>
            <p className="text-slate-500 text-lg leading-relaxed">
              Coordinating the systematic integration of sustainable flora across metropolitan executive districts. Phase 3: Infrastructure Alignment.
            </p>
          </div>

          <div className="text-right flex flex-col items-end">
            <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-widest mb-4">Completion Progress</span>
            <div className="w-64 h-1.5 bg-slate-200 rounded-full overflow-hidden mb-2">
              <div className="bg-[#064e3b] h-full w-[68%]"></div>
            </div>
            <span className="text-5xl font-bold text-slate-900">68%</span>
          </div>
        </div>

        {/* Top Cards Grid */}
        <div className="grid grid-cols-12 gap-6 mb-12">
          {/* Deadline Card */}
          <div className="col-span-3 bg-white p-8 rounded-sm shadow-sm border border-slate-100 flex flex-col justify-between aspect-square">
            <div className="w-10 h-10 bg-emerald-50 rounded flex items-center justify-center">
              <Calendar className="text-emerald-800" size={24} />
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">Target Deadline</div>
              <div className="text-2xl font-bold text-slate-900">Oct 24, 2024</div>
              <div className="text-xs text-emerald-700 font-medium mt-1">12 days remaining</div>
            </div>
          </div>

          {/* Resource Allocation Card */}
          <div className="col-span-9 bg-[#f1f4f1] p-10 rounded-sm flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">Resource Allocation</span>
              <button className="text-[11px] font-bold text-emerald-900 border-b border-emerald-900 pb-0.5">Manage Team</button>
            </div>

            <div className="flex gap-16">
              <Stat label="Specialists" value="14" />
              <Stat label="External Consultants" value="4" />
              <Stat label="Projected Budget" value="920k" />
            </div>

            <div className="flex items-center">
              <Avatar initials="JS" color="bg-emerald-200 text-emerald-800" />
              <Avatar initials="ML" color="bg-emerald-100 text-emerald-700" />
              <Avatar initials="RK" color="bg-cyan-100 text-cyan-700" />
              <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-500 -ml-2 border-2 border-white">
                +11
              </div>
            </div>
          </div>
        </div>

        {/* Tables Section */}
        <div className="grid grid-cols-12 gap-8">

          {/* Left Table: Initiative Tasks */}
          <div className="col-span-7 bg-white rounded-sm shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-6 border-b border-slate-50 flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-800 tracking-tight">Initiative Tasks</h3>
              <div className="flex gap-2">
                <button className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 text-[11px] font-bold uppercase text-slate-500 rounded border border-slate-100">
                  <Filter size={14} /> Filter
                </button>
                <button className="flex items-center gap-2 px-3 py-1.5 bg-[#064e3b] text-[11px] font-bold uppercase text-white rounded">
                  <PlusSquare size={14} /> Append
                </button>
              </div>
            </div>

            <table className="w-full text-left">
              <thead>
                <tr className="text-[10px] uppercase font-bold text-slate-400 tracking-widest border-b border-slate-50">
                  <th className="px-6 py-4">Task Detail</th>
                  <th className="px-6 py-4">Priority</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-center">Info</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                <TaskRow title="Soil pH Matrix Analysis" sub="District 4: Heritage Zone" priority="Critical" status="In Progress" />
                <TaskRow title="Irrigation Conduit Mapping" sub="Utility Coordination Board" priority="High" status="Validated" />
                <TaskRow title="Sapling Procurement Schedule" sub="Central Valley Nurseries" priority="Routine" status="Deferred" />
              </tbody>
            </table>
            <button className="w-full py-4 text-[11px] font-bold text-emerald-800 border-t border-slate-50 flex items-center justify-center gap-2 hover:bg-slate-50 transition-colors">
              View Full Archive <ChevronDown size={14} />
            </button>
          </div>

          {/* Right Table: Beneficiaries */}
          <div className="col-span-5 bg-white rounded-sm shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-6 border-b border-slate-50 flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-800 tracking-tight">Project Beneficiaries</h3>
              <button className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 text-[11px] font-bold uppercase text-slate-500 rounded border border-slate-100">
                <Download size={14} /> Export
              </button>
            </div>
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-[10px] uppercase font-bold text-slate-400 tracking-widest border-b border-slate-50">
                  <th className="px-6 py-4">No.</th>
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                <BeneficiaryRow id="01" name="Heritage Square Resident Council" status="Onboarded" />
                <BeneficiaryRow id="02" name="Central Valley Nursery Alliance" status="Awaiting Review" />
                <BeneficiaryRow id="03" name="Metropolitan Health Board" status="Onboarded" />
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

// --- Helper Row Components ---

const TaskRow = ({ title, sub, priority, status }: any) => {
  const priorityStyles: any = {
    Critical: 'bg-red-50 text-red-600',
    High: 'bg-orange-50 text-orange-600',
    Routine: 'bg-blue-50 text-blue-600',
  };

  return (
    <tr>
      <td className="px-6 py-6">
        <div className="font-bold text-slate-800 text-[13px]">{title}</div>
        <div className="text-[10px] text-slate-400 mt-0.5">{sub}</div>
      </td>
      <td className="px-6 py-6">
        <span className={`px-2 py-0.5 rounded-[2px] text-[9px] font-bold uppercase tracking-wider ${priorityStyles[priority]}`}>
          {priority}
        </span>
      </td>
      <td className="px-6 py-6">
        <div className="flex items-center gap-2 text-[11px] font-medium text-slate-600">
          {status === 'In Progress' && <RotateCcw size={14} className="text-emerald-700 animate-spin-slow" />}
          {status === 'Validated' && <CheckCircle2 size={14} className="text-emerald-700" />}
          {status === 'Deferred' && <Clock size={14} className="text-slate-400" />}
          {status}
        </div>
      </td>
      <td className="px-6 py-6 text-center">
        <Info size={16} className="text-slate-300 mx-auto cursor-pointer hover:text-slate-500" />
      </td>
    </tr>
  );
};

const BeneficiaryRow = ({ id, name, status }: any) => (
  <tr>
    <td className="px-6 py-8 text-slate-400 font-mono text-[11px]">{id}</td>
    <td className="px-6 py-8">
      <div className="font-bold text-slate-800 text-[13px] leading-tight max-w-[140px]">{name}</div>
    </td>
    <td className="px-6 py-8">
      <div className="flex items-center gap-2 text-[10px] font-medium text-slate-600">
        {status === 'Onboarded' ? (
          <>
            <CheckCircle2 size={14} className="text-emerald-700" />
            {status}
          </>
        ) : (
          <>
            <div className="w-4 h-4 bg-slate-100 rounded-full flex items-center justify-center">
              <div className="w-1 h-1 bg-slate-400 rounded-full shadow-[3px_0_0_#94a3b8,-3px_0_0_#94a3b8]"></div>
            </div>
            <span className="max-w-[50px] leading-tight">{status}</span>
          </>
        )}
      </div>
    </td>
  </tr>
);
