    console.log("Starting automated seed script...");

    const axios = require('axios');

    const API_URL = 'http://localhost:5000/api';

    // Admin credentials to login and get token
    const adminLoginCredentials = {
    email: 'prathams23cs@rnsit.ac.in',
    password: 'Pratham@271',
    };

    // Users to seed after registration/login
    const usersToSeed = [
    { username: 'adminUser', email: 'admin@example.com', password: 'Admin123!', role: 'admin' },
    { username: 'modUser', email: 'mod@example.com', password: 'Mod123!', role: 'moderator' },
    { username: 'regularUser', email: 'user@example.com', password: 'User123!', role: 'user' },
    ];

    // Movies to seed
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
    // Add more movies as needed with same structure
    ];

    async function login(email, password) {
    try {
        const res = await axios.post(`${API_URL}/auth/login`, { email, password });
        return res.data.token;
    } catch (err) {
        console.error(`Login failed for ${email}:`, err.response?.data || err.message);
        process.exit(1);
    }
    }

    async function registerUser(user) {
    try {
        const res = await axios.post(`${API_URL}/auth/register`, {
        username: user.username,
        email: user.email,
        password: user.password,
        role: user.role,  // Add role here if backend allows
        });
        console.log(`Registered new user: ${user.username}`);
        return res.data;
    } catch (err) {
        console.error(`Failed to register user ${user.username}:`, err.response?.data || err.message);
    }
    }

    async function seedUsers(token, users) {
    const config = { headers: { Authorization: `Bearer ${token}` } };
    for (const user of users) {
        try {
        // Register user first if your API requires separate registration for password hashing
        await registerUser(user);

        // Then update role via API on correct route
        await axios.put(`${API_URL}/admin/users/role/${user.email}`, { role: user.role }, config);

        console.log(`Set role for user: ${user.username} as ${user.role}`);
        } catch (err) {
        console.error(`Failed to seed user ${user.username}:`, err.response?.data || err.message);
        }
    }
    }


    async function seedMovies(token, movies) {
    const config = { headers: { Authorization: `Bearer ${token}` } };
    for (const movie of movies) {
        try {
        await axios.post(`${API_URL}/movie`, movie, config); // corrected URL from /movies to /movie
        console.log(`Inserted movie: ${movie.title}`);
        } catch (err) {
        console.error(`Failed to insert movie ${movie.title}:`, err.response?.data || err.message);
        }
    }
    }

    async function main() {
    // Login as admin to get token
    const token = await login(adminLoginCredentials.email, adminLoginCredentials.password);
    console.log('Logged in as admin.');

    // Seed users (register + set roles)
    await seedUsers(token, usersToSeed);

    // Seed movies
    await seedMovies(token, movies);

    console.log('Database seeding completed.');
    }

    main();
