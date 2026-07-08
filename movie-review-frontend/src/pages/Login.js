import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const images = {
    login: '/login-back.jpg',
  };
  const [bgImage, setBgImage] = useState(images.login);

  const handleSubmit = async (e) => {
  e.preventDefault();
  setError('');
  try {
    const response = await axios.post('http://localhost:5000/api/auth/login', {
      email,
      password,
    });
    
    // Save token and user details to localStorage
    localStorage.setItem('token', response.data.token);
    localStorage.setItem('role', response.data.role); 
    localStorage.setItem('username', response.data.username); // <-- Saves username for profile screen
    localStorage.setItem('email', response.data.email);       // <-- Saves email for profile screen
    
    navigate('/profile');
  } catch (err) {
    if (err.response && err.response.data && err.response.data.error) {
      setError(err.response.data.error);
    } else {
      setError('Login failed. Please try again.');
    }
  }
};

  const containerStyle = {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundImage: `url(${bgImage})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat',
    padding: '1rem',
  };

  return (
    <div style={containerStyle}>
      <div style={{ backgroundColor: 'rgba(107, 205, 74, 0.8)', padding: '0.5rem', borderRadius: '8px', marginBottom: '1rem' }}>
        <label htmlFor="bg-select" style={{ marginRight: '0.5rem' }}>Choose background:</label>
        <select
          id="bg-select"
          onChange={(e) => setBgImage(images[e.target.value])}
          defaultValue="login"
        >
          <option value="login">login</option>
          <option value="city">City</option>
          <option value="nature">Nature</option>
        </select>
      </div>
      <div style={{ maxWidth: '450px', width: '100%', backgroundColor: 'rgba(255,255,255,0.8)', padding: '1rem', borderRadius: '8px' }}>
        <h2>Login</h2>
        {error && <p style={{ color: 'red' }}>{error}</p>}
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1rem' }}>
            <label>Email:</label><br />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{ width: '90%', padding: '0.5rem' }}
            />
          </div>
          <div style={{ marginBottom: '1rem' }}>
            <label>Password:</label><br />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{ width: '90%', padding: '0.5rem' }}
            />
          </div>
          <button type="submit" style={{ padding: '0.5rem 1rem' }}>Login</button>
        </form>
        <p>Don't have an account? <Link to="/register">Register</Link></p>
      </div>
    </div>
  );
};

export default Login;
