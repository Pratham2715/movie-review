import React, { useState } from 'react';
import axios from 'axios';

const ReviewForm = ({ movieId, existingReview, onReviewSaved }) => {
  const [rating, setRating] = useState(existingReview?.rating || 1);
  const [comment, setComment] = useState(existingReview?.comment || '');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem('token');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!token) {
      setError('You must be logged in to submit a review.');
      return;
    }

    if (comment.trim() === '') {
      setError('Comment cannot be empty.');
      return;
    }

    setLoading(true);

    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };

      if (existingReview) {
        await axios.post('http://localhost:5000/api/reviews', { movie_id: movieId, rating, comment }, config);
        await axios.put(`http://localhost:5000/api/reviews/${existingReview.id}`, { rating, comment }, config);

      }

      onReviewSaved();
      setComment('');
      setRating(1);

    } catch {
      setError('Failed to save review.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        maxWidth: '600px',
        margin: '1rem auto',
        border: '1px solid #ccc',
        padding: '1rem',
        borderRadius: '6px'
      }}
    >
      <h3>{existingReview ? 'Edit Your Review' : 'Add a Review'}</h3>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
        Rating:
      </label>

      <select
        value={rating}
        onChange={(e) => setRating(parseInt(e.target.value, 10))}
        required
        style={{ marginBottom: '1rem', padding: '0.4rem' }}
      >
        {[1, 2, 3, 4, 5].map((val) => (
          <option key={val} value={val}>{val}</option>
        ))}
      </select>

      <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
        Comment:
      </label>

      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        required
        placeholder="Write your review here"
        style={{
          width: '100%',
          height: '80px',
          padding: '0.5rem',
          resize: 'vertical',
          marginBottom: '1rem'
        }}
      />

      <button
        type="submit"
        disabled={loading}
        style={{
          padding: '0.5rem 1rem',
          backgroundColor: '#007bff',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer'
        }}
      >
        {loading
          ? existingReview
            ? 'Updating...'
            : 'Submitting...'
          : existingReview
            ? 'Update Review'
            : 'Submit Review'}
      </button>
    </form>
  );
};

export default ReviewForm;
