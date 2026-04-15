import {
  Pencil, ShieldAlert, History, User,
  ShieldCheck, ExternalLink
} from 'lucide-react';

const UserAdmin = () => {
  return (
    <div className="max-w-6xl mx-auto p-8 bg-gray-50 min-h-screen font-sans">
      {/* Top Profile Bar */}
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-emerald-900 rounded-lg flex items-center justify-center text-white font-bold text-lg">
            JD
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">johndoe_admin</h1>
            <p className="text-[10px] font-mono text-gray-400 flex items-center gap-1 uppercase">
              <span className="w-2 h-2 rounded-full bg-gray-300"></span> 8f3c1b6a-9e2d-4f5b-8c7a-1b2c3d4e5f6g
            </p>
          </div>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 bg-white border border-gray-200 text-gray-700 px-4 py-1.5 rounded-lg text-sm font-semibold hover:bg-gray-50">
            <Pencil size={14} className="text-emerald-700" /> Edit Profile
          </button>
          <button className="flex items-center gap-2 bg-emerald-900 text-white px-4 py-1.5 rounded-lg text-sm font-semibold hover:bg-emerald-950">
            <ShieldCheck size={14} /> Reset Password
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
              <p className="text-lg font-bold text-gray-800">johndoe_admin</p>
            </div>
            <div>
              <p className="text-[10px] text-gray-400 font-bold mb-2 uppercase">Associated Employee</p>
              <div className="flex items-center justify-between p-3 bg-gray-50 border border-gray-100 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="bg-blue-100 p-2 rounded-lg text-blue-600"><User size={16} /></div>
                  <div>
                    <p className="text-xs font-bold text-gray-800 leading-tight">Johnathan Doe</p>
                    <p className="text-[10px] text-gray-400">Senior Project Lead</p>
                  </div>
                </div>
                <button className="text-gray-300 hover:text-gray-500" aria-label="View employee details"><ExternalLink size={16}/></button>
              </div>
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
              <p className="text-lg font-bold text-gray-800 leading-tight">October 14, 2023</p>
              <p className="text-xs text-gray-400">14:22:15 GMT-5</p>
            </div>
            <div>
              <p className="text-[10px] text-gray-400 font-bold mb-2 uppercase">Created By</p>
              <div className="flex items-center gap-2">
                <div className="bg-orange-100 text-orange-600 px-2 py-1 rounded-md text-[10px] font-bold">SA</div>
                <p className="text-xs font-bold text-gray-800">System Administrator</p>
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
              <p className="text-[10px] text-gray-400">Control user's ability to login</p>
            </div>
            <div className="w-10 h-5 bg-emerald-600 rounded-full flex items-center px-1">
              <div className="w-3.5 h-3.5 bg-white rounded-full ml-auto"></div>
            </div>
          </div>

          <div className="mt-4 border-l-2 border-red-600 pl-4 space-y-3">
             <p className="text-[10px] font-bold text-red-600 uppercase tracking-widest">Restricted</p>
             <div>
               <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Block Reason</p>
               <div className="bg-gray-100 p-3 rounded-xl text-xs text-gray-600 leading-relaxed">
                 Suspicious login activity detected from unauthorized geolocation. Multiple failed MFA attempts noted.
               </div>
             </div>
             <div className="flex justify-between">
               <div>
                 <p className="text-[10px] font-bold text-gray-400 uppercase">Blocked Date</p>
                 <p className="text-xs font-bold text-gray-800">Nov 23, 2023 · 14:02</p>
               </div>
               <div className="text-right">
                 <p className="text-[10px] font-bold text-gray-400 uppercase">Blocked By</p>
                 <div className="flex items-center gap-1">
                   <span className="bg-orange-100 text-orange-600 text-[8px] px-1 rounded font-bold uppercase">SS</span>
                   <span className="text-xs font-bold text-gray-800">Security Sentinel (AI)</span>
                 </div>
               </div>
             </div>
          </div>
        </div>

        {/* Login History Table */}
        <div className="col-span-12 bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-lg font-bold text-gray-800">Login History</h2>
            <button className="text-[10px] font-bold text-gray-800 flex items-center gap-1 uppercase tracking-wider hover:underline">
              Export Logs
            </button>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[10px] text-gray-400 text-left border-b">
                <th className="pb-4 font-bold uppercase tracking-widest">IP Address</th>
                <th className="pb-4 font-bold uppercase tracking-widest">Access Date</th>
                <th className="pb-4 font-bold uppercase tracking-widest text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              <LoginRow ip="192.168.1.104" date="Nov 22, 2023 · 09:12:44" status="SUCCESS" />
              <LoginRow ip="192.168.1.104" date="Nov 22, 2023 · 09:10:02" status="FAILED" />
              <LoginRow ip="45.23.112.8" date="Nov 21, 2023 · 18:45:33" status="SUCCESS" />
              <LoginRow ip="45.23.112.8" date="Nov 20, 2023 · 10:22:12" status="SUCCESS" />
            </tbody>
          </table>
          <button className="w-full mt-8 py-3 border-2 border-dashed border-gray-100 rounded-xl text-[10px] font-bold text-gray-400 uppercase tracking-widest hover:bg-gray-50 transition">
            Load Older Entries
          </button>
        </div>
      </div>
    </div>
  );
};

const LoginRow = ({ ip, date, status }: { ip: string; date: string; status: string }) => (
  <tr className="group hover:bg-gray-50/50 transition-colors">
    <td className="py-4 font-mono text-gray-400 font-medium text-xs">{ip}</td>
    <td className="py-4 text-gray-600 font-medium">{date}</td>
    <td className="py-4 text-right">
      <span className={`text-[8px] font-bold px-3 py-1 rounded-full border ${
        status === 'SUCCESS'
          ? 'bg-emerald-50 text-emerald-600 border-emerald-100'
          : 'bg-red-50 text-red-500 border-red-100'
      }`}>
        • {status}
      </span>
    </td>
  </tr>
);

export default UserAdmin;
