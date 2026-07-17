import React from 'react';
import { EmployeeLedger } from './components/EmployeeLedger';
import { useEmployees } from './hooks/useEmployees';

export default function EmployeeLedgerView() {
  // 1. Grab everything from our custom hook!
  const {
      employees,
      isLoading,
      editingEmployee,
      setEditingEmployee,
      handleToggleStatus,
      handleSaveEdit
  } = useEmployees();

  // 2. Render the clean UI
  return (
    <div className="py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <EmployeeLedger>
        
        <EmployeeLedger.Header 
          title="Personnel Database" 
          subtitle="Manage active system access for all registered employees."
        />
        
        {isLoading ? (
          <EmployeeLedger.SkeletonTable rows={5} />
        ) : (
          <EmployeeLedger.Table 
            employees={employees} 
            onToggleStatus={handleToggleStatus}
            onEditClick={setEditingEmployee} 
          />
        )}

      </EmployeeLedger>

      {/* Render the modal conditionally on top */}
      {editingEmployee && (
        <EmployeeLedger.EditModal 
          employee={editingEmployee}
          onClose={() => setEditingEmployee(null)}
          onSave={handleSaveEdit}
        />
      )}
    </div>
  );
}