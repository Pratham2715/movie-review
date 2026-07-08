import React, { useState, useEffect } from 'react';

const ReviewFormModal = ({ isOpen, onClose, onSubmit, existingReview }) => {
  const [rating, setRating] = useState(existingReview?.rating || 5);
  const [comment, setComment] = useState(existingReview?.comment || '');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (existingReview) {
      setRating(existingReview.rating);
      setComment(existingReview.comment);
    } else {
      setRating(5);
      setComment('');
    }
  }, [existingReview]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (comment.trim() === '') {
      alert('Please enter a comment');
      return;
    }
    setLoading(true);
    await onSubmit({ rating, comment });
    setLoading(false);
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.3)', display: 'flex', justifyContent: 'center', alignItems: 'center',
      zIndex: 1000,
    }}>
      <form 
        onSubmit={handleSubmit} 
        style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '8px', minWidth: '300px' }}
      >
        <h3>{existingReview ? 'Edit Review' : 'Add Review'}</h3>
        
        <label>
          Rating:
          <select value={rating} onChange={(e) => setRating(Number(e.target.value))} disabled={loading}>
            {[1,2,3,4,5].map(n => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
        <br /><br />
        <label>
          Comment:
          <textarea 
            rows={4} 
            value={comment} 
            onChange={(e) => setComment(e.target.value)} 
            disabled={loading}
            style={{ width: '100%' }}
          />
        </label>
        <br />
        <button type="submit" disabled={loading} style={{ marginRight: '1rem' }}>
          {loading ? 'Saving...' : 'Submit'}
        </button>
        <button type="button" onClick={onClose} disabled={loading}>
          Cancel
        </button>
      </form>
    </div>
  );
};

export default ReviewFormModal;
