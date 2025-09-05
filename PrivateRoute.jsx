import React from 'react';
import { Navigate } from 'react-router-dom';

const PrivateRoute = ({ children }) => {
  const isAuthenticated = localStorage.getItem('adminToken');
  // Check if token exists and is not empty
  return isAuthenticated && isAuthenticated !== '' ? children : <Navigate to="/admin/login" />;
};

export default PrivateRoute;
