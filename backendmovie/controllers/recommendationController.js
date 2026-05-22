const db   = require('../config/db');
const tmdb = require('../services/tmdbService');

const cosine = (a, b) => {
  const common = Object.keys(a).filter(k => b[k]);
  if (!common.length) return 0;
  let dot = 0, na = 0, nb = 0;
  common.forEach(k => { dot += a[k]*b[k]; na += a[k]**2; nb += b[k]**2; });
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
};

const getRecommendations = async (req, res) => {
  const userId = req.user.id;
  const { type = 'movie' } = req.query;

  try {
    const [myRatings] = await db.query(
      'SELECT tmdb_id, rating, genre_ids FROM ratings WHERE user_id=? AND media_type=?',
      [userId, type]
    );

    if (!myRatings.length) {
      const trending = await tmdb.getTrending(type === 'movie' ? 'movie' : 'tv');
      return res.json({ items: trending, method: 'trending', message: 'Trending this week — rate some to personalise!' });
    }

    const myMap = {};
    myRatings.forEach(r => { myMap[r.tmdb_id] = r.rating; });
    const ratedIds = new Set(myRatings.map(r => r.tmdb_id));

    const likedGenres = {};
    myRatings.filter(r => r.rating >= 4).forEach(r => {
      try {
        JSON.parse(r.genre_ids || '[]').forEach(gid => {
          likedGenres[gid] = (likedGenres[gid] || 0) + 1;
        });
      } catch {}
    });

    const [otherRatings] = await db.query(
      'SELECT user_id, tmdb_id, rating FROM ratings WHERE user_id!=? AND media_type=?',
      [userId, type]
    );

    const userMaps = {};
    otherRatings.forEach(r => {
      if (!userMaps[r.user_id]) userMaps[r.user_id] = {};
      userMaps[r.user_id][r.tmdb_id] = r.rating;
    });

    const collabScores = {};
    let totalSim = 0;
    Object.values(userMaps).forEach(otherMap => {
      const sim = cosine(myMap, otherMap);
      if (sim <= 0) return;
      totalSim += sim;
      Object.entries(otherMap).forEach(([id, rating]) => {
        const numId = parseInt(id);
        if (!ratedIds.has(numId))
          collabScores[numId] = (collabScores[numId] || 0) + sim * rating;
      });
    });
    if (totalSim > 0)
      Object.keys(collabScores).forEach(id => { collabScores[id] /= totalSim * 5; });

    const topIds = Object.entries(collabScores)
      .sort((a, b) => b[1] - a[1]).slice(0, 6).map(([id]) => parseInt(id));

    const collabItems = await Promise.allSettled(
      topIds.map(id => type === 'movie' ? tmdb.getMovieDetails(id) : tmdb.getSeriesDetails(id))
    );
    const validCollab = collabItems.filter(r => r.status === 'fulfilled').map(r => r.value);

    const topGenreEntry = Object.entries(likedGenres).sort((a, b) => b[1] - a[1])[0];
    let contentItems = [];
    if (topGenreEntry) {
      const genreMap = type === 'movie' ? tmdb.MOVIE_GENRES : tmdb.SERIES_GENRES;
      const genreKey = Object.entries(genreMap).find(([, v]) => v === parseInt(topGenreEntry[0]))?.[0];
      if (genreKey) {
        const fetched = type === 'movie'
          ? await tmdb.getMoviesByGenre(genreKey, 'top_rated')
          : await tmdb.getSeriesByGenre(genreKey, 'top_rated');
        contentItems = fetched.filter(item => !ratedIds.has(item.id)).slice(0, 6);
      }
    }

    const seen = new Set();
    const merged = [...validCollab, ...contentItems].filter(item => {
      if (seen.has(item.id)) return false;
      seen.add(item.id); return true;
    }).slice(0, 12);

    if (merged.length < 4) {
      const trending = await tmdb.getTrending(type === 'movie' ? 'movie' : 'tv');
      merged.push(...trending.filter(t => !ratedIds.has(t.id) && !seen.has(t.id)).slice(0, 12 - merged.length));
    }

    res.json({
      items: merged, method: 'hybrid',
      message: `Personalised picks based on your ${myRatings.length} rating${myRatings.length > 1 ? 's' : ''}`
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

const getMyRatings = async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM ratings WHERE user_id=? ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json(rows);
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getRecommendations, getMyRatings };