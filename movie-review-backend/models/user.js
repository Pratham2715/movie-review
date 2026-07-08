const db = require('../db');

const User = {
  createUser: (username, email, hashedPassword, role, callback) => {
    const sql = 'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)';
    db.query(sql, [username, email, hashedPassword, role], callback);
  },

  findByEmail: (email, callback) => {
    const sql = 'SELECT * FROM users WHERE email = ?';
    db.query(sql, [email], callback);
  },

  findById: (id, callback) => {
    const sql = 'SELECT * FROM users WHERE id = ?';
    db.query(sql, [id], callback);
  },

  updateUser: (userId, updateData, callback) => {
    let fields = [];
    let values = [];

    // Only add fields if provided
    if (updateData.username) {
      fields.push('username = ?');
      values.push(updateData.username);
    }

    if (updateData.email) {
      fields.push('email = ?');
      values.push(updateData.email);
    }

    if (updateData.password) {
      fields.push('password = ?');
      values.push(updateData.password);
    }

    if (fields.length === 0) {
      // Nothing to update
      return callback(null, { message: 'Nothing to update.' });
    }

    values.push(userId);

    const sql = `UPDATE users SET ${fields.join(', ')} WHERE id = ?`;

    db.query(sql, values, (err, result) => {
      if (err) {
        console.error('DB error in updateUser:', err); // ← Debug log
        return callback(err);
      }
      // Optionally check affectedRows for confirmation
      if (result.affectedRows === 0) {
        return callback(new Error('No user found to update.'));
      }
      callback(null, { message: 'Update successful.', result });
    });
  },

  // New method: Get all users (for admin)
  getAll: (callback) => {
    const sql = 'SELECT id, username, email, role, created_at FROM users';
    db.query(sql, callback);
  },

  // New method: Update user role by ID
  updateUserRoleById: (id, role, callback) => {
    const sql = 'UPDATE users SET role = ? WHERE id = ?';
    db.query(sql, [role, id], callback);
  },

  // Existing method: Update user role by Email
  updateUserRole: (email, role, callback) => {
    const sql = 'UPDATE users SET role = ? WHERE email = ?';
    db.query(sql, [role, email], (err, result) => {
      if (err) return callback(err);
      callback(null, result);
    });
  },

  // New method: Delete user by ID
  deleteUser: (id, callback) => {
    const sql = 'DELETE FROM users WHERE id = ?';
    db.query(sql, [id], callback);
  },
};

module.exports = User;
