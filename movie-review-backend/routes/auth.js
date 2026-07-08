const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');

const router = express.Router();
const User = require('../models/user');
require('dotenv').config();

// ==================== REGISTER ROUTE ====================
router.post('/register',
  [
    body('username').notEmpty(),
    body('email').isEmail(),
    body('password').isLength({ min: 6 }),
  ],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    // Destructured inviteCode to match the "adminCode" key sent by the React frontend form
    const { username, email, password, inviteCode } = req.body;

    User.findByEmail(email, (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      if (results.length) return res.status(400).json({ error: 'Email already exists' });

      bcrypt.hash(password, 10, (err, hashedPassword) => {
        if (err) return res.status(500).json({ error: err.message });

        // Assign role based on invite code match
        let role = 'user'; // default role
        if (inviteCode && inviteCode === process.env.ADMIN_INVITE_CODE) {
          role = 'admin';
        }

        User.createUser(username, email, hashedPassword, role, (err, result) => {
          if (err) return res.status(500).json({ error: err.message });
          res.status(201).json({ message: 'User registered successfully' });
        });
      });
    });
  }
);

// ==================== LOGIN ROUTE ====================
router.post('/login',
  [
    body('email').isEmail(),
    body('password').notEmpty(),
  ],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { email, password } = req.body;

    User.findByEmail(email, (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      if (!results.length) return res.status(400).json({ error: 'Invalid email or password' });

      const user = results[0];
      bcrypt.compare(password, user.password, (err, isMatch) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!isMatch) return res.status(400).json({ error: 'Invalid email or password' });

        const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, {
          expiresIn: '1h',
        });
        
        // FIXED: Sending both token and user metadata back to the React app
        res.json({ 
          token, 
          role: user.role, 
          username: user.username, 
          email: user.email 
        });
      });
    });
  }
);

module.exports = router;