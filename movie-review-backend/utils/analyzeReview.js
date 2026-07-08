const nlp = require('compromise');
const Sentiment = require('sentiment');
const sentiment = new Sentiment();

function analyzeReview(text, starRating = null) {
  const cleanText = text.toLowerCase().trim();

  // 🛠️ FIX: Remove the restrictive condition so keywords extract for ALL reviews!
  const doc = nlp(cleanText);
  let nouns = doc.nouns().out('array');
  
  const stopwords = new Set([
    'movie', 'film', 'one', 'thing', 'time', 'scene', 'character', 
    'story', 'plot', 'acting', 'director', 'watch', 'show', 'video'
  ]);
  
  // Clean up extracted nouns
  nouns = nouns.filter(w => w.length > 2 && !stopwords.has(w));
  let uniqueKeywords = [...new Set(nouns)];

  // 💡 SMART FALLBACK: If compromise missed nouns, extract meaningful words from the sentiment analysis!
  if (uniqueKeywords.length === 0) {
    const result = sentiment.analyze(cleanText);
    // Combine positive and negative descriptive words hit by the sentiment engine
    const emotionalWords = [...result.positive, ...result.negative];
    uniqueKeywords = [...new Set(emotionalWords)].filter(w => w.length > 2);
  }

  // Final fallback text if the review text is too short or empty
  const keywordsStr = uniqueKeywords.length > 0 
    ? uniqueKeywords.slice(0, 5).join(', ')  // Cap at top 5 keywords
    : 'General Review';

  // --- Sentiment Extraction Logic ---
  const result = sentiment.analyze(cleanText);
  const score = result.score;

  let sentimentCategory = 'neutral';

  if (starRating === 1 || starRating === 2) {
    sentimentCategory = 'negative';
  } else if (starRating >= 4) {
    sentimentCategory = 'positive';
  } else if (starRating === 3) {
    if (score >= 0.5) sentimentCategory = 'positive';
    else if (score <= -0.5) sentimentCategory = 'negative';
  } else {
    if (score > 1) sentimentCategory = 'positive';
    else if (score < -1) sentimentCategory = 'negative';
  }

  let sentimentFeedback = 'Neutral sentiment';
  if (sentimentCategory === 'positive') sentimentFeedback = 'Positive sentiment 😊';
  else if (sentimentCategory === 'negative') sentimentFeedback = 'Negative sentiment 😞';

  return {
    keywords: keywordsStr, // Returns a clean comma-separated string
    sentimentScore: score,
    sentimentCategory,
    sentimentFeedback,
  };
}

module.exports = analyzeReview;