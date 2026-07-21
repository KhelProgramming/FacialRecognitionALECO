import React from 'react';

export function EmployeeLedger({ children }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col w-full">
      {children}
    </div>
  );
}

EmployeeLedger.Header = function Header({ title, subtitle }) {
  return (
    <div className="px-6 py-5 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
      <div>
        <h2 className="text-xl font-bold text-gray-800">{title}</h2>
        <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
      </div>
    </div>
  );
};

// --- UPDATED: Added onEditClick to the Table props ---
EmployeeLedger.Table = function Table({ employees, onToggleStatus, onEditClick }) {
  return (
    // 1. ADDED: overflow-y-auto and max-h-[65vh] to create the scrollable area
    <div className="overflow-x-auto overflow-y-auto max-h-[65vh]">
      <table className="w-full text-left border-collapse">
        
        {/* 2. ADDED: sticky top-0, z-10, and bg-gray-50 so the header floats above the scrolling rows */}
        <thead className="sticky top-0 z-10 bg-gray-50">
          <tr className="border-b border-gray-100 text-xs uppercase tracking-wider text-gray-500">
            <th className="px-6 py-4 font-semibold">Employee Name</th>
            <th className="px-6 py-4 font-semibold">Role</th>
            <th className="px-6 py-4 font-semibold">Department</th>
            <th className="px-6 py-4 font-semibold text-right">System Access</th>
          </tr>
        </thead>
        
        <tbody className="divide-y divide-gray-100">
          {/* ... The rest of your tbody code remains exactly the same! ... */}
          {employees.length === 0 ? (
            <tr>
              <td colSpan="4" className="px-6 py-8 text-center text-gray-400 italic">
                No employees found in the system.
              </td>
            </tr>
          ) : (
            employees.map((emp) => (
              <tr key={emp.id} className={`transition-colors ${!emp.isActive ? 'bg-red-50/30' : 'hover:bg-gray-50/50'}`}>
                
                <td className="px-6 py-4 font-medium text-gray-800">
                  {emp.firstName} {emp.middleName ? emp.middleName.charAt(0) + '.' : ''} {emp.lastName}
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">{emp.position}</td>
                <td className="px-6 py-4 text-sm text-gray-600">
                  {emp.department} <span className="text-gray-400 text-xs uppercase ml-1">({emp.division})</span>
                </td>
                
                <td className="px-6 py-4 flex justify-end items-center gap-4">
                  {/* --- NEW: The Edit Button --- */}
                  <button 
                    onClick={() => onEditClick(emp)}
                    className="text-xs font-semibold text-blue-600 hover:text-blue-800 transition-colors"
                  >
                    EDIT
                  </button>

                  <div className="flex items-center">
                    <span className={`text-xs font-bold mr-3 ${emp.isActive ? 'text-green-500' : 'text-red-500'}`}>
                      {emp.isActive ? 'ACTIVE' : 'INACTIVE'}
                    </span>
                    <button 
                      onClick={() => onToggleStatus(emp.id, !emp.isActive)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${emp.isActive ? 'bg-blue-600' : 'bg-gray-300'}`}
                    >
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${emp.isActive ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

EmployeeLedger.SkeletonTable = function SkeletonTable({ rows = 5 }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-gray-50 border-b border-gray-100 text-xs uppercase tracking-wider text-gray-500">
            <th className="px-6 py-4 font-semibold">Employee Name</th>
            <th className="px-6 py-4 font-semibold">Role</th>
            <th className="px-6 py-4 font-semibold">Department</th>
            <th className="px-6 py-4 font-semibold text-right">System Access</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {Array.from({ length: rows }).map((_, index) => (
             <tr key={index}>
               <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded-md w-32 animate-pulse"></div></td>
               <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded-md w-24 animate-pulse" style={{ animationDelay: '75ms' }}></div></td>
               <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded-md w-32 animate-pulse" style={{ animationDelay: '150ms' }}></div></td>
               <td className="px-6 py-4 flex justify-end"><div className="h-6 bg-gray-200 rounded-full w-11 animate-pulse" style={{ animationDelay: '225ms' }}></div></td>
             </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// --- NEW: The Edit Modal Compound Component ---
EmployeeLedger.EditModal = function EditModal({ employee, onClose, onSave }) {
  if (!employee) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const updatedData = {
      firstName: formData.get('firstName'),
      middleName: formData.get('middleName'),
      lastName: formData.get('lastName'),
      department: formData.get('department'),
      division: formData.get('division'),
      position: formData.get('position'),
    };
    onSave(employee.id, updatedData);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-fade-in-down">
        
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <h3 className="text-lg font-bold text-gray-800">Edit Employee Record</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-red-500 transition-colors">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">First Name</label>
              <input name="firstName" defaultValue={employee.firstName} required className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Last Name</label>
              <input name="lastName" defaultValue={employee.lastName} required className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Middle Name (Optional)</label>
            <input name="middleName" defaultValue={employee.middleName || ''} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Department</label>
              <input name="department" defaultValue={employee.department} required className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Division</label>
              <input name="division" defaultValue={employee.division} required className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Position</label>
            <input name="position" defaultValue={employee.position} required className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-gray-100 mt-6">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 text-sm font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-sm">
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};