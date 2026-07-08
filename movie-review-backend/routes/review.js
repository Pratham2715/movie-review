const express = require('express');
const authenticateToken = require('../middlewares/authMiddleware');
const Review = require('../models/review');
const analyzeReview = require('../utils/analyzeReview');

const router = express.Router();

// ==================== CREATE A NEW REVIEW ====================
router.post('/', authenticateToken, (req, res) => {
  const { movie_id, rating, comment } = req.body;
  const user_id = req.user.id;
  const analysis = analyzeReview(comment, rating);

  const reviewData = {
    user_id,
    movie_id,
    rating,
    comment,
    keywords: analysis.keywords && Array.isArray(analysis.keywords) 
      ? analysis.keywords.join(', ') 
      : (analysis.keywords || ''),
    sentiment: analysis.sentimentScore,
  };

  Review.createReview(reviewData, (err, result) => {
    if (err) return res.status(500).json({ error: 'Failed to add review' });
    res.status(201).json({ message: 'Review added successfully', reviewId: result.insertId });
  });
});

// ==================== UPDATE A REVIEW ====================
router.put('/:id', authenticateToken, (req, res) => {
  const reviewId = req.params.id;
  const userId = req.user.id;
  const { rating, comment } = req.body;

  Review.getReviewById(reviewId, (err, review) => {
    if (err || !review) return res.status(404).json({ error: 'Review not found' });
    if (review.user_id != userId) {
      return res.status(403).json({ error: 'Not authorized' });
    }
    const analysis = analyzeReview(comment, rating);
    const updatedReviewData = {
      rating,
      comment,
      keywords: analysis.keywords && Array.isArray(analysis.keywords) 
        ? analysis.keywords.join(', ') 
        : (analysis.keywords || ''),
      sentiment: analysis.sentimentScore,
    };
    Review.updateReview(reviewId, updatedReviewData, (err, result) => {
      if (err) return res.status(500).json({ error: 'Failed to update review' });
      res.json({ message: 'Review updated' });
    });
  });
});

// ==================== GET REVIEWS FOR A MOVIE ====================
router.get('/movie/:movieId', (req, res) => {
  const movieId = req.params.movieId;
  Review.getReviewsByMovie(movieId, (err, reviews) => {
    if (err) return res.status(500).json({ error: 'Failed to fetch reviews' });
    res.json(reviews);
  });
});

// ==================== ADMIN: GET ALL REVIEWS ====================
router.get('/', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Only admins can access all reviews' });
  }
  Review.getAllReviews((err, reviews) => {
    if (err) return res.status(500).json({ error: 'Failed to fetch all reviews' });
    res.json(reviews);
  });
});

// ==================== NEW FIXED DELETE ROUTE ====================
// Handles both structural deletion permissions: Owner OR Admin accounts
router.delete('/:id', authenticateToken, (req, res) => {
  const reviewId = req.params.id;
  const userId = req.user.id;
  const userRole = req.user.role; // Safe evaluation from your authMiddleware payload

  // 1. Check if the targeted review exists first
  Review.getReviewById(reviewId, (err, review) => {
    if (err || !review) return res.status(404).json({ error: 'Review not found' });

    // 2. Authorization check: Allow action if current user is owner OR an admin
    if (review.user_id == userId || userRole === 'admin') {
      
      // Make sure your model has a matching delete query handler named 'deleteReview' 
      // (or change the method name below to match your Model setup method!)
      Review.deleteById(reviewId, (err, result) => {
        if (err) return res.status(500).json({ error: 'Failed to delete review from database' });
        return res.json({ message: 'Review deleted successfully' });
      });

    } else {
      return res.status(403).json({ error: 'Not authorized to delete this review' });
    }
  });
});

module.exports = router;