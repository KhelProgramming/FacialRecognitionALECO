import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';

export function AnalyticsDashboard() {
  const [stats, setStats] = useState({ totalTransits: 0, employeesInside: 0 });

  const fetchStats = async () => {
    try {
      const response = await fetch('http://localhost:3000/api/attendance/stats');
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error("Failed to fetch analytics:", error);
    }
  };

  useEffect(() => {
    // Fetch initial stats on load
    fetchStats();

    // Listen for live transit updates to instantly change the numbers!
    const socket = io('http://localhost:3000');
    socket.on('new_detection', () => {
      fetchStats(); 
    });

    return () => socket.disconnect();
  }, []);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
      <div className="bg-emerald-50 p-6 rounded-2xl border border-emerald-100 shadow-sm flex items-center justify-between">
        <div>
          <p className="text-emerald-600 text-xs font-bold uppercase tracking-wider mb-1">Personnel On-Site</p>
          <h3 className="text-4xl font-black text-emerald-900">{stats.employeesInside}</h3>
        </div>
        <div className="h-12 w-12 bg-emerald-200 rounded-full flex items-center justify-center text-emerald-700">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
        </div>
      </div>

      <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100 shadow-sm flex items-center justify-between">
        <div>
          <p className="text-blue-600 text-xs font-bold uppercase tracking-wider mb-1">Total Daily Transits</p>
          <h3 className="text-4xl font-black text-blue-900">{stats.totalTransits}</h3>
        </div>
        <div className="h-12 w-12 bg-blue-200 rounded-full flex items-center justify-center text-blue-700">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"></path></svg>
        </div>
      </div>
    </div>
  );
}
