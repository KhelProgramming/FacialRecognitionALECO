import { useState } from 'react';

export function UseRegister() {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);

    const registerEmployee = async (employeeDetails, files) => {
        setIsLoading(true);
        setError(null);
        setSuccess(null);

        try {
            if (!files || files.length === 0) {
                throw new Error('Please upload atleast one face image for the dataset.');
            }

            const formData = new FormData();

            // THE FIX: Append the new companyId field
            formData.append('companyId', employeeDetails.companyId);
            formData.append('firstName', employeeDetails.firstName);
            formData.append('middleName', employeeDetails.middleName || '');
            formData.append('lastName', employeeDetails.lastName);
            formData.append('department', employeeDetails.department);
            formData.append('division', employeeDetails.division);
            formData.append('position', employeeDetails.position);

            for (let i=0; i < files.length; i++){
                formData.append('employee_photos', files[i]);
            }

            const response = await fetch('http://localhost:3000/api/employees/register', {
                method: 'POST',
                body: formData,
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to register employee and upload dataset.');
            }

            setSuccess(`Successfully registered ${employeeDetails.firstName} ${employeeDetails.lastName} and saved dataset!`);
            
            return true;
        } catch (err) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    return { registerEmployee, isLoading, error, success };
}