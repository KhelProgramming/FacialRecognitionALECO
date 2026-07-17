class EmployeeService {
    static async getAllEmployees() {
        const response = await fetch('http://localhost:3000/api/employees');
        if (!response.ok) throw new Error('Failed to fetch employees');
        return await response.json();
    }

    static async toggleStatus(id, isActive) {
        const response = await fetch(`http://localhost:3000/api/employees/${id}/toggle`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ isActive })
        });
        if (!response.ok) throw new Error("Failed to update status");
        return await response.json();
    }

    static async updateEmployee(id, updatedData) {
        const response = await fetch(`http://localhost:3000/api/employees/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedData)
        });
        if (!response.ok) throw new Error("Failed to update database");
        return await response.json();
    }
}

export default EmployeeService;