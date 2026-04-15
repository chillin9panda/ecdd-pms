export const InfoItem = ({ label, value, icon, isMono = false }: any) => (
  <div className="space-y-1.5 min-w-0">
    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
      {label}
    </label>
    <div className="flex items-start gap-3">
      <div className="text-gray-400 mt-0.5 shrink-0">{icon}</div>
      <span
        className={`text-sm font-semibold text-gray-700 break-all sm:break-normal leading-tight ${isMono
          ? "font-mono text-[11px] bg-gray-50 px-1.5 py-0.5 rounded border border-gray-100 block mt-1"
          : ""
          }`}
      >
        {value}
      </span>
    </div>
  </div>
);

