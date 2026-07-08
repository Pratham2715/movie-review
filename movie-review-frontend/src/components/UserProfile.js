import React from 'react';
import '../App.css'; // Connects directly to the premium theme layout sheet

const UserProfile = ({
  user,
  error,
  success,
  editMode,
  setEditMode,
  username,
  setUsername,
  email,
  setEmail,
  newPassword,
  setNewPassword,
  onSave,
  onCancel,
}) => {
  if (!user && !error) {
    return (
      <div className="profile-page">
        <div className="profile-container" style={{ textAlign: 'center' }}>
          <p style={{ fontStyle: 'italic' }}>Loading profile information...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="profile-container">
        <h2>My Profile</h2>

        {/* Status Alerts Notification Badges */}
        {error && <div style={{ color: '#ff4a4a', backgroundColor: 'rgba(255,74,74,0.1)', padding: '12px', borderRadius: '6px', marginBottom: '16px', border: '1px solid rgba(255,74,74,0.2)' }}>{error}</div>}
        {success && <div style={{ color: '#4aff4a', backgroundColor: 'rgba(74,255,74,0.1)', padding: '12px', borderRadius: '6px', marginBottom: '16px', border: '1px solid rgba(74,255,74,0.2)' }}>{success}</div>}

        {!editMode ? (
          /* ==================== VIEWING STATE DISPLAY ==================== */
          <>
            <div className="profile-info">
              <p><strong>Username:</strong> {user?.username}</p>
              <p><strong>Email:</strong> {user?.email}</p>
              <p>
                <strong>Account Level:</strong> 
                <span className="role-badge">{user?.role || 'User'}</span>
              </p>
            </div>
            <button 
              className="navbar-btn" 
              style={{ border: 'none', cursor: 'pointer', display: 'block', width: '100%', padding: '12px' }} 
              onClick={() => setEditMode(true)}
            >
              Edit Profile Details
            </button>
          </>
        ) : (
          /* ==================== EDITING STATE FORM ==================== */
          <form onSubmit={onSave} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ color: '#ffffff', fontWeight: '500' }}>Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.15)', padding: '12px', borderRadius: '6px', color: '#fff', fontSize: '1rem' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ color: '#ffffff', fontWeight: '500' }}>Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.15)', padding: '12px', borderRadius: '6px', color: '#fff', fontSize: '1rem' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ color: '#ffffff', fontWeight: '500' }}>New Password (Leave blank to keep current)</label>
              <input
                type="password"
                placeholder="••••••••"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.15)', padding: '12px', borderRadius: '6px', color: '#fff', fontSize: '1rem' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
              <button 
                type="submit" 
                className="navbar-btn" 
                style={{ flex: 1, border: 'none', cursor: 'pointer', padding: '12px' }}
              >
                Save Changes
              </button>
              <button 
                type="button" 
                onClick={onCancel}
                style={{ flex: 1, background: 'transparent', border: '1px solid rgba(255,255,255,0.2)', color: '#ffffff', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', padding: '12px' }}
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default UserProfile;