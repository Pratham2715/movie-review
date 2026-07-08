import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import ReviewFormModal from './ReviewFormModal';

const ReviewModeration = () => {
  const [reviews, setReviews] = useState([]);
  const [selectedReviews, setSelectedReviews] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingReview, setEditingReview] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const role = localStorage.getItem('role');
    if (role !== 'admin') {
      navigate('/');
      return;
    }
    fetchReviews();
  }, [navigate]);

  const fetchReviews = useCallback(async () => {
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
  }, []);

  const toggleSelect = reviewId => {
    setSelectedReviews(prev => {
      const newSet = new Set(prev);
      if (newSet.has(reviewId)) newSet.delete(reviewId);
      else newSet.add(reviewId);
      return newSet;
    });
  };

  const handleDelete = async id => {
    if (!window.confirm('Delete this review?')) return;
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:5000/api/admin/review/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchReviews();
    } catch {
      alert('Failed to delete review');
    }
  };

  const handleBatchDelete = async () => {
    if (selectedReviews.size === 0) return alert('No reviews selected');
    if (!window.confirm(`Delete ${selectedReviews.size} reviews?`)) return;
    const token = localStorage.getItem('token');
    for (let reviewId of selectedReviews) {
      await axios.delete(`http://localhost:5000/api/admin/review/${reviewId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
    }
    fetchReviews();
    setSelectedReviews(new Set());
  };

  const getSentiment = score => {
    if (score > 1) return { label: 'Positive', color: 'green', emoji: '😊' };
    if (score < -1) return { label: 'Negative', color: 'red', emoji: '😞' };
    return { label: 'Neutral', color: 'gray', emoji: '😐' };
  };

  const handleEdit = review => {
    setEditingReview(review);
    setModalOpen(true);
  };

  const handleModalClose = () => {
    setModalOpen(false);
    setEditingReview(null);
  };

  const handleReviewSubmit = async ({ rating, comment }) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`http://localhost:5000/api/admin/review/${editingReview.id}`, {
        rating,
        comment,
      }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      handleModalClose();
      fetchReviews();
    } catch {
      alert('Failed to update review');
    }
  };

  if (loading) return <p>Loading reviews...</p>;
  if (error) return <p style={{ color: 'red' }}>{error}</p>;

  return (
    <div style={{ maxWidth: 900, margin: 'auto', padding: '1rem' }}>
      <h2>Review Moderation</h2>
      <button
        onClick={handleBatchDelete}
        disabled={selectedReviews.size === 0}
        style={{ marginBottom: '1rem' }}
      >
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
          {reviews.map(review => {
            const sentiment = getSentiment(review.sentiment);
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
                  <button onClick={() => handleEdit(review)} style={{ marginRight: '0.5rem' }}>Edit</button>
                  <button onClick={() => handleDelete(review.id)} style={{ color: 'red' }}>Delete</button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {modalOpen && (
        <ReviewFormModal
          isOpen={modalOpen}
          onClose={handleModalClose}
          onSubmit={handleReviewSubmit}
          existingReview={editingReview}
        />
      )}
    </div>
  );
};

export default ReviewModeration;
