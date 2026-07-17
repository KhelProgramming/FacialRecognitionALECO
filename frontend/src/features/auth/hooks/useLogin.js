import { useState } from 'react';
import AuthService from '../services/AuthService';

export function useLogin() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const login = async (username, password) => {
    setIsLoading(true);
    setError(null);

    try {
      const data = await AuthService.login(username, password);
      
      localStorage.setItem('adminToken', data.token);
      console.log("[SUCCESS] Token secured in localStorage!");
      
      return true; 
    } catch (err) {
      setError(err.message);
      return false; 
    } finally {
      setIsLoading(false);
    }
  };

  return { login, isLoading, error };
}