import React, { useState, useEffect } from 'react';
import { EmployeeLedger } from './components/EmployeeLedger';

export default function EmployeeLedgerView() {
  const [employees, setEmployees] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // --- NEW: State for the Edit Modal ---
  const [editingEmployee, setEditingEmployee] = useState(null);

  const fetchEmployees = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('http://localhost:3000/api/employees');
      if (response.ok) {
        const data = await response.json();
        setEmployees(data);
      }
    } catch (error) {
      console.error("Failed to fetch employees:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const handleToggleStatus = async (employeeId, newStatus) => {
    setEmployees(currentEmployees => 
      currentEmployees.map(emp => emp.id === employeeId ? { ...emp, isActive: newStatus } : emp)
    );
    try {
      const response = await fetch(`http://localhost:3000/api/employees/${employeeId}/toggle`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: newStatus })
      });
      if (!response.ok) throw new Error("Failed to update status");
    } catch (error) {
      fetchEmployees(); 
    }
  };

  // --- NEW: Logic to process the edit save ---
  const handleSaveEdit = async (employeeId, updatedData) => {
    try {
      const response = await fetch(`http://localhost:3000/api/employees/${employeeId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedData)
      });
      
      if (response.ok) {
        setEmployees(currentEmployees => 
          currentEmployees.map(emp => 
            emp.id === employeeId ? { ...emp, ...updatedData } : emp
          )
        );
        setEditingEmployee(null); 
      } else {
        console.error("Failed to update database");
      }
    } catch (error) {
      console.error("Network error during update:", error);
    }
  };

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
            onEditClick={setEditingEmployee} // --- NEW: Pass the click trigger down ---
          />
        )}

      </EmployeeLedger>

      {/* --- NEW: Render the modal conditionally on top --- */}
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