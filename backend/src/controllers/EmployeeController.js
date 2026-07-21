const EmployeeService =  require('../services/EmployeeService');

const registerEmployee = async (req, res) => {

    try {
        // extraction of data lang from the request.
        const { firstName, lastName } = req.body;
        const files = req.files;
        
        if (!firstName || !lastName ) {
            return res.status(400).json({ error: "First and Last name are required."});
        }

        // tapon lang sa service 
        const newEmployee = await EmployeeService.registerEmployee(req.body);
        
        // balik response sa frontend
        return res.status(201).json({ message: 'Employee registered successfully', employee: newEmployee });

    } catch (error) {
        return res.status(500).json({ error: 'Internal Server Error. '});
    }

};

const getAllEmployee = async (req, res) => {

    try {
        // tapon lang ulet sa service para sa fetching ng employees
        const employee = await EmployeeService.getAllEmployees();
        return res.status(200).json(employee);

    } catch (error) {
        return res.status(500).json({ error: 'Internal Server Error. '});
    }

}

const toggleEmployeeStatus = async (req, res) => {
    
    try {
        const { id } = req.params;
        const { isActive } = req.body;

        // tapon lang ng extracted infos sa service
        const updateEmployee = await EmployeeService.toggleStatus(id, isActive);
        return res.status(200).json({ message: "Status update successfully.", employee: updateEmployee });

    } catch (error) {
        return res.status(500).json({ error: "Internal Service Error. "});
    }

}

const updateEmployee = async (req, res) => {

    try {
        const { id } = req.params;

        // same thing, tapon lang ulit sa service.
        const updateEmployee = await EmployeeService.updateEmployee(id, req.body);

        return res.status(200).json({ message: "Employee updated successfully." });
    } catch (error) {
        return res.status(500).json({ error: "Internal Server Error." });
    }

}

module.exports = { registerEmployee, getAllEmployee, toggleEmployeeStatus, updateEmployee };