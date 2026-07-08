const db = require('./db'); // Adjust path to your db connection file
const analyzeReview = require('./utils/analyzeReview');

const patchOldReviews = () => {
  // 1. Fetch all reviews that currently have no keywords
  const fetchSql = "SELECT id, comment, rating FROM reviews WHERE keywords IS NULL OR keywords = '' OR keywords = 'None'";
  
  db.query(fetchSql, async (err, reviews) => {
    if (err) {
      console.error('Error fetching old reviews:', err);
      process.exit(1);
    }

    if (reviews.length === 0) {
      console.log('🎉 No old reviews need patching!');
      process.exit(0);
    }

    console.log(`Found ${reviews.length} reviews to fix...`);

    // 2. Loop through each review and generate keywords
    let completed = 0;
    reviews.forEach((review) => {
      const analysis = analyzeReview(review.comment, review.rating);
      
      const updateSql = 'UPDATE reviews SET keywords = ?, sentiment = ? WHERE id = ?';
      db.query(updateSql, [analysis.keywords, analysis.sentimentScore, review.id], (updateErr) => {
        if (updateErr) console.error(`Failed updating review ID ${review.id}:`, updateErr);
        
        completed++;
        if (completed === reviews.length) {
          console.log('🚀 All historical reviews updated successfully!');
          process.exit(0);
        }
      });
    });
  });
};

patchOldReviews();