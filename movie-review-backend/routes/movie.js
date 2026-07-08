const express = require('express');
const authenticateToken = require('../middlewares/authMiddleware');
const roleMiddleware = require('../middlewares/roleMiddleware');
const Movie = require('../models/movie');
const db = require('../db'); // Adjust this path if your database connection is imported differently

const router = express.Router();

// Get all movies
router.get('/', (req, res) => {
  Movie.getAllMovies((err, movies) => {
    if (err) return res.status(500).json({ error: 'Failed to fetch movies' });
    res.json(movies);
  });
});

// Get personalized recommendations for the logged-in user
router.get('/recommendations/user', authenticateToken, (req, res) => {
  const userId = req.user.id; // Grab the logged-in user's ID from the auth token

  // 1. Attempt to fetch standard personalized recommendations
  Movie.getRecommendations(userId, (err, recommendedMovies) => {
    if (err) return res.status(500).json({ error: 'Failed to fetch recommendations' });
    
    // 💡 FIX: If the user profile yields 0 recommendations, execute a fallback community top-picks check!
    if (!recommendedMovies || recommendedMovies.length === 0) {
      const fallbackSql = `
        SELECT m.*, AVG(r.rating) as avg_rating 
        FROM movies m
        JOIN reviews r ON m.id = r.movie_id
        GROUP BY m.id
        ORDER BY avg_rating DESC
        LIMIT 5
      `;
      
      db.query(fallbackSql, (fallbackErr, fallbackResults) => {
        if (fallbackErr) {
          return res.status(500).json({ error: 'Failed to fetch fallback community recommendations' });
        }
        return res.json(fallbackResults);
      });
    } else {
      // Otherwise, return the personalized results safely
      return res.json(recommendedMovies);
    }
  });
});

// Get movie by ID
router.get('/:id', (req, res) => {
  const movieId = req.params.id;
  Movie.getMovieById(movieId, (err, movie) => {
    if (err) return res.status(500).json({ error: 'Failed to fetch movie' });
    if (!movie || !movie.length) return res.status(404).json({ error: 'Movie not found' });
    res.json(movie[0]);
  });
});

// Create a new movie (admin only)
router.post('/', authenticateToken, roleMiddleware('admin'), (req, res) => {
  const { title, genre, release_date, description } = req.body;

  if (!title || !genre || !release_date) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  Movie.createMovie({ title, genre, release_date, description }, (err, result) => {
    if (err) return res.status(500).json({ error: 'Failed to create movie' });
    res.status(201).json({ message: 'Movie created successfully', movieId: result.insertId });
  });
});

// Update movie by ID (admin only)
router.put('/:id', authenticateToken, roleMiddleware('admin'), (req, res) => {
  const movieId = req.params.id;
  const { title, genre, release_date, description } = req.body;

  if (!title || !genre || !release_date) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  Movie.updateMovie(movieId, { title, genre, release_date, description }, (err, result) => {
    if (err) return res.status(500).json({ error: 'Failed to update movie' });
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Movie not found' });
    res.json({ message: 'Movie updated successfully' });
  });
});

// Delete movie by ID (admin only)
router.delete('/:id', authenticateToken, roleMiddleware('admin'), (req, res) => {
  const movieId = req.params.id;
  Movie.deleteMovie(movieId, (err, result) => {
    if (err) return res.status(500).json({ error: 'Failed to delete movie' });
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Movie not found' });
    res.json({ message: 'Movie deleted successfully' });
  });
});

module.exports = router;