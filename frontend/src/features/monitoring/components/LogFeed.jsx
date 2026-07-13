import React from 'react';

export function LogFeed({ logs }) {
  return (
    <div className="bg-white rounded-2xl shadow-lg border border-slate-200 flex flex-col h-full relative overflow-hidden transition-all duration-300">
      
      <div className="px-6 py-4 border-b border-slate-100 bg-white">
        <h3 className="font-bold text-slate-800 uppercase tracking-wide text-xs">Recent Detections Master Ledger</h3>
      </div>
      
      <div className="p-4 overflow-y-auto bg-slate-50/50 flex-grow h-0">
        {logs.length === 0 ? (
          <div className="flex items-center justify-center h-full text-slate-400 text-sm font-medium">
            Waiting for visual detection...
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {logs.map((log) => (
              <div key={log.id} className="p-3 bg-white rounded-lg border border-slate-200 shadow-sm flex justify-between items-center hover:border-slate-300 transition-colors">
                <div>
                  <p className="text-sm font-bold text-slate-800">{log.name}</p>
                  <p className="text-xs text-slate-500 font-medium">{log.department}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-mono font-bold text-[#0f172a]">{log.time}</p>
                  <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider">{log.division}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}