// 1. Import required modules and packages
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');  // Or use express.json() instead
require('dotenv').config();

const db = require('./db');                    // Your database connection module
const authRoutes = require('./routes/auth');   // Auth routes (login/register)
const profileRoutes = require('./routes/profile'); // Profile or other protected routes
const adminRoutes = require('./routes/admin');// Admin routes
const reviewRoutes = require('./routes/review');
const movieRoutes = require('./routes/movie');

console.log('authRoutes:', typeof authRoutes);
console.log('profileRoutes:', typeof profileRoutes);
console.log('adminRoutes:', typeof adminRoutes);
console.log('reviewRoutes:', typeof reviewRoutes);
console.log('movieRoutes:', typeof movieRoutes);

// 2. Create one instance of your Express app
const app = express();
const port = process.env.PORT || 5000;

// 3. Apply middleware (these run for every request)
app.use(cors());
app.use(bodyParser.json());  // Parses incoming JSON data

// 4. Define a test route to check DB connectivity
app.get('/', (req, res) => {
  db.query('SELECT NOW() AS now', (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Database query error' });
    }
    res.json({ serverTime: results[0].now });
  });
});

console.log('authRoutes:', authRoutes);
console.log('profileRoutes:', profileRoutes);


// 5. Mount your route handlers on specific URL paths
app.use('/api/auth', authRoutes);       // All auth related routes start with /api/auth
app.use('/api/profile', profileRoutes); // Protected profile routes start with /api/profile
app.use('/api/admin', adminRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/movie', movieRoutes);

// 6. Start the server at the defined port
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
