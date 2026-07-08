import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import '../App.css'; // Keeps layout consistent with our premium dark style

const Register = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [adminCode, setAdminCode] = useState(''); // New state for admin passcode
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      // Submitting form fields + our adminCode to the backend
      await axios.post('http://localhost:5000/api/auth/register', {
        username,
        email,
        password,
        inviteCode: adminCode || undefined // Only sends if something is typed
      });

      setSuccess('Account created successfully! Redirecting to login...');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Try again.');
    }
  };

  return (
    <div className="profile-page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="profile-container" style={{ width: '100%', maxWidth: '450px', marginTop: '0' }}>
        <h2>Create Account</h2>

        {error && <div style={{ color: '#ff4a4a', backgroundColor: 'rgba(255,74,74,0.1)', padding: '12px', borderRadius: '6px', marginBottom: '16px', border: '1px solid rgba(255,74,74,0.2)' }}>{error}</div>}
        {success && <div style={{ color: '#4aff4a', backgroundColor: 'rgba(74,255,74,0.1)', padding: '12px', borderRadius: '6px', marginBottom: '16px', border: '1px solid rgba(74,255,74,0.2)' }}>{success}</div>}

        <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ color: '#fff', fontWeight: '500' }}>Username</label>
            <input
              type="text"
              placeholder="Enter your username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.15)', padding: '12px', borderRadius: '6px', color: '#fff' }}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ color: '#fff', fontWeight: '500' }}>Email Address</label>
            <input
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.15)', padding: '12px', borderRadius: '6px', color: '#fff' }}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ color: '#fff', fontWeight: '500' }}>Password</label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.15)', padding: '12px', borderRadius: '6px', color: '#fff' }}
            />
          </div>

          {/* ==================== NEW ADMIN CODE FIELD ==================== */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ color: '#a1a1a6', fontWeight: '500' }}>Admin Code <span style={{ fontSize: '0.8rem', fontStyle: 'italic' }}>(Optional)</span></label>
            <input
              type="password"
              placeholder="Leave blank for standard user accounts"
              value={adminCode}
              onChange={(e) => setAdminCode(e.target.value)}
              style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.1)', padding: '12px', borderRadius: '6px', color: '#e50914', fontWeight: 'bold' }}
            />
          </div>

          <button type="submit" className="navbar-btn" style={{ border: 'none', padding: '14px', cursor: 'pointer', width: '100%', fontWeight: '700', fontSize: '1rem', marginTop: '10px' }}>
            Sign Up
          </button>
        </form>

        <p style={{ color: '#a1a1a6', textAlign: 'center', marginTop: '20px', fontSize: '0.9rem' }}>
          Already have an account? <Link to="/login" style={{ color: '#e50914', textDecoration: 'none', fontWeight: '600' }}>Log In</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;