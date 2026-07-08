import { Navigate } from 'react-router-dom';

// AdminRoute checks if user is authenticated and has admin role
const AdminRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');

  if (!token) {
    // User not logged in, redirect to login
    return <Navigate to="/login" replace />;
  }

  if (role !== 'admin') {
    // User logged in but not admin, redirect to movies or unauthorized page
    return <Navigate to="/movies" replace />;
  }

  // User is authenticated and admin, allow rendering child components
  return children;
};

export default AdminRoute;
