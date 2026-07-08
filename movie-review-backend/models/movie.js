const db = require('../db');

const Movie = {
  getAllMovies: (callback) => {
    const sql = 'SELECT * FROM movies ORDER BY release_date DESC';
    db.query(sql, callback);
  },

  getMovieById: (id, callback) => {
    const sql = 'SELECT * FROM movies WHERE id = ?';
    db.query(sql, [id], callback);
  },

  createMovie: (movieData, callback) => {
    const sql = 'INSERT INTO movies (title, genre, release_date, description) VALUES (?, ?, ?, ?)';
    const values = [movieData.title, movieData.genre, movieData.release_date, movieData.description];

    db.query(sql, values, (err, result) => {
      if (err) return callback(err);
      callback(null, result);
    });
  },

  updateMovie: (id, updateData, callback) => {
    let fields = [];
    let values = [];

    if (updateData.title) {
      fields.push('title = ?');
      values.push(updateData.title);
    }
    if (updateData.genre) {
      fields.push('genre = ?');
      values.push(updateData.genre);
    }
    if (updateData.release_date) {
      fields.push('release_date = ?');
      values.push(updateData.release_date);
    }
    if (updateData.description) {
      fields.push('description = ?');
      values.push(updateData.description);
    }

    if (fields.length === 0) {
      return callback(null, { message: 'Nothing to update.' });
    }

    values.push(id);

    const sql = `UPDATE movies SET ${fields.join(', ')} WHERE id = ?`;

    db.query(sql, values, (err, result) => {
      if (err) return callback(err);
      callback(null, result);
    });
  },

  deleteMovie: (id, callback) => {
    const sql = 'DELETE FROM movies WHERE id = ?';
    db.query(sql, [id], callback);
  },

  // FIXED: Tucked cleanly inside the Movie object definition block!
  getRecommendations: (userId, callback) => {
    const sql = `
      SELECT m.*, AVG(r_all.rating) as avg_rating
      FROM movies m
      -- Join to get all reviews for averaging out the score
      LEFT JOIN reviews r_all ON m.id = r_all.movie_id
      WHERE m.genre IN (
        -- Subquery: Find genres of movies that THIS user rated highly (4 or 5 stars)
        SELECT DISTINCT movies.genre 
        FROM reviews 
        JOIN movies ON reviews.movie_id = movies.id 
        WHERE reviews.user_id = ? AND reviews.rating >= 4
      )
      -- Exclude movies that THIS user has already reviewed
      AND m.id NOT IN (
        SELECT movie_id FROM reviews WHERE user_id = ?
      )
      GROUP BY m.id
      ORDER BY avg_rating DESC
      LIMIT 5; -- Keep it to a top 5 list
    `;

    db.query(sql, [userId, userId], callback);
  }
};

module.exports = Movie;