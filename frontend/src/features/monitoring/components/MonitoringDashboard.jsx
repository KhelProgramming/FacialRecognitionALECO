import React, { createContext } from 'react';
import { CameraBox } from './CameraBox';
import { LogFeed } from './LogFeed';

const MonitoringContext = createContext();

export function MonitoringDashboard({ children }) {
  return (
    <MonitoringContext.Provider value={{}}>
      {/* THE FIX: Added h-full and min-h-0 to lock it to the screen height */}
      <div className="w-full max-w-7xl mx-auto flex flex-col gap-4 h-full min-h-0">
        {children}
      </div>
    </MonitoringContext.Provider>
  );
}

MonitoringDashboard.CameraBox = CameraBox;
MonitoringDashboard.LogFeed = LogFeed;

MonitoringDashboard.Header = function Header({ title, subtitle }) {
  return (
    // THE FIX: Added shrink-0 so the header never gets squashed
    <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-200 flex justify-between items-center shrink-0">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">{title}</h2>
        <p className="text-slate-500 text-sm mt-1">{subtitle}</p>
      </div>
      <div className="flex items-center gap-3">
        <span className="relative flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
        </span>
        <span className="text-sm font-bold text-green-600 tracking-wide uppercase">System Active</span>
      </div>
    </div>
  );
};

MonitoringDashboard.Grid = function Grid({ children }) {
  return (
    // THE FIX: Added flex-1 min-h-0 so the grid fills the remaining space but doesn't overflow
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-0">
      {children}
    </div>
  );
};