import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

export function DashboardLayout({ children }) {
  const location = useLocation();
  const navigate = useNavigate(); 

  const handleSignOut = () => {
    localStorage.removeItem('adminToken'); 
    navigate('/', { replace: true }); 
  };

  return (
    // THE FIX: Changed 'min-h-screen' to 'h-screen overflow-hidden'. 
    // This locks the entire app strictly to the height of your monitor.
    <div className="h-screen overflow-hidden bg-[#f8fafc] flex font-sans">
      
      {/* 1. The Sidebar (Midnight Command Center) */}
      <aside className="w-64 bg-[#0f172a] flex flex-col shadow-2xl z-10 border-r border-[#1e293b]">
        
        {/* Branding Header with ALECO Logo */}
        <div className="p-6 flex flex-col items-center border-b border-[#1e293b]">
          <div className="w-16 h-16 bg-white border border-gray-200 rounded-full flex items-center justify-center mb-3 p-1.5 shadow-sm">
            <img 
              src="/aleco-logo.png" 
              alt="ALECO Logo" 
              className="w-full h-full object-contain rounded-full"
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.parentNode.innerHTML = '<span class="text-gray-400 text-[10px] font-bold">ALECO</span>';
              }}
            />
          </div>
          <h1 className="text-lg font-bold tracking-wider text-white">ALECO</h1>
          <p className="text-[#fbbf24] text-[10px] mt-1 uppercase tracking-widest font-bold">System Terminal</p>
        </div>
        
        {/* Navigation */}
        <nav className="flex-1 px-4 space-y-2 mt-6">
          <Link
            to="/dashboard"
            className={`block px-4 py-3 rounded-lg transition-all duration-200 ${
              location.pathname === '/dashboard' 
                ? 'bg-[#fbbf24] text-[#0f172a] font-bold shadow-lg shadow-[#fbbf24]/10' 
                : 'text-slate-400 hover:bg-[#1e293b] hover:text-white font-medium'
            }`}
          >
            Live Monitoring
          </Link>

          <Link
            to="/dashboard/status"
            className={`block px-4 py-3 rounded-lg transition-all duration-200 ${
              location.pathname === '/dashboard/status' 
                ? 'bg-[#fbbf24] text-[#0f172a] font-bold shadow-lg shadow-[#fbbf24]/10' 
                : 'text-slate-400 hover:bg-[#1e293b] hover:text-white font-medium'
            }`}
          >
            Personnel Status
          </Link>
          
          <Link
            to="/dashboard/ledger"
            className={`block px-4 py-3 rounded-lg transition-all duration-200 ${
              location.pathname === '/dashboard/ledger' 
                ? 'bg-[#fbbf24] text-[#0f172a] font-bold shadow-lg shadow-[#fbbf24]/10' 
                : 'text-slate-400 hover:bg-[#1e293b] hover:text-white font-medium'
            }`}
          >
            Attendance Ledger
          </Link>
          
          <Link
            to="/dashboard/employees"
            className={`block px-4 py-3 rounded-lg transition-all duration-200 ${
              location.pathname === '/dashboard/employees' 
                ? 'bg-[#fbbf24] text-[#0f172a] font-bold shadow-lg shadow-[#fbbf24]/10' 
                : 'text-slate-400 hover:bg-[#1e293b] hover:text-white font-medium'
            }`}
          >
            Employee Management
          </Link>
          
          <Link
            to="/dashboard/register"
            className={`block px-4 py-3 rounded-lg transition-all duration-200 ${
              location.pathname === '/dashboard/register' 
                ? 'bg-[#fbbf24] text-[#0f172a] font-bold shadow-lg shadow-[#fbbf24]/10' 
                : 'text-slate-400 hover:bg-[#1e293b] hover:text-white font-medium'
            }`}
          >
            Register Employee
          </Link>
        </nav>

        {/* The securely wired Sign Out button */}
        <div className="p-4 border-t border-[#1e293b]">
          <button 
            onClick={handleSignOut}
            className="w-full text-left px-4 py-3 text-slate-400 hover:text-red-400 hover:bg-[#1e293b] rounded-lg transition-colors font-medium"
          >
            Sign Out
          </button>
        </div>
      </aside>

      {/* 2. The Main Content Area */}
      {/* THE FIX: Swapped 'overflow-y-auto' to 'overflow-hidden flex flex-col' */}
      <main className="flex-1 overflow-hidden flex flex-col">
        {/* THE FIX: Added flex-1, min-h-0, and flex-col so the internal components are forced to shrink-to-fit */}
        <div className="p-8 flex-1 min-h-0 flex flex-col">
          {children}
        </div>
      </main>
      
    </div>
  );
}
