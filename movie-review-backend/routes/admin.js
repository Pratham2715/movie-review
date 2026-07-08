const express = require('express');
const authenticateToken = require('../middlewares/authMiddleware');
const roleMiddleware = require('../middlewares/roleMiddleware');
const User = require('../models/user');
const Review = require('../models/review');
const db = require('../db');

const router = express.Router();

router.use(authenticateToken);
router.use(roleMiddleware('admin'));

// Get all users
router.get('/users', (req, res) => {
  User.getAll((err, users) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    res.json(users);
  });
});

// Update user role by ID
router.put('/update-role', (req, res) => {
  const { userId, newRole } = req.body;
  if (!userId || !newRole) {
    return res.status(400).json({ error: 'userId and newRole are required' });
  }
  User.updateUserRoleById(userId, newRole, (err, result) => {
    if (err) return res.status(500).json({ error: 'Failed to update user role' });
    if (result.affectedRows === 0) return res.status(404).json({ error: 'User not found' });
    res.json({ message: `User role updated to ${newRole}` });
  });
});

// Update user role by email
router.put('/users/role/:email', (req, res) => {
  const userEmail = req.params.email;
  const { role } = req.body;
  if (!role) {
    return res.status(400).json({ error: 'Role is required' });
  }
  User.updateUserRole(userEmail, role, (err, result) => {
    if (err) return res.status(500).json({ error: 'Failed to update user role' });
    if (result.affectedRows === 0) return res.status(404).json({ error: 'User not found' });
    res.json({ message: `User role updated to ${role}` });
  });
});

// Delete user by ID
router.delete('/delete-user/:id', (req, res) => {
  const userId = req.params.id;
  User.deleteUser(userId, (err, result) => {
    if (err) return res.status(500).json({ error: 'Failed to delete user' });
    if (result.affectedRows === 0) return res.status(404).json({ error: 'User not found' });
    res.json({ message: 'User deleted successfully' });
  });
});

// Delete review by ID
router.delete('/review/:id', (req, res) => {
  const reviewId = req.params.id;
  Review.deleteById(reviewId, (err, result) => {
    if (err) return res.status(500).json({ error: 'Failed to delete review' });
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Review not found' });
    res.json({ message: 'Review deleted successfully' });
  });
});

// NEW: Get all reviews for admin moderation
router.get('/review', (req, res) => {
  Review.getAllReviews((err, reviews) => {
    if (err) return res.status(500).json({ error: 'Failed to load reviews' });
    res.json(reviews);
  });
});

// Analytics statistics endpoint (unchanged)
router.get('/reviews/statistics', (req, res) => {
  const sentimentQuery = `
    SELECT 
      SUM(CASE WHEN sentiment > 1 THEN 1 ELSE 0 END) AS positive,
      SUM(CASE WHEN sentiment BETWEEN -1 AND 1 THEN 1 ELSE 0 END) AS neutral,
      SUM(CASE WHEN sentiment < -1 THEN 1 ELSE 0 END) AS negative,
      COUNT(*) AS total_reviews
    FROM reviews
  `;

  const keywordsQuery = `
    SELECT keywords, COUNT(*) AS count
    FROM reviews
    WHERE keywords IS NOT NULL AND keywords != ''
    GROUP BY keywords
    ORDER BY count DESC
    LIMIT 10
  `;

  db.query(sentimentQuery, (err, sentimentResult) => {
    if (err) return res.status(500).json({ error: 'Database error on sentiment aggregation' });

    db.query(keywordsQuery, (err2, keywordsResult) => {
      if (err2) return res.status(500).json({ error: 'Database error on keywords aggregation' });

      const keywordCounts = {};
      keywordsResult.forEach(row => {
        row.keywords.split(',').forEach(k => {
          const keyword = k.trim().toLowerCase();
          if (keyword) {
            keywordCounts[keyword] = (keywordCounts[keyword] || 0) + row.count;
          }
        });
      });

      const topKeywords = Object.entries(keywordCounts)
        .map(([keyword, count]) => ({ keyword, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);

      res.json({
        total_reviews: sentimentResult[0].total_reviews,
        sentiment_counts: {
          positive: sentimentResult[0].positive,
          neutral: sentimentResult[0].neutral,
          negative: sentimentResult[0].negative
        },
        top_keywords: topKeywords,
      });
    });
  });
});

module.exports = router;
