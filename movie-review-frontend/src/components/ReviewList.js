import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import ReviewFormModal from './ReviewFormModal';

const ReviewList = ({ movieId }) => {
  const [reviews, setReviews] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingReview, setEditingReview] = useState(null);
  const [keywordFilter, setKeywordFilter] = useState('');
  const [sentimentFilter, setSentimentFilter] = useState('all');
  const [sortOption, setSortOption] = useState('date_desc');

  // Fetch userId from JWT
  const userId = (() => {
    const token = localStorage.getItem('token');
    if (!token) return null;
    try {
      const payload = JSON.parse(window.atob(token.split('.')[1]));
      return payload.id;
    } catch {
      return null;
    }
  })();

  // Fetch role from localStorage
  const role = localStorage.getItem('role');

  // Review API fetch logic
  const fetchReviews = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
      const res = await axios.get(`http://localhost:5000/api/reviews/movie/${movieId}`, config);
      setReviews(res.data);
      setError('');
    } catch {
      setError('Failed to load reviews.');
    } finally {
      setLoading(false);
    }
  }, [movieId]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  // Helpers for sentiment and filtering
  const getSentimentLabel = score => {
    if (score > 1) return { label: 'Positive', color: 'green', emoji: '😊' };
    if (score < -1) return { label: 'Negative', color: 'red', emoji: '😞' };
    return { label: 'Neutral', color: 'gray', emoji: '😐' };
  };

  const sentimentCategory = score => {
    if (score > 1) return 'positive';
    if (score < -1) return 'negative';
    return 'neutral';
  };

  const filteredSortedReviews = reviews
    .filter(r => {
      const kwMatch = keywordFilter.trim() === '' ||
        (r.keywords && r.keywords.toLowerCase().includes(keywordFilter.trim().toLowerCase())) ||
        r.comment.toLowerCase().includes(keywordFilter.trim().toLowerCase());
      const sentimentMatch = sentimentFilter === 'all' || sentimentFilter === sentimentCategory(r.sentiment);
      return kwMatch && sentimentMatch;
    })
    .sort((a, b) => {
      if (sortOption === 'date_desc') return new Date(b.created_at) - new Date(a.created_at);
      if (sortOption === 'date_asc') return new Date(a.created_at) - new Date(b.created_at);
      if (sortOption === 'sentiment_desc') return b.sentiment - a.sentiment;
      if (sortOption === 'sentiment_asc') return a.sentiment - b.sentiment;
      return 0;
    });

  const handleAdd = () => { setEditingReview(null); setModalOpen(true); };
  const handleEdit = review => { setEditingReview(review); setModalOpen(true); };
  
  const handleDelete = async id => {
    if (!window.confirm('Delete this review?')) return;
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:5000/api/reviews/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      // Update state directly so the review vanishes instantly
      setReviews(prevReviews => prevReviews.filter(review => review.id !== id));
    } catch (err) {
      console.error(err);
      alert('Failed to delete review.');
    }
  };

  const handleSubmit = async ({ rating, comment }) => {
    try {
      const token = localStorage.getItem('token');
      if (editingReview) {
        await axios.put(`http://localhost:5000/api/reviews/${editingReview.id}`, { rating, comment }, {
          headers: { Authorization: `Bearer ${token}` },
        });
      } else {
        await axios.post(`http://localhost:5000/api/reviews`, { movie_id: movieId, rating, comment }, {
          headers: { Authorization: `Bearer ${token}` },
        });
      }
      setModalOpen(false);
      fetchReviews();
    } catch {
      alert('Failed to save review.');
    }
  };

  const userReview = reviews.find(r => r.user_id === userId);

  if (loading) return <p>Loading reviews...</p>;
  if (error) return <p style={{ color: 'red' }}>{error}</p>;

  return (
    <div style={{ maxWidth: 700, margin: 'auto' }}>
      <h3>Reviews</h3>

      <div style={{ marginBottom: '1rem' }}>
        <label>
          Filter by Keyword:{' '}
          <input type="text" value={keywordFilter} onChange={e => setKeywordFilter(e.target.value)} />
        </label>
        {' '}
        <label>
          Filter by Sentiment:{' '}
          <select value={sentimentFilter} onChange={e => setSentimentFilter(e.target.value)}>
            <option value="all">All</option>
            <option value="positive">Positive</option>
            <option value="neutral">Neutral</option>
            <option value="negative">Negative</option>
          </select>
        </label>
        {' '}
        <label>
          Sort By:{' '}
          <select value={sortOption} onChange={e => setSortOption(e.target.value)}>
            <option value="date_desc">Date (Newest First)</option>
            <option value="date_asc">Date (Oldest First)</option>
            <option value="sentiment_desc">Sentiment (High to Low)</option>
            <option value="sentiment_asc">Sentiment (Low to High)</option>
          </select>
        </label>
      </div>

      {!userReview && userId && (
        <button onClick={handleAdd} style={{ marginBottom: '1rem' }}>
          Add Review
        </button>
      )}

      {filteredSortedReviews.length === 0 ? (
        <p>No reviews found.</p>
      ) : (
        <ul style={{ listStyle: 'none', paddingLeft: 0 }}>
          {filteredSortedReviews.map(review => {
            const sentiment = getSentimentLabel(review.sentiment);
            return (
              <li key={review.id} style={{ borderBottom: '1px solid #ccc', marginBottom: '1rem', paddingBottom: '0.75rem' }}>
                <strong>{review.username || 'Anonymous'}</strong> rated: {review.rating} / 5
                <p>{review.comment}</p>
                <p style={{ margin: '0.5rem 0' }}>
                  <em>Keywords:</em> {review.keywords || 'None'}
                </p>
                <p style={{ color: sentiment.color, margin: '0.25rem 0' }}>
                  Sentiment: {sentiment.label} {sentiment.emoji}
                </p>
                <small style={{ display: 'block', marginBottom: '8px' }}>
                  Posted: {new Date(review.created_at).toLocaleString()}
                </small>

                {/* Fixed operational layout wrapper */}
                {(userId === review.user_id || role === 'admin') && (
                  <>
                    <button
                      style={{ marginRight: '0.5rem', padding: '0.3rem 0.6rem', cursor: 'pointer' }}
                      onClick={() => handleEdit(review)}
                    >
                      Edit
                    </button>
                    <button
                      style={{ padding: '0.3rem 0.6rem', cursor: 'pointer' }}
                      onClick={() => handleDelete(review.id)}
                    >
                      Delete
                    </button>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <ReviewFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        existingReview={editingReview}
      />
    </div>
  );
};

export default ReviewList;