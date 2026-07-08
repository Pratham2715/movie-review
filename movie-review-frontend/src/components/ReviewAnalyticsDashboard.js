import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';

const COLORS = ['#4CAF50', '#FFC107', '#F44336']; // green, yellow, red

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem('token');
        const config = {
          headers: { Authorization: `Bearer ${token}` },
        };
        const res = await axios.get('/api/admin/reviews/statistics', config);
        setStats(res.data);
        setError('');
      } catch {
        setError('Failed to load analytics data.');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) return <p>Loading analytics dashboard...</p>;
  if (error) return <p style={{ color: 'red' }}>{error}</p>;

  const sentimentData = [
    { name: 'Positive', value: stats.sentiment_counts.positive },
    { name: 'Neutral', value: stats.sentiment_counts.neutral },
    { name: 'Negative', value: stats.sentiment_counts.negative },
  ];

  return (
    <div style={{ maxWidth: 900, margin: 'auto', padding: '2rem' }}>
      <h2>Reviews Analytics Dashboard</h2>
      <p>Total Reviews: {stats.total_reviews}</p>

      <h3>Sentiment Distribution</h3>
      <PieChart width={400} height={300}>
        <Pie
          data={sentimentData}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          outerRadius={100}
          label
        >
          {sentimentData.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
      </PieChart>

      <h3>Top Keywords</h3>
      <BarChart width={600} height={300} data={stats.top_keywords} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
        <XAxis dataKey="keyword" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Bar dataKey="count" fill="#8884d8" />
      </BarChart>
    </div>
  );
};

export default AdminDashboard;
