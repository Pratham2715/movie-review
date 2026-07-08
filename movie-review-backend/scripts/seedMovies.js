const axios = require('axios');

const API_URL = 'http://localhost:5000/api'; // Adjust if needed

const adminToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6Miwicm9sZSI6InVzZXIiLCJpYXQiOjE3NjM1NDg4MDgsImV4cCI6MTc2MzU1MjQwOH0.-EZl5Ete_On2cWhPA2up9ngY2TV3QSILPeGC2OI8IFA'; // Replace with valid token

const config = {
  headers: { Authorization: `Bearer ${adminToken}` }
};

const movies = [
  {
    title: 'Inception',
    genre: 'Sci-Fi',
    release_date: '2010-07-16',
    description: 'A thief who steals corporate secrets through dream-sharing technology.'
  },
  {
    title: 'The Matrix',
    genre: 'Sci-Fi',
    release_date: '1999-03-31',
    description: 'A hacker discovers reality is a simulation and joins a rebellion.'
  },
  {
    title: 'Interstellar',
    genre: 'Adventure',
    release_date: '2014-11-07',
    description: 'Explorers travel through a wormhole in space to save humanity.'
  },
  {
    title: 'The Dark Knight',
    genre: 'Action',
    release_date: '2008-07-18',
    description: 'Batman battles the Joker in Gotham City.'
  },
  {
    title: 'Pulp Fiction',
    genre: 'Crime',
    release_date: '1994-10-14',
    description: 'The lives of criminals intertwine in unpredictable ways.'
  },
  {
    title: 'Fight Club',
    genre: 'Drama',
    release_date: '1999-10-15',
    description: 'A man forms an underground fight club to deal with his frustrations.'
  },
  {
    title: 'Forrest Gump',
    genre: 'Drama',
    release_date: '1994-07-06',
    description: 'Life story of a man with a kind heart navigating historical moments.'
  },
  {
    title: 'The Shawshank Redemption',
    genre: 'Drama',
    release_date: '1994-09-23',
    description: 'Two imprisoned men bond over years in a harsh prison.'
  },
  {
    title: 'Gladiator',
    genre: 'Action',
    release_date: '2000-05-05',
    description: 'A former general fights as a gladiator to avenge his family.'
  },
  {
    title: 'The Lord of the Rings: The Fellowship of the Ring',
    genre: 'Fantasy',
    release_date: '2001-12-19',
    description: 'A hobbit and friends begin a quest to destroy a powerful ring.'
  },
  {
    title: 'The Godfather',
    genre: 'Crime',
    release_date: '1972-03-24',
    description: 'The aging patriarch of an organized crime dynasty transfers control.'
  },
  {
    title: 'Jurassic Park',
    genre: 'Adventure',
    release_date: '1993-06-11',
    description: 'Dinosaurs are brought back to life in a theme park.'
  },
];

async function seed() {
  try {
    for (const movie of movies) {
      // Attempt to create each movie; you can catch duplicates in backend as preferred
      await axios.post(`${API_URL}/movie`, movie, config);
      console.log(`Inserted movie: ${movie.title}`);
    }
    console.log('All movies seeded successfully.');
  } catch (error) {
    console.error('Error seeding movies:', error.response?.data || error.message);
  }
}

seed();
