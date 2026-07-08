import React, { useEffect, useState } from 'react';
import axios from 'axios';

const AnalyticsDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem('token');
        const config = { headers: { Authorization: `Bearer ${token}` } };
        const res = await axios.get('http://localhost:5000/api/admin/reviews/statistics', config);
        setStats(res.data);
        setError('');
      } catch {
        setError('Failed to fetch analytics data');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <p>Loading analytics...</p>;
  if (error) return <p style={{ color: 'red' }}>{error}</p>;
  if (!stats) return null;

  return (
    <div style={{ maxWidth: 700, margin: 'auto', padding: '1rem' }}>
      <h2>Analytics Dashboard</h2>
      <p><strong>Total Reviews:</strong> {stats.total_reviews}</p>
      <p>
        <strong>Sentiment Counts:</strong><br />
        Positive: {stats.sentiment_counts.positive} <br />
        Neutral: {stats.sentiment_counts.neutral} <br />
        Negative: {stats.sentiment_counts.negative}
      </p>
      <h3>Top Keywords</h3>
      <ul>
        {stats.top_keywords.map((kw, i) => (
          <li key={i}>{kw.keyword}: {kw.count}</li>
        ))}
      </ul>
    </div>
  );
};

export default AnalyticsDashboard;
