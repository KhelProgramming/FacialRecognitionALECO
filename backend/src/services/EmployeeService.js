const prisma = require('../config/database');

class EmployeeService {
    
    // pang fetch lang ng employees
    static async getAllEmployees() {
        return await prisma.employee.findMany({
            orderBy: { lastName: 'asc' }
        });
    }

    // pag ma register ini ki employee
    static async registerEmployee(employeeData) {
        return await prisma.employee.create({
            data: {
                companyId: employeeData.companyId,
                firstName: employeeData.firstName,
                middleName: employeeData.middleName || null,
                lastName: employeeData.lastName,
                department: employeeData.department,
                division: employeeData.division,
                position: employeeData.position,
                isActive: true
            }
        });
    }

    // pag ma toggle lang if active pa ba or hindi yung employee
    static async toggleStatus(employeeId, isActiveStatus) {
        return await prisma.employee.update({
            where: { id: String(employeeId) },
            data: { isActive: isActiveStatus }
        });
    }

    // for updating lang ng data ng employee
    static async updateEmployee(employeeId, updateData) {
        return await prisma.employee.update({
            where: { id: String(employeeId) },
            data: {
                firstName: updateData.firstName,
                middleName: updateData.middleName || null,
                lastName: updateData.lastName,
                department: updateData.department,
                division: updateData.division,
                position: updateData.position
            }
        });
    }
}

module.exports = EmployeeService;