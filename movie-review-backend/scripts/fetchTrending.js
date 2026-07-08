const axios = require('axios');
const db = require('../db');
const Movie = require('../models/movie');
require('dotenv').config();

const API_KEY = process.env.TMDB_API_KEY;

// TMDb uses numbers for genres, so we map the most common ones to text for your database
const genreMapping = {
  28: 'Action', 12: 'Adventure', 16: 'Animation', 35: 'Comedy', 80: 'Crime',
  99: 'Documentary', 18: 'Drama', 10751: 'Family', 14: 'Fantasy', 36: 'History',
  27: 'Horror', 10402: 'Music', 9648: 'Mystery', 10749: 'Romance', 878: 'Sci-Fi',
  10770: 'TV Movie', 53: 'Thriller', 10752: 'War', 37: 'Western'
};

async function seedTrendingMovies() {
  try {
    console.log('Fetching trending movies from TMDb...');
    
    // Fetch daily trending movies from TMDb
    const response = await axios.get(`https://api.tmdb.org/3/trending/movie/day`, {
      params: { api_key: API_KEY }
    });

    const movies = response.data.results;
    let insertedCount = 0;

    for (const movie of movies) {
      // 1. Map the primary genre ID to a string name
      const primaryGenreId = movie.genre_ids[0];
      const genreName = genreMapping[primaryGenreId] || 'Drama'; // Default fallback

      // 2. Format data to match your MySQL layout
      const movieData = {
        title: movie.title,
        genre: genreName,
        release_date: movie.release_date || '2026-01-01', // Fallback if missing
        description: movie.overview
      };

      // 3. Insert into database using your existing model
      await new Promise((resolve, reject) => {
        Movie.createMovie(movieData, (err, result) => {
          if (err) {
            // Skip duplicates if you add unique constraints later, otherwise log error
            console.error(`Failed to insert ${movie.title}:`, err.message);
            resolve(); 
          } else {
            insertedCount++;
            resolve();
          }
        });
      });
    }

    console.log(`\n🎉 Success! Successfully imported ${insertedCount} trending movies into your database.`);
    process.exit(0);

  } catch (error) {
    console.error('Error fetching data from TMDb API:', error.message);
    process.exit(1);
  }
}

seedTrendingMovies();