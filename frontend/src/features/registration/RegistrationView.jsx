import React, { useState } from 'react';
import { RegistrationForm } from './components/RegistrationForm';
import { UseRegister } from './hooks/UseRegister'; 
import { REGISTRATION_DATA } from './config'; // <-- Import the new configuration file

export default function RegistrationView() {
  const [imageFiles, setImageFiles] = useState(null);
  
  // Bring in our isolated API logic
  const { registerEmployee, isLoading, error, success } = UseRegister();

  const handleRegister = async (e) => {
    e.preventDefault();
    
    // 1. Grab the text from the form fields
    const formData = new FormData(e.target);
    
    // 2. Map the new split fields exactly as they are named in the inputs
    const employeeDetails = {
      firstName: formData.get('firstName'),
      middleName: formData.get('middleName'),
      lastName: formData.get('lastName'),
      department: formData.get('department'),
      division: formData.get('division'),
      position: formData.get('position'),
    };
    
    // 3. Fire the hook with both the text data and the image state
    const isSuccess = await registerEmployee(employeeDetails, imageFiles);

    if (isSuccess) {
      // Clear the form visually after a successful upload
      e.target.reset();
      setImageFiles(null);
    }
  };

  return (
    <div className="py-6">
      
      {/* Success and Error Banners */}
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
          
          {/* Split Name Fields using InputGroup for clean layout */}
          <RegistrationForm.InputGroup>
            <RegistrationForm.Input name="firstName" label="First Name" placeholder="e.g. Michael Rey" />
            <RegistrationForm.Input name="middleName" label="Middle Name" placeholder="e.g. Alcazar" />
          </RegistrationForm.InputGroup>
          
          <RegistrationForm.Input name="lastName" label="Last Name" placeholder="e.g. Belga" />
          
          {/* Searchable Dropdowns using the new Select component */}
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
          <RegistrationForm.Dropzone 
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