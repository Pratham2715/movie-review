import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const ReviewModeration = () => {
  const [reviews, setReviews] = useState([]);
  const [selectedReviews, setSelectedReviews] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const role = localStorage.getItem('role');
    if (role !== 'admin') {
      navigate('/');
      return;
    }
    fetchReviews();
  }, [navigate]);

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const res = await axios.get('http://localhost:5000/api/reviews', config);
      setReviews(res.data);
      setError('');
    } catch {
      setError('Failed to load reviews');
    } finally {
      setLoading(false);
    }
  };

  const toggleSelect = (reviewId) => {
    setSelectedReviews(prev => {
      const updated = new Set(prev);
      if (updated.has(reviewId)) updated.delete(reviewId);
      else updated.add(reviewId);
      return updated;
    });
  };

  const deleteReview = async (reviewId) => {
    if (!window.confirm('Delete this review?')) return;
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };
      await axios.delete(`http://localhost:5000/api/admin/review/${reviewId}`, config);
      fetchReviews();
      setSelectedReviews(prev => {
        const updated = new Set(prev);
        updated.delete(reviewId);
        return updated;
      });
    } catch {
      alert('Failed to delete review');
    }
  };

  const batchDelete = async () => {
    if (selectedReviews.size === 0) return alert('No reviews selected');
    if (!window.confirm(`Delete ${selectedReviews.size} selected reviews?`)) return;

    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };
      for (let reviewId of selectedReviews) {
        await axios.delete(`http://localhost:5000/api/admin/review/${reviewId}`, config);
      }
      fetchReviews();
      setSelectedReviews(new Set());
    } catch {
      alert('Failed to delete selected reviews');
    }
  };

  const getSentimentLabel = (score) => {
    if (score > 1) return { label: 'Positive', color: 'green', emoji: '😊' };
    if (score < -1) return { label: 'Negative', color: 'red', emoji: '😞' };
    return { label: 'Neutral', color: 'gray', emoji: '😐' };
  };

  if (loading) return <p>Loading reviews...</p>;
  if (error) return <p style={{ color: 'red' }}>{error}</p>;

  return (
    <div style={{ maxWidth: '900px', margin: 'auto', padding: '1rem' }}>
      <h2>Review Moderation</h2>
      <button onClick={batchDelete} disabled={selectedReviews.size === 0}>
        Delete Selected
      </button>
      <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem' }}>
        <thead>
          <tr>
            <th></th>
            <th>User</th>
            <th>Movie</th>
            <th>Rating</th>
            <th>Comment</th>
            <th>Date</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {reviews.map((review) => {
            const sentiment = getSentimentLabel(review.sentiment);
            return (
              <tr key={review.id} style={{ borderBottom: '1px solid #ccc' }}>
                <td>
                  <input
                    type="checkbox"
                    checked={selectedReviews.has(review.id)}
                    onChange={() => toggleSelect(review.id)}
                  />
                </td>
                <td>{review.username || 'Anonymous'}</td>
                <td>{review.movie_title || review.movie_id}</td>
                <td>{review.rating}</td>
                <td>
                  {review.comment}
                  <br />
                  <small><em>Keywords:</em> {review.keywords || 'None'}</small>
                  <br />
                  <small style={{ color: sentiment.color }}>
                    Sentiment: {sentiment.label} {sentiment.emoji}
                  </small>
                </td>
                <td>{new Date(review.created_at).toLocaleString()}</td>
                <td>
                  <button onClick={() => deleteReview(review.id)} style={{ color: 'red' }}>
                    Delete
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default ReviewModeration;
