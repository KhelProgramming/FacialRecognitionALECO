import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';

export default function PersonnelStatusView() {
  const [inside, setInside] = useState([]);
  const [outside, setOutside] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchStatus = async () => {
    try {
      const response = await fetch('http://localhost:3000/api/attendance/status');
      if (response.ok) {
        const data = await response.json();
        setInside(data.inside);
        setOutside(data.outside);
      }
    } catch (error) {
      console.error("Failed to fetch personnel status:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
    const socket = io('http://localhost:3000');
    
    socket.on('new_detection', () => {
      fetchStatus();
    });

    return () => socket.disconnect();
  }, []);

  const StatusCard = ({ title, count, list, isInside }) => (
    <div className="flex flex-col bg-white rounded-2xl shadow-sm border border-gray-100 h-full overflow-hidden">
      <div className={`px-6 py-4 border-b flex justify-between items-center shrink-0 ${isInside ? 'bg-emerald-50/50 border-emerald-100' : 'bg-gray-50/50 border-gray-100'}`}>
        <h2 className={`font-bold text-lg ${isInside ? 'text-emerald-800' : 'text-gray-800'}`}>
          {title}
        </h2>
        <span className={`px-3 py-1 rounded-full text-xs font-black ${isInside ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-200 text-gray-700'}`}>
          {count}
        </span>
      </div>
      
      <div className="flex-1 overflow-y-auto p-2">
        {list.length === 0 ? (
          <div className="flex h-full items-center justify-center text-sm text-gray-400 italic">
            No employees currently {title.toLowerCase()}.
          </div>
        ) : (
          <ul className="divide-y divide-gray-50">
            {list.map(emp => (
              <li key={emp.id} className="p-4 hover:bg-gray-50 transition-colors rounded-lg flex justify-between items-center">
                <div>
                  {/* THE FIX: Added companyId tag next to the name */}
                  <p className="font-semibold text-gray-800 flex items-center gap-2">
                    <span className="bg-gray-100 text-gray-500 font-mono text-[10px] px-2 py-0.5 rounded border border-gray-200">
                      {emp.companyId || 'N/A'}
                    </span>
                    {emp.name}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">{emp.department} ({emp.division})</p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Last Seen</span>
                  <p className="text-sm font-mono text-blue-600">{emp.lastSeen}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );

  return (
    <div className="h-full w-full flex flex-col max-w-7xl mx-auto py-4">
      <div className="px-2 mb-6 shrink-0">
        <h1 className="text-2xl font-bold text-gray-900">Live Facility Roster</h1>
        <p className="text-sm text-gray-500 mt-1">Real-time tracking of employee presence based on last known transit.</p>
      </div>

      {isLoading ? (
        <div className="flex-1 flex items-center justify-center text-gray-400 animate-pulse">
          Loading live roster...
        </div>
      ) : (
        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6 min-h-0 px-2 pb-2">
          <StatusCard title="Currently Inside" count={inside.length} list={inside} isInside={true} />
          <StatusCard title="Currently Outside" count={outside.length} list={outside} isInside={false} />
        </div>
      )}
    </div>
  );
}