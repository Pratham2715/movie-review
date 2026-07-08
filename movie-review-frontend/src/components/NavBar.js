import React from 'react';
import { Link, useNavigate, NavLink } from 'react-router-dom';
import '../App.css'; // Imports the premium navbar styles we pasted here earlier

const NavBar = () => {
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    navigate('/login');
  };

  return (
    <nav className="navbar">
      {/* Premium Theme Logo Accent Line */}
      <div className="navbar-logo">
        <Link to={token ? "/movies" : "/login"}>🎬 CineReview</Link>
      </div>

      <div className="navbar-links">
        {!token ? (
          <>
            <NavLink to="/login">Login</NavLink>
            <NavLink to="/register">Register</NavLink>
          </>
        ) : (
          <>
            <NavLink to="/movies">Movies</NavLink>
            <NavLink to="/profile">Profile</NavLink>
            {role === 'admin' && (
              <>
                <NavLink to="/admin/users">Users</NavLink>
                <NavLink to="/admin/reviews">Moderation</NavLink>
                <NavLink to="/admin/dashboard">Dashboard</NavLink>
                <NavLink to="/admin/analytics">Analytics</NavLink>
              </>
            )}
            <button onClick={handleLogout} className="navbar-btn" style={{ marginLeft: '12px', border: 'none', cursor: 'pointer' }}>
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
};

export default NavBar;