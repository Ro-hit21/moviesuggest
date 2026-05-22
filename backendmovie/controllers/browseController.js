const tmdb = require('../services/tmdbService');
const db   = require('../config/db');

const getGenres = (req, res) => {
  res.json([
    { key: 'action',      label: 'Action',      emoji: '💥' },
    { key: 'adventure',   label: 'Adventure',   emoji: '🗺️' },
    { key: 'animation',   label: 'Animation',   emoji: '🎨' },
    { key: 'comedy',      label: 'Comedy',      emoji: '😂' },
    { key: 'crime',       label: 'Crime',       emoji: '🔫' },
    { key: 'documentary', label: 'Documentary', emoji: '🎙️' },
    { key: 'drama',       label: 'Drama',       emoji: '🎭' },
    { key: 'fantasy',     label: 'Fantasy',     emoji: '🧙' },
    { key: 'horror',      label: 'Horror',      emoji: '👻' },
    { key: 'mystery',     label: 'Mystery',     emoji: '🔍' },
    { key: 'romance',     label: 'Romance',     emoji: '❤️' },
    { key: 'scifi',       label: 'Sci-Fi',      emoji: '🚀' },
    { key: 'thriller',    label: 'Thriller',    emoji: '😱' },
    { key: 'western',     label: 'Western',     emoji: '🤠' },
  ]);
};

const getMoviesByGenre = async (req, res) => {
  const { genre } = req.params;
  try {
    const [popular, topRated, recentlyAdded] = await Promise.all([
      tmdb.getMoviesByGenre(genre, 'popular'),
      tmdb.getMoviesByGenre(genre, 'top_rated'),
      tmdb.getMoviesByGenre(genre, 'recently_added'),
    ]);
    res.json({
      genre,
      type: 'movie',
      popular:       Array.isArray(popular)       ? popular       : [],
      topRated:      Array.isArray(topRated)      ? topRated      : [],
      recentlyAdded: Array.isArray(recentlyAdded) ? recentlyAdded : [],
    });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to fetch movies' });
  }
};

const getSeriesByGenre = async (req, res) => {
  const { genre } = req.params;
  try {
    const [popular, topRated, recentlyAdded] = await Promise.all([
      tmdb.getSeriesByGenre(genre, 'popular'),
      tmdb.getSeriesByGenre(genre, 'top_rated'),
      tmdb.getSeriesByGenre(genre, 'recently_added'),
    ]);
    res.json({
      genre,
      type: 'series',
      popular:       Array.isArray(popular)       ? popular       : [],
      topRated:      Array.isArray(topRated)      ? topRated      : [],
      recentlyAdded: Array.isArray(recentlyAdded) ? recentlyAdded : [],
    });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to fetch series' });
  }
};

const getMovieDetails = async (req, res) => {
  try {
    const data = await tmdb.getMovieDetails(req.params.id);
    if (!data) return res.status(404).json({ message: 'Not found' });
    res.json(data);
  } catch {
    res.status(500).json({ message: 'Failed to fetch movie details' });
  }
};

const getSeriesDetails = async (req, res) => {
  try {
    const data = await tmdb.getSeriesDetails(req.params.id);
    if (!data) return res.status(404).json({ message: 'Not found' });
    res.json(data);
  } catch {
    res.status(500).json({ message: 'Failed to fetch series details' });
  }
};

const getTrending = async (req, res) => {
  try {
    const data = await tmdb.getTrending('all');
    res.json(Array.isArray(data) ? data : []);
  } catch {
    res.status(500).json([]);
  }
};

const searchMedia = async (req, res) => {
  const { q } = req.query;
  if (!q) return res.status(400).json({ message: 'Query required' });
  try {
    const data = await tmdb.search(q);
    res.json(Array.isArray(data) ? data : []);
  } catch {
    res.status(500).json([]);
  }
};

const rateMedia = async (req, res) => {
  const { tmdb_id, media_type, rating, title, poster_path, genre_ids } = req.body;
  if (!tmdb_id || !media_type || !rating)
    return res.status(400).json({ message: 'tmdb_id, media_type and rating required' });
  try {
    await db.query(
      `INSERT INTO ratings (user_id, tmdb_id, media_type, rating, title, poster_path, genre_ids)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE rating=?, title=?, poster_path=?`,
      [req.user.id, tmdb_id, media_type, rating, title, poster_path,
       JSON.stringify(genre_ids || []), rating, title, poster_path]
    );
    res.json({ message: 'Rating saved' });
  } catch (err) {
    console.error('rateMedia error:', err);
    res.status(500).json({ message: 'Failed to save rating' });
  }
};

const getMyRating = async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT rating FROM ratings WHERE user_id=? AND tmdb_id=? AND media_type=?',
      [req.user.id, req.params.id, req.params.type]
    );
    res.json({ rating: rows.length ? rows[0].rating : null });
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
};

const toggleWatchlist = async (req, res) => {
  const { tmdb_id, media_type, title, poster_path } = req.body;
  try {
    const [existing] = await db.query(
      'SELECT id FROM watchlist WHERE user_id=? AND tmdb_id=? AND media_type=?',
      [req.user.id, tmdb_id, media_type]
    );
    if (existing.length) {
      await db.query(
        'DELETE FROM watchlist WHERE user_id=? AND tmdb_id=? AND media_type=?',
        [req.user.id, tmdb_id, media_type]
      );
      res.json({ added: false, message: 'Removed from watchlist' });
    } else {
      await db.query(
        'INSERT INTO watchlist (user_id, tmdb_id, media_type, title, poster_path) VALUES (?,?,?,?,?)',
        [req.user.id, tmdb_id, media_type, title, poster_path]
      );
      res.json({ added: true, message: 'Added to watchlist' });
    }
  } catch (err) {
    console.error('toggleWatchlist error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

const getWatchlist = async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM watchlist WHERE user_id=? ORDER BY added_at DESC',
      [req.user.id]
    );
    res.json(rows);
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
};

const getWatchProviders = async (req, res) => {
  const { type, id } = req.params;
  try {
    const data = await tmdb.getWatchProviders(id, type);
    res.json(data);
  } catch {
    res.status(500).json({ providers: [], link: null });
  }
};

module.exports = {
  getGenres, getMoviesByGenre, getSeriesByGenre,
  getMovieDetails, getSeriesDetails, getTrending,
  searchMedia, rateMedia, getMyRating,
  toggleWatchlist, getWatchlist,
  getWatchProviders
};