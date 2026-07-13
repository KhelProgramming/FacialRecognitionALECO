import { useState } from 'react';

export function UseLogin() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const login = async (username, password) => {
    setIsLoading(true);
    setError(null);

    try {
      // Send the data to my new Node.js endpoint
      const response = await fetch('http://localhost:3000/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });

      const data = await response.json();

      // error check langs if sala su password or may certain errirs.
      if (!response.ok) {
        throw new Error(data.error || 'Authentication failed.');
      }

      // basta tiga save lang kani su JWT sa memory kang browser
      localStorage.setItem('adminToken', data.token);
      console.log("[SUCCESS] Token secured in localStorage!");
      
      return true; // pang signal lang ini na nag work su login

    } catch (err) {
      setError(err.message);
      return false; // signal lang for failed login
    } finally {
      setIsLoading(false);
    }
  };

  return { login, isLoading, error };
}