import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './MoviesList.css';
import ReviewList from './ReviewList';  // <-- Import for reviews!

const MoviesList = () => {
  const [movies, setMovies] = useState([]);
  const [recommendations, setRecommendations] = useState([]); 
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchMoviesData = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
      
      // 1. Fetch standard movies catalog
      const moviesResponse = await axios.get('http://localhost:5000/api/movie', config);
      setMovies(moviesResponse.data);

      // 2. Fetch recommendations if authenticated
      if (token) {
        try {
          const recsResponse = await axios.get('http://localhost:5000/api/movie/recommendations/user', config);
          setRecommendations(recsResponse.data);
        } catch (recErr) {
          console.error("Failed to load recommendations:", recErr.message);
        }
      }
    } catch (err) {
      setError('Failed to load movies. Please try again.');
      setMovies([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMoviesData();
    // eslint-disable-next-line
  }, []);

  if (loading)
    return (
      <div className="movies-page">
        <div className="movies-container">
          <p style={{ fontStyle: 'italic', textAlign: 'center' }}>Loading movies...</p>
        </div>
      </div>
    );

  if (error)
    return (
      <div className="movies-page">
        <div className="movies-container">
          <p style={{ color: 'red', textAlign: 'center' }}>{error}</p>
          <button className="retry-btn" onClick={fetchMoviesData}>
            Retry
          </button>
        </div>
      </div>
    );

  return (
    <div className="movies-page">
      <div className="movies-container">
        
        {/* ==================== PREMIUM RECOMMENDATIONS SECTION ==================== */}
        {recommendations.length > 0 && (
          <div className="recommendations-wrapper" style={{ padding: '1.5rem', borderRadius: '12px', marginBottom: '2rem' }}>
            <h2 style={{ color: '#e50914', marginTop: 0, fontSize: '1.6rem' }}>🍿 Recommended For You</h2>
            <div className="rec-scroll-row" style={{ display: 'flex', gap: '1rem', overflowX: 'auto', paddingBottom: '0.75rem' }}>
              {recommendations.map(movie => (
                <div key={`rec-${movie.id}`} className="rec-card" style={{ minWidth: '260px', flexShrink: 0, background: '#1c1c1e', padding: '20px', borderRadius: '12px', border: '1px solid #2c2c2e' }}>
                  <h3>
                    <Link to={`/movies/${movie.id}`} style={{ fontWeight: 'bold', textDecoration: 'none', color: '#fff' }}>
                      {movie.title}
                    </Link>
                  </h3>
                  <p style={{ margin: '8px 0', color: '#a1a1a6' }}>
                    <strong>Genre:</strong> <span style={{ background: '#e50914', color: '#fff', padding: '2px 6px', borderRadius: '4px', fontSize: '0.8rem' }}>{movie.genre}</span><br />
                    {movie.avg_rating && <span style={{ color: '#ffb400', display: 'inline-block', marginTop: '6px' }}>⭐ Avg Rating: {Number(movie.avg_rating).toFixed(1)}</span>}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
        {/* ============================================================================ */}

        <h2>Movies List</h2>
        {movies.length === 0 && <p>No movies found.</p>}
        
        {/* Grid layout container mapping movies cleanly */}
        <div className="movies-grid">
          {movies.map(movie => (
            <div className="movie-card" key={movie.id}>
              
              {/* Top Section Content Box Wrapper */}
              <div className="movie-card-body">
                <h3>
                  <Link to={`/movies/${movie.id}`} style={{ fontWeight: 'bold', textDecoration: 'none', color: '#fff' }}>
                    {movie.title}
                  </Link>
                </h3>
                <p>
                  <strong>Genre:</strong> {movie.genre}<br />
                  <strong>Release Date:</strong> {movie.release_date ? movie.release_date.split('T')[0] : 'N/A'}
                </p>
                <p className="movie-description">{movie.description}</p>
              </div>
              
              {/* Bottom Section Review Box Wrapper */}
              <div className="movie-card-footer">
                <ReviewList movieId={movie.id} />
              </div>

            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MoviesList;