import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import AnalyticsDashboard from './pages/AnalyticsDashboard';
import UserList from './components/admin/UserList';
import ReviewModeration from './components/admin/ReviewModeration';
import AdminDashboard from './pages/AdminDashboard';
import MoviesList from './components/MoviesList';
import MovieDetails from './pages/MovieDetails';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import AdminPanel from './pages/AdminPanel';

import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';

import './styles.css';

function App() {
  return (
    <Router>
      <NavBar />

      <Routes>
        <Route path="/" element={<Navigate to="/movies" replace />} />

        {/* Public */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* User Protected */}
        <Route
          path="/profile"
          element={<ProtectedRoute><Profile /></ProtectedRoute>}
        />
        <Route
          path="/movies/:movieId"
          element={<ProtectedRoute><MovieDetails /></ProtectedRoute>}
        />
        <Route
          path="/movies"
          element={<ProtectedRoute><MoviesList /></ProtectedRoute>}
        />

        {/* Admin Protected */}
        <Route
          path="/admin"
          element={<AdminRoute><AdminPanel /></AdminRoute>}
        />
        <Route
          path="/admin/dashboard"
          element={<AdminRoute><AdminDashboard /></AdminRoute>}
        />
        <Route
          path="/admin/analytics"
          element={<AdminRoute><AnalyticsDashboard /></AdminRoute>}
        />
        <Route
          path="/admin/users"
          element={<AdminRoute><UserList /></AdminRoute>}
        />
        <Route
          path="/admin/reviews"
          element={<AdminRoute><ReviewModeration /></AdminRoute>}
        />

        {/* Fallback 404 */}
        <Route
          path="*"
          element={<p style={{ padding: '1rem', textAlign: 'center' }}>404: Page Not Found</p>}
        />
      </Routes>
    </Router>
  );
}

export default App;
