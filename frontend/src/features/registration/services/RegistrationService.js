class RegistrationService {
    static async registerEmployee(formData) {
        const response = await fetch('http://localhost:3000/api/employees/register', {
            method: 'POST',
            body: formData,
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Failed to register employee and upload dataset.');
        }  
        
        return data;
    }
}

export default RegistrationService;