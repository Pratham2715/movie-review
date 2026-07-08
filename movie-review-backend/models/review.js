const db = require('../db');

const Review = {
  createReview: (reviewData, callback) => {
    const { user_id, movie_id, rating, comment, keywords, sentiment } = reviewData;
    const sql = `INSERT INTO reviews (user_id, movie_id, rating, comment, keywords, sentiment) VALUES (?, ?, ?, ?, ?, ?)`;
    db.query(sql, [user_id, movie_id, rating, comment, keywords, sentiment], callback);
  },

  getReviewsByMovie: (movieId, callback) => {
    const sql = `SELECT r.*, u.username FROM reviews r JOIN users u ON r.user_id = u.id WHERE r.movie_id = ? ORDER BY r.created_at DESC`;
    db.query(sql, [movieId], callback);
  },

  getReviewById: (id, callback) => {
    const sql = `SELECT * FROM reviews WHERE id = ?`;
    db.query(sql, [id], (err, results) => {
      if (err) return callback(err, null);
      if (results && results.length > 0) {
        callback(null, results[0]);
      } else {
        callback(null, null);
      }
    });
  },

  updateReview: (id, reviewData, callback) => {
    const { rating, comment, keywords, sentiment } = reviewData;
    const sql = `UPDATE reviews SET rating = ?, comment = ?, keywords = ?, sentiment = ?, updated_at = NOW() WHERE id = ?`;
    db.query(sql, [rating, comment, keywords, sentiment, id], callback);
  },

  deleteById: (id, callback) => {
    const sql = `DELETE FROM reviews WHERE id = ?`;
    db.query(sql, [id], callback);
  },

  // NEW METHOD: Get all reviews with username, ordered by date DESC
  getAllReviews: (callback) => {
    const sql = `
      SELECT r.*, u.username 
      FROM reviews r 
      JOIN users u ON r.user_id = u.id 
      ORDER BY r.created_at DESC
    `;
    db.query(sql, [], callback);
  }
};

module.exports = Review;
