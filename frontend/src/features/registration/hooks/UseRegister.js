import { useState } from 'react';
import RegistrationService from '../services/RegistrationService';

export function useRegister() {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);

    const registerEmployee = async (employeeDetails, files) => {
        setIsLoading(true);
        setError(null);
        setSuccess(null);

        try {
            if (!files || files.length === 0) {
                throw new Error('Please upload at least one face image for the dataset.');
            }

            const formData = new FormData();

            formData.append('companyId', employeeDetails.companyId);
            formData.append('firstName', employeeDetails.firstName);
            formData.append('middleName', employeeDetails.middleName || '');
            formData.append('lastName', employeeDetails.lastName);
            formData.append('department', employeeDetails.department);
            formData.append('division', employeeDetails.division);
            formData.append('position', employeeDetails.position);

            for (let i = 0; i < files.length; i++){
                formData.append('employee_photos', files[i]);
            }

            // Call the isolated Service Layer!
            await RegistrationService.registerEmployee(formData);

            setSuccess(`Successfully registered ${employeeDetails.firstName} ${employeeDetails.lastName} and saved dataset!`);
            return true;
            
        } catch (err) {
            setError(err.message);
            return false;
        } finally {
            setIsLoading(false);
        }
    };

    return { registerEmployee, isLoading, error, success };
}