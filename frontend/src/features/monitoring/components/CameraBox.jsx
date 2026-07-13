import React from 'react';

export function CameraBox({ 
  title, 
  feedUrl, 
  placeholderText = "Awaiting Video Stream...",
  transits = [],
  transitDirection = "Heading In:"
}) {
  return (
    <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden flex flex-col transition-all duration-300">
      
      {/* Header (Added the pulsing dot here if there are active transits!) */}
      <div className="px-6 py-4 border-b border-slate-100 bg-white flex justify-between items-center">
        <h3 className="font-bold text-slate-800 uppercase tracking-wide text-xs">{title}</h3>
        
        <span className="relative flex h-3 w-3">
          {transits.length > 0 && (
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#fbbf24] opacity-75"></span>
          )}
          <span className={`relative inline-flex rounded-full h-3 w-3 ${transits.length > 0 ? 'bg-[#f59e0b]' : 'bg-slate-300'}`}></span>
        </span>
      </div>
      
      {/* The Split Layout: Video on left, List on right */}
      <div className="flex flex-col md:flex-row bg-slate-50/50">
        
        {/* LEFT SIDE: The 16:9 Video Feed (Takes up 2/3 of the card) */}
        <div className="p-4 md:w-2/3 border-b md:border-b-0 md:border-r border-slate-200/60">
          <div className="w-full aspect-video bg-[#1e293b] rounded-xl flex items-center justify-center border border-slate-700 relative overflow-hidden shadow-inner group">
            <img 
              src={feedUrl} 
              alt={`${title} Live Feed`}
              className="w-full h-full object-cover z-10"
              onError={(e) => { e.target.style.display = 'none'; }}
            />
            <div className="absolute inset-0 flex items-center justify-center text-slate-400 text-sm font-medium z-0 tracking-wide gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-slate-500 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-slate-400"></span>
              </span>
              {placeholderText}
            </div>
            <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.1)_50%)] bg-[length:100%_4px] pointer-events-none z-20 opacity-30"></div>
          </div>
        </div>

        {/* RIGHT SIDE: The Live Transit List for THIS specific camera */}
        <div className="p-4 md:w-1/3 flex flex-col bg-white/50">
          <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3">{transitDirection}</h4>
          
          <div className="flex-grow overflow-y-auto max-h-[200px] md:max-h-full">
            {transits.length === 0 ? (
              <div className="flex items-center justify-center h-full text-slate-400 text-sm font-medium italic">
                Clear.
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {transits.map((person) => (
                  <div key={person.id} className="p-2.5 bg-white rounded-lg border border-slate-200 shadow-sm flex flex-col gap-1">
                    <p className="text-sm font-bold text-slate-800 leading-tight">{person.name}</p>
                    <p className="text-[10px] font-bold text-[#f59e0b] uppercase tracking-wider animate-pulse">
                      Awaiting match...
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}