const db = require('./db'); // Adjust path to your db connection file
const analyzeReview = require('./utils/analyzeReview');

// 1. A pool of distinct, realistic movie reviewer profiles
const mockUsers = [
  { username: 'CinematicSam', role: 'user', email: 'sam@cinema.com' },
  { username: 'MovieBuff99', role: 'user', email: 'buff@cinema.com' },
  { username: 'DirectorCut_Review', role: 'user', email: 'director@cinema.com' },
  { username: 'PopcornCritic', role: 'user', email: 'critic@cinema.com' },
  { username: 'SciFi_Fanatic', role: 'user', email: 'scifi@cinema.com' }
];

// 2. Contextually accurate generic reviews to pick from randomly
const reviewPool = [
  { rating: 5, comment: "An absolute masterpiece! The pacing, acting, and exceptional direction kept me on the edge of my seat." },
  { rating: 4, comment: "Incredibly well put together. The cinematography was stunning, though the third act felt a tiny bit rushed." },
  { rating: 3, comment: "It was a decent watch. Solid performance from the lead cast, but the plot line was fairly predictable." },
  { rating: 2, comment: "Quite disappointing honestly. Great visual effects couldn't save a boring script and flat characters." },
  { rating: 5, comment: "Brilliant storytelling! This is easily one of the best releases I have watched in a very long time." }
];

const seedReviews = async () => {
  console.log('🌱 Starting background database seed configuration...');

  // Step A: Ensure our mock users exist in the users table so we have valid foreign keys (user_id)
  const userIds = [];
  for (const user of mockUsers) {
    await new Promise((resolve) => {
      db.query("SELECT id FROM users WHERE username = ?", [user.username], (err, rows) => {
        if (rows && rows.length > 0) {
          userIds.push(rows[0].id);
          resolve();
        } else {
          db.query(
            "INSERT INTO users (username, email, password, role) VALUES (?, ?, 'seeded123', ?)",
            [user.username, user.email, user.role],
            (insErr, result) => {
              if (result) userIds.push(result.insertId);
              resolve();
            }
          );
        }
      });
    });
  }

  // Step B: Grab all movies currently active on your home screen
  db.query("SELECT id, title FROM movies", (err, movies) => {
    if (err || !movies || movies.length === 0) {
      console.error('❌ Could not find any movies to seed reviews for.');
      process.exit(1);
    }

    console.log(`🎬 Found ${movies.length} movies. Generating randomized review placements...`);

    let totalInserts = 0;
    let completedInserts = 0;

    // Step C: Loop through movies and assign random user reviews
    movies.forEach((movie) => {
      const randomUserCount = Math.floor(Math.random() * 2) + 2; 
      const shuffledUsers = [...userIds].sort(() => 0.5 - Math.random()).slice(0, randomUserCount);

      shuffledUsers.forEach((userId) => {
        const reviewTemplate = reviewPool[Math.floor(Math.random() * reviewPool.length)];
        const analysis = analyzeReview(reviewTemplate.comment, reviewTemplate.rating);

        totalInserts++;

        db.query(
          "SELECT id FROM reviews WHERE user_id = ? AND movie_id = ?",
          [userId, movie.id],
          (checkErr, dupeRows) => {
            if (dupeRows && dupeRows.length > 0) {
              completedInserts++;
              if (completedInserts === totalInserts) finishSeeding();
              return; 
            }

            const insertSql = `
              INSERT INTO reviews (user_id, movie_id, rating, comment, keywords, sentiment) 
              VALUES (?, ?, ?, ?, ?, ?)
            `;
            const values = [
              userId, 
              movie.id, 
              reviewTemplate.rating, 
              reviewTemplate.comment, 
              analysis.keywords, 
              analysis.sentimentScore
            ];

            db.query(insertSql, values, (insErr) => {
              if (insErr) console.error(`❌ Placement failed for movie ${movie.title}:`, insErr);
              completedInserts++;
              if (completedInserts === totalInserts) finishSeeding();
            });
          }
        );
      });
    });
  }); // Fixed parent bracket here!
};

function finishSeeding() {
  console.log('🎉 Mock reviews seed successful! Refresh your home dashboard page view.');
  process.exit(0);
}

seedReviews();