const express = require('express');
const authenticateToken = require('../middlewares/authMiddleware');
const bcrypt = require('bcryptjs');
const User = require('../models/user');

const router = express.Router();

// GET /api/profile -- fetch full user profile by ID
router.get('/', authenticateToken, (req, res) => {
  const userId = req.user.id;

  User.findById(userId, (err, results) => {
    if (err || results.length === 0) return res.status(404).json({ error: 'User not found' });

    const user = results[0];

    res.json({
      id: user.id,
      email: user.email,
      username: user.username,
      role: user.role,
      created_at: user.created_at || user.createdAt // match DB field name
    });
  });
});

// PUT /api/profile -- update user profile
router.put('/', authenticateToken, async (req, res) => {
  const userId = req.user.id;
  const { username, email, password } = req.body;

  try {
    const updateData = { username, email };

    if (password) {
      updateData.password = await bcrypt.hash(password, 10);
    }

    User.updateUser(userId, updateData, (err, result) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      res.json({ message: 'Profile updated successfully' });
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
