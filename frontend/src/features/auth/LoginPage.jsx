import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthLayout } from './components/AuthLayout';
import { AuthForm } from './components/AuthForm';
import { useLogin } from './hooks/useLogin';

export default function LoginPage() {
  // Bring in the independent API logic
  const { login, isLoading, error } = useLogin();
  const navigate = useNavigate(); 

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    
    // Extract the typed values directly from the form
    const formData = new FormData(e.target);
    const username = formData.get('username');
    const password = formData.get('password');

    // Trigger the fetch request
    const isSuccess = await login(username, password);
    
    if (isSuccess) {
      // alert("Welcome to ALECO Secure Gate! The JWT is stored.");
      // We will build the routing to the Dashboard next!
      navigate('/dashboard')
    }
  };

  return (
    <AuthLayout 
      title="Albay Electric Cooperative, Inc." 
      subtitle="Enter your credentials to access the deployment dashboard."
    >
      <AuthForm onSubmit={handleLoginSubmit}>
        <AuthForm.Username name="username" placeholder="Enter admin username" />
        <AuthForm.Password name="password" placeholder="••••••••" />
        
        {/* If the hook catches an error, display it here cleanly */}
        {error && (
          <div className="bg-red-50 text-red-500 text-sm p-3 rounded-md border border-red-100 text-center">
            {error}
          </div>
        )}

        <AuthForm.Submit isLoading={isLoading}>Sign In</AuthForm.Submit>
      </AuthForm>
    </AuthLayout>
  );
}