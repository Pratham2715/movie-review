import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import ReviewList from '../components/ReviewList';

const MovieDetails = () => {
  const { movieId } = useParams();

  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchMovie = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem('token');
        const config = token
          ? { headers: { Authorization: `Bearer ${token}` } }
          : {};
        const res = await axios.get(
          `http://localhost:5000/api/movie/${movieId}`,
          config
        );
        setMovie(res.data);
        setError('');
      } catch {
        setError('Failed to load movie.');
      } finally {
        setLoading(false);
      }
    };
    fetchMovie();
  }, [movieId]);

  if (loading) return <p>Loading...</p>;
  if (error) return <p style={{ color: 'red' }}>{error}</p>;

  return (
    <div style={{ maxWidth: '700px', margin: 'auto', padding: '1rem' }}>
      <h2>{movie.title}</h2>
      <p>
        <strong>Genre:</strong> {movie.genre}
      </p>
      <p>
        <strong>Release Date:</strong>{' '}
        {new Date(movie.release_date).toLocaleDateString()}
      </p>
      <p>{movie.description}</p>
      {/* Only one place for all review actions! */}
      <ReviewList movieId={movieId} />
    </div>
  );
};

export default MovieDetails;
