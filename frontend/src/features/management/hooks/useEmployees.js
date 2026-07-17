import { useState, useEffect } from 'react';
import EmployeeService from '../services/EmployeeService';

export function useEmployees() {
    const [employees, setEmployees] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [editingEmployee, setEditingEmployee] = useState(null);

    const fetchEmployees = async () => {
        setIsLoading(true);
        try {
            const data = await EmployeeService.getAllEmployees();
            setEmployees(data);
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
        // Optimistic UI update for instant feedback
        setEmployees(current => 
            current.map(emp => emp.id === employeeId ? { ...emp, isActive: newStatus } : emp)
        );
        try {
            await EmployeeService.toggleStatus(employeeId, newStatus);
        } catch (error) {
            console.error(error);
            fetchEmployees(); // Revert back if the server fails
        }
    };

    const handleSaveEdit = async (employeeId, updatedData) => {
        try {
            await EmployeeService.updateEmployee(employeeId, updatedData);
            setEmployees(current => 
                current.map(emp => emp.id === employeeId ? { ...emp, ...updatedData } : emp)
            );
            setEditingEmployee(null);
        } catch (error) {
            console.error("Network error during update:", error);
        }
    };

    return {
        employees,
        isLoading,
        editingEmployee,
        setEditingEmployee,
        handleToggleStatus,
        handleSaveEdit
    };
}