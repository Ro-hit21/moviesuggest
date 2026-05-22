const express = require('express');
const cors = require('cors');
const axios = require('axios');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:5173'],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Test TMDB connection
app.get('/test-tmdb', async (req, res) => {
  try {
    const result = await axios.get('https://api.themoviedb.org/3/trending/all/week', {
      params: { api_key: process.env.TMDB_API_KEY },
      timeout: 10000
    });
    res.json({ success: true, total: result.data.results.length, first: result.data.results[0].title || result.data.results[0].name });
  } catch (err) {
    res.json({ success: false, error: err.message, code: err.code });
  }
});

app.use('/api/auth',            require('./routes/auth'));
app.use('/api/browse',          require('./routes/browse'));
app.use('/api/recommendations', require('./routes/recommendations'));

app.get('/', (req, res) => res.json({ message: '🎬 CineMatch API v2 running!' }));

app.listen(PORT, () => console.log('🚀 Server running on http://localhost:' + PORT));