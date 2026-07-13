import React from 'react';
import { Navigate } from 'react-router-dom';

export function ProtectedRoute({ children }){
    // pang check lang ini if nakalog-in ba sya via jwt pass
    const token = localStorage.getItem('adminToken');

    if (!token) {
        return <Navigate to="/" replace />
    }

    // if meron silang jwt, render page lang.
    return children;
}