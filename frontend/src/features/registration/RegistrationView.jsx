import React, { useState } from 'react';
import { RegistrationForm } from './components/RegistrationForm';
import { useRegister } from './hooks/UseRegister'; 
import { REGISTRATION_DATA } from './config'; 

export default function RegistrationView() {
  const [imageFiles, setImageFiles] = useState(null);
  
  // THE FIX: Create a tracker that updates after every successful registration
  const [dropzoneKey, setDropzoneKey] = useState(0);
  
  const { registerEmployee, isLoading, error, success } = useRegister();

  const handleRegister = async (e) => {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    
    const employeeDetails = {
      companyId: formData.get('companyId'),
      firstName: formData.get('firstName'),
      middleName: formData.get('middleName'),
      lastName: formData.get('lastName'),
      department: formData.get('department'),
      division: formData.get('division'),
      position: formData.get('position'),
    };
    
    const isSuccess = await registerEmployee(employeeDetails, imageFiles);

    if (isSuccess) {
      e.target.reset(); 
      setImageFiles(null);
      // THE FIX: Incrementing this number forces the Dropzone to completely reset!
      setDropzoneKey(prev => prev + 1); 
    }
  };

  return (
    <div className="py-6">
      
      {error && (
        <div className="max-w-4xl mx-auto mb-4 bg-red-50 text-red-600 border border-red-200 p-4 rounded-lg shadow-sm">
          <strong>Upload Failed:</strong> {error}
        </div>
      )}
      {success && (
        <div className="max-w-4xl mx-auto mb-4 bg-green-50 text-green-600 border border-green-200 p-4 rounded-lg shadow-sm">
          <strong>Success:</strong> {success}
        </div>
      )}

      <RegistrationForm onSubmit={handleRegister}>
        
        <RegistrationForm.LeftColumn>
          <RegistrationForm.Header 
            title="Register Employee" 
            subtitle="Add new personnel and face data to the Secure Gate system." 
          />
          
          <RegistrationForm.Input name="companyId" label="Employee ID" placeholder="e.g. ALECO-2026-001" />

          <RegistrationForm.InputGroup>
            <RegistrationForm.Input name="firstName" label="First Name" placeholder="e.g. Michael Rey" />
            <RegistrationForm.Input name="middleName" label="Middle Name" placeholder="e.g. Alcazar" />
          </RegistrationForm.InputGroup>
          
          <RegistrationForm.Input name="lastName" label="Last Name" placeholder="e.g. Belga" />
          
          <RegistrationForm.Select 
            name="department" 
            label="Department" 
            options={REGISTRATION_DATA.departments} 
            placeholder="Search or Select Department"
          />
          <RegistrationForm.Select 
            name="division" 
            label="Division" 
            options={REGISTRATION_DATA.divisions} 
            placeholder="Search or Select Division"
          />
          <RegistrationForm.Select 
            name="position" 
            label="Position" 
            options={REGISTRATION_DATA.positions} 
            placeholder="Search or Select Position"
          />
        </RegistrationForm.LeftColumn>

        <RegistrationForm.RightColumn>
          {/* THE FIX: Attach the changing key to the component */}
          <RegistrationForm.Dropzone 
            key={dropzoneKey} 
            onFilesDropped={(files) => setImageFiles(files)} 
          />
          
          <RegistrationForm.Submit isLoading={isLoading}>
            Register & Upload to System
          </RegistrationForm.Submit>
        </RegistrationForm.RightColumn>

      </RegistrationForm>
    </div>
  );
}