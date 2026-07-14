import React from 'react';
import { CSVGenerator } from '../../../utils/CSVGenerator'; 

export function AttendanceLedger({ children }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col w-full h-full min-h-0">
      {children}
    </div>
  );
}

AttendanceLedger.Header = function Header({ title, subtitle, logs = [] }) {
  const handleExport = () => {
    const today = new Date().toISOString().split('T')[0];
    const engine = new CSVGenerator(logs, `ALECO_Ledger_${today}.csv`);
    engine.download();
  };

  const hasData = logs.length > 0;

  return (
    <div className="px-6 py-5 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center shrink-0">
      <div>
        <h2 className="text-xl font-bold text-gray-800">{title}</h2>
        <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
      </div>
      <div>
        <button 
          onClick={handleExport}
          disabled={!hasData}
          className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${
            hasData 
              ? 'bg-blue-50 text-blue-600 hover:bg-blue-100' 
              : 'bg-gray-100 text-gray-400 cursor-not-allowed'
          }`}
        >
          Export CSV
        </button>
      </div>
    </div>
  );
};

AttendanceLedger.FilterBar = function FilterBar({ 
  inputValue, onInputChange, onSearchSubmit, 
  dateFilter, onDateFilterChange,
  customStartDate, onCustomStartDateChange,
  customEndDate, onCustomEndDateChange
}) {
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      onSearchSubmit();
    }
  };

  return (
    <div className="px-6 py-4 border-b border-gray-100 bg-white flex flex-col gap-4 shrink-0">
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center w-full">
        <div className="relative w-full md:w-96 flex gap-2">
          <div className="relative flex-grow">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              placeholder="Search and press Enter..."
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all shadow-sm"
              value={inputValue}
              onChange={(e) => onInputChange(e.target.value)}
              onKeyDown={handleKeyDown}
            />
          </div>
          <button 
            onClick={onSearchSubmit}
            className="px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
          >
            Search
          </button>
        </div>

        <div className="flex bg-gray-100 p-1 rounded-lg w-full md:w-auto">
          <button 
            onClick={() => onDateFilterChange('today')}
            className={`flex-1 md:flex-none px-4 py-1.5 text-sm font-medium rounded-md transition-all ${dateFilter === 'today' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
          >
            Today
          </button>
          <button 
            onClick={() => onDateFilterChange('week')}
            className={`flex-1 md:flex-none px-4 py-1.5 text-sm font-medium rounded-md transition-all ${dateFilter === 'week' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
          >
            This Week
          </button>
          <button 
            onClick={() => onDateFilterChange('all')}
            className={`flex-1 md:flex-none px-4 py-1.5 text-sm font-medium rounded-md transition-all ${dateFilter === 'all' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
          >
            All Time
          </button>
          <button 
            onClick={() => onDateFilterChange('custom')}
            className={`flex-1 md:flex-none px-4 py-1.5 text-sm font-medium rounded-md transition-all ${dateFilter === 'custom' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
          >
            Custom
          </button>
        </div>
      </div>

      {dateFilter === 'custom' && (
        <div className="flex flex-col md:flex-row items-center gap-4 p-4 bg-slate-50 border border-slate-100 rounded-xl self-end transition-all animate-fade-in-down w-full md:w-auto">
          <div className="flex flex-col w-full md:w-auto">
            <label className="text-[10px] uppercase font-bold text-slate-500 mb-1 ml-1 tracking-wider">Start Date</label>
            <input 
              type="date" 
              className="text-sm p-2 bg-white border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-slate-700 shadow-sm"
              value={customStartDate}
              onChange={(e) => onCustomStartDateChange(e.target.value)}
            />
          </div>
          <span className="hidden md:block text-slate-400 font-bold mt-4">to</span>
          <div className="flex flex-col w-full md:w-auto">
            <label className="text-[10px] uppercase font-bold text-slate-500 mb-1 ml-1 tracking-wider">End Date</label>
            <input 
              type="date" 
              className="text-sm p-2 bg-white border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-slate-700 shadow-sm"
              value={customEndDate}
              onChange={(e) => onCustomEndDateChange(e.target.value)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

AttendanceLedger.Table = function Table({ logs }) {
  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-white relative">
      <table className="w-full text-left border-collapse">
        <thead className="sticky top-0 z-10 bg-gray-50 shadow-sm ring-1 ring-gray-100">
          <tr className="text-xs uppercase tracking-wider text-gray-500">
            {/* THE FIX: Added Employee ID Header */}
            <th className="px-6 py-4 font-semibold">Employee ID</th>
            <th className="px-6 py-4 font-semibold">Employee Name</th>
            <th className="px-6 py-4 font-semibold">Department</th>
            <th className="px-6 py-4 font-semibold">Date</th>
            <th className="px-6 py-4 font-semibold">Direction</th>
            <th className="px-6 py-4 font-semibold text-right">Time Detected</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {logs.length === 0 ? (
            <tr>
              {/* THE FIX: Updated colSpan from 5 to 6 to account for the new ID column */}
              <td colSpan="6" className="px-6 py-8 text-center text-gray-400 italic">
                No records found.
              </td>
            </tr>
          ) : (
            logs.map((log) => (
              <tr key={log.id} className="hover:bg-gray-50/50 transition-colors">
                {/* THE FIX: Added Employee ID Data Cell */}
                <td className="px-6 py-4 font-mono text-sm font-bold text-slate-700">{log.companyId || 'N/A'}</td>
                <td className="px-6 py-4 font-medium text-gray-800">{log.name}</td>
                <td className="px-6 py-4 text-sm text-gray-600">
                  {log.department} <span className="text-gray-400 text-xs uppercase ml-1">({log.division})</span>
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">{log.date}</td>
                
                <td className="px-6 py-4">
                  <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                    log.direction === 'IN' 
                      ? 'bg-emerald-100 text-emerald-700' 
                      : 'bg-rose-100 text-rose-700'
                  }`}>
                    {log.direction || 'UNKNOWN'}
                  </span>
                </td>

                <td className="px-6 py-4 text-sm font-mono text-blue-600 text-right">{log.time}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

AttendanceLedger.SkeletonTable = function SkeletonTable({ rows = 6 }) {
  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-white relative">
      <table className="w-full text-left border-collapse">
        <thead className="sticky top-0 z-10 bg-gray-50 shadow-sm ring-1 ring-gray-100">
          <tr className="text-xs uppercase tracking-wider text-gray-500">
            {/* THE FIX: Added Skeleton Header */}
            <th className="px-6 py-4 font-semibold">Employee ID</th>
            <th className="px-6 py-4 font-semibold">Employee Name</th>
            <th className="px-6 py-4 font-semibold">Department</th>
            <th className="px-6 py-4 font-semibold">Date</th>
            <th className="px-6 py-4 font-semibold">Direction</th>
            <th className="px-6 py-4 font-semibold text-right">Time Detected</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {Array.from({ length: rows }).map((_, index) => (
             <tr key={index}>
               {/* THE FIX: Added Skeleton Data Cell */}
               <td className="px-6 py-4">
                 <div className="h-4 bg-gray-200 rounded-md w-24 animate-pulse"></div>
               </td>
               <td className="px-6 py-4">
                 <div className="h-4 bg-gray-200 rounded-md w-32 animate-pulse"></div>
               </td>
               <td className="px-6 py-4">
                 <div className="flex items-center gap-2">
                   <div className="h-3.5 bg-gray-200 rounded-md w-24 animate-pulse" style={{ animationDelay: '75ms' }}></div>
                   <div className="h-3 bg-gray-100 rounded-md w-12 animate-pulse" style={{ animationDelay: '150ms' }}></div>
                 </div>
               </td>
               <td className="px-6 py-4">
                 <div className="h-3.5 bg-gray-200 rounded-md w-20 animate-pulse" style={{ animationDelay: '225ms' }}></div>
               </td>
               <td className="px-6 py-4">
                 <div className="h-5 bg-gray-200 rounded-full w-12 animate-pulse" style={{ animationDelay: '250ms' }}></div>
               </td>
               <td className="px-6 py-4">
                 <div className="h-3.5 bg-gray-200 rounded-md w-16 ml-auto animate-pulse" style={{ animationDelay: '300ms' }}></div>
               </td>
             </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};