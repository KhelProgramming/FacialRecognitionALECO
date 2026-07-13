import React from 'react';

export function TransitFeed({ activeTransits }) {
  // Convert our state dictionary into an array for easy rendering
  const transits = Object.values(activeTransits);

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-slate-200 flex flex-col transition-all duration-300 relative overflow-hidden">
      
      {/* Clean, high-contrast header */}
      <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-white z-10">
        <h3 className="font-bold text-slate-800 uppercase tracking-wide text-xs">Live Transit Lobby</h3>
        
        {/* Brand Yellow Status Indicator */}
        <span className="relative flex h-3 w-3">
          {transits.length > 0 && (
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#fbbf24] opacity-75"></span>
          )}
          <span className={`relative inline-flex rounded-full h-3 w-3 ${transits.length > 0 ? 'bg-[#f59e0b]' : 'bg-slate-300'}`}></span>
        </span>
      </div>
      
      {/* Soft slate background for the list area */}
      <div className="p-4 overflow-y-auto max-h-[250px] bg-slate-50/50">
        {transits.length === 0 ? (
          <div className="flex items-center justify-center h-16 text-slate-400 text-sm font-medium italic">
            Lobby is clear.
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {transits.map((person) => (
              <div key={person.id} className="p-3 bg-white rounded-lg border border-slate-200 shadow-sm flex justify-between items-center transition-all">
                <div>
                  <p className="text-sm font-bold text-slate-800">{person.name}</p>
                  <p className="text-xs text-slate-500 font-medium">Source: {person.source}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-bold text-[#f59e0b] uppercase tracking-wider animate-pulse">Awaiting Match...</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}