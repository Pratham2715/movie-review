import React, { useState, useEffect } from 'react';
import axios from 'axios';

const containerStyle = {
  maxWidth: '900px',
  margin: '2rem auto',
  padding: '1rem',
  fontFamily: 'Arial, sans-serif',
};

const sectionStyle = {
  marginBottom: '2rem',
};

const tableStyle = {
  width: '100%',
  borderCollapse: 'collapse',
};

const thStyle = {
  borderBottom: '2px solid #ddd',
  padding: '0.75rem',
  textAlign: 'left',
};

const tdStyle = {
  borderBottom: '1px solid #eee',
  padding: '0.5rem',
};

const buttonStyle = {
  marginRight: '0.5rem',
  padding: '0.3rem 0.75rem',
  cursor: 'pointer',
  borderRadius: '4px',
  border: 'none',
  fontWeight: 'bold',
};

const editButtonStyle = {
  ...buttonStyle,
  backgroundColor: '#007bff',
  color: 'white',
};

const deleteButtonStyle = {
  ...buttonStyle,
  backgroundColor: '#dc3545',
  color: 'white',
};

const AdminPanel = () => {
  const [movies, setMovies] = useState([]);
  const [users, setUsers] = useState([]);
  const [loadingMovies, setLoadingMovies] = useState(true);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [error, setError] = useState('');

  const token = localStorage.getItem('token');

  const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/movies', config);
        setMovies(res.data);
      } catch {
        setError('Failed to load movies.');
      } finally {
        setLoadingMovies(false);
      }
    };

    const fetchUsers = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/users', config);
        setUsers(res.data);
      } catch {
        setError('Failed to load users.');
      } finally {
        setLoadingUsers(false);
      }
    };

    fetchMovies();
    fetchUsers();
  }, []);

  const handleDeleteMovie = async (movieId) => {
    if (!window.confirm('Are you sure you want to delete this movie?')) return;
    try {
      await axios.delete(`http://localhost:5000/api/movies/${movieId}`, config);
      setMovies((prev) => prev.filter((movie) => movie.id !== movieId));
    } catch {
      alert('Failed to delete movie.');
    }
  };

  // Similar functions can be implemented for edit/add

  return (
    <div style={containerStyle}>
      <h1>Admin Panel</h1>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      <section style={sectionStyle}>
        <h2>Movies Management</h2>
        {loadingMovies ? (
          <p>Loading movies...</p>
        ) : (
          <table style={tableStyle}>
            <thead>
              <tr>
                <th style={thStyle}>Title</th>
                <th style={thStyle}>Genre</th>
                <th style={thStyle}>Release Date</th>
                <th style={thStyle}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {movies.map((movie) => (
                <tr key={movie.id}>
                  <td style={tdStyle}>{movie.title}</td>
                  <td style={tdStyle}>{movie.genre}</td>
                  <td style={tdStyle}>
                    {movie.release_date && new Date(movie.release_date).toLocaleDateString()}
                  </td>
                  <td style={tdStyle}>
                    <button style={editButtonStyle} onClick={() => alert('Edit movie feature')}>
                      Edit
                    </button>
                    <button
                      style={deleteButtonStyle}
                      onClick={() => handleDeleteMovie(movie.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section style={sectionStyle}>
        <h2>User Management</h2>
        {loadingUsers ? (
          <p>Loading users...</p>
        ) : (
          <table style={tableStyle}>
            <thead>
              <tr>
                <th style={thStyle}>Username</th>
                <th style={thStyle}>Email</th>
                <th style={thStyle}>Role</th>
                <th style={thStyle}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td style={tdStyle}>{user.username}</td>
                  <td style={tdStyle}>{user.email}</td>
                  <td style={tdStyle}>{user.role}</td>
                  <td style={tdStyle}>
                    <button style={editButtonStyle} onClick={() => alert('Edit user feature')}>
                      Edit
                    </button>
                    <button
                      style={deleteButtonStyle}
                      onClick={() => alert('Delete user feature')}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
};

export default AdminPanel;
