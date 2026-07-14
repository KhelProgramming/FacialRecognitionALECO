const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const registerEmployee = async (req, res) => {
    try {
        const { firstName, middleName, lastName, department, division, position } = req.body;
        const files = req.files; 

        if (!firstName || !lastName) {
            return res.status(400).json({ error: "First and Last name are required." });
        }

        const newEmployee = await prisma.employee.create({
            data: {
                companyId,
                firstName,
                middleName: middleName || null,
                lastName,
                department,
                division,
                position,
                isActive: true 
            }
        });

        console.log(`[SYSTEM] Registered ${firstName} ${lastName} with ${files?.length || 0} dataset images.`);
        return res.status(201).json({ message: "Employee registered successfully", employee: newEmployee });
    } catch (error) {
        console.error("[ERROR] Failed to register employee:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
};

const getAllEmployees = async (req, res) => {
    try {
        const employees = await prisma.employee.findMany({
            orderBy: { lastName: 'asc' } 
        });
        return res.status(200).json(employees);
    } catch (error) {
        console.error("[ERROR] Failed to fetch employees:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
};

const toggleEmployeeStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { isActive } = req.body; 

        const updatedEmployee = await prisma.employee.update({
            where: { id: String(id) }, 
            data: { isActive: isActive }
        });

        return res.status(200).json({ message: "Status updated successfully", employee: updatedEmployee });
    } catch (error) {
        console.error("[ERROR] Failed to toggle status:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
};

// --- NEW: The Edit Function ---
const updateEmployee = async (req, res) => {
    try {
        const { id } = req.params;
        const { firstName, middleName, lastName, department, division, position } = req.body;

        const updatedEmployee = await prisma.employee.update({
            where: { id: String(id) },
            data: {
                firstName,
                middleName: middleName || null,
                lastName,
                department,
                division,
                position
            }
        });

        return res.status(200).json({ message: "Employee updated successfully", employee: updatedEmployee });
    } catch (error) {
        console.error("[ERROR] Failed to update employee:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
};

module.exports = { registerEmployee, getAllEmployees, toggleEmployeeStatus, updateEmployee };