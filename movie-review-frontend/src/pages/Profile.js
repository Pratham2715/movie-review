import React, { useEffect, useState } from 'react';
import axios from 'axios';
import UserProfile from '../components/UserProfile'; // Adjust path if needed

const Profile = () => {
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');

  // Load user profile
  useEffect(() => {
    const token = localStorage.getItem('token');

    if (!token) {
      setError('Not authenticated');
      return;
    }

    axios
      .get('http://localhost:5000/api/profile', {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        console.log('Profile API Response:', res.data)
        setUser(res.data);
        setUsername(res.data.username);
        setEmail(res.data.email);
      })
      .catch(() => setError('Failed to fetch profile.'));
  }, []);

  // Handle profile update
  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const token = localStorage.getItem('token');

    try {
      await axios.put(
        'http://localhost:5000/api/profile',
        {
          username,
          email,
          password: newPassword || undefined,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setSuccess('Profile updated successfully!');
      setUser((prev) => ({ ...prev, username, email }));
      setEditMode(false);
      setNewPassword('');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update profile.');
    }
  };

  return (
    <UserProfile
      user={user}
      error={error}
      success={success}
      editMode={editMode}
      setEditMode={setEditMode}
      username={username}
      setUsername={setUsername}
      email={email}
      setEmail={setEmail}
      newPassword={newPassword}
      setNewPassword={setNewPassword}
      onSave={handleSave}
      onCancel={() => {
        setEditMode(false);
        setError('');
        setSuccess('');
      }}
    />
  );
};

export default Profile;
