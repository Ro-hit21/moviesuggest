const axios = require('axios');
const https = require('https');
require('dotenv').config();

const BASE = process.env.TMDB_BASE_URL   || 'https://api.themoviedb.org/3';
const KEY  = process.env.TMDB_API_KEY;
const IMG  = process.env.TMDB_IMAGE_BASE || 'https://image.tmdb.org/t/p/w500';

console.log('TMDB KEY loaded:', KEY ? 'YES - ' + KEY.substring(0, 6) + '...' : 'NO - KEY MISSING');

const MOVIE_GENRES = {
  action:      28,
  adventure:   12,
  animation:   16,
  comedy:      35,
  crime:       80,
  documentary: 99,
  drama:       18,
  fantasy:     14,
  horror:      27,
  romance:     10749,
  scifi:       878,
  thriller:    53,
  western:     37,
  mystery:     9648,
  music:       10402,
  history:     36
};

const SERIES_GENRES = {
  action:      10759,
  adventure:   10759,
  animation:   16,
  comedy:      35,
  crime:       80,
  documentary: 99,
  drama:       18,
  fantasy:     10765,
  horror:      9648,
  romance:     10749,
  scifi:       10765,
  thriller:    9648,
  western:     37,
  mystery:     9648,
  music:       10402,
  history:     36
};

// axios instance with keepAlive and timeout
const tmdbAxios = axios.create({
  baseURL: BASE,
  timeout: 15000,
  headers: { 'Accept': 'application/json' },
  httpsAgent: new https.Agent({
    keepAlive: true,
    rejectUnauthorized: false
  })
});

// retry helper — tries up to 3 times
const get = async function(url, params) {
  params = params || {};
  const fullParams = Object.assign({ api_key: KEY, language: 'en-US' }, params);
  let lastError;

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await tmdbAxios.get(url, { params: fullParams });
      return res;
    } catch (err) {
      lastError = err;
      const status  = err.response ? err.response.status : null;
      const msg     = err.message;
      console.error('TMDB attempt ' + attempt + ' failed:', url, '| status:', status, '| msg:', msg);

      // dont retry on 401 bad key or 404 not found
      if (status === 401 || status === 404) break;

      // wait 1s then 2s before retrying
      if (attempt < 3) {
        await new Promise(function(resolve) { setTimeout(resolve, attempt * 1000); });
      }
    }
  }
  throw lastError;
};

// ── Formatters ────────────────────────────────────────
const formatMovie = function(item) {
  return {
    id:           item.id,
    title:        item.title        || item.name  || 'Unknown',
    overview:     item.overview     || '',
    poster:       item.poster_path  ? IMG + item.poster_path : null,
    backdrop:     item.backdrop_path ? 'https://image.tmdb.org/t/p/w1280' + item.backdrop_path : null,
    rating:       item.vote_average || 0,
    votes:        item.vote_count   || 0,
    release_date: item.release_date || item.first_air_date || '',
    genre_ids:    item.genre_ids    || [],
    media_type:   'movie'
  };
};

const formatSeries = function(item) {
  return {
    id:           item.id,
    title:        item.name         || item.title || 'Unknown',
    overview:     item.overview     || '',
    poster:       item.poster_path  ? IMG + item.poster_path : null,
    backdrop:     item.backdrop_path ? 'https://image.tmdb.org/t/p/w1280' + item.backdrop_path : null,
    rating:       item.vote_average || 0,
    votes:        item.vote_count   || 0,
    release_date: item.first_air_date || item.release_date || '',
    genre_ids:    item.genre_ids    || [],
    media_type:   'series'
  };
};

// ── Movies by Genre ───────────────────────────────────
const getMoviesByGenre = async function(genreKey, category, page) {
  category = category || 'popular';
  page     = page     || 1;

  const genreId = MOVIE_GENRES[genreKey.toLowerCase()];
  if (!genreId) { console.error('Unknown movie genre:', genreKey); return []; }

  let sortBy = 'popularity.desc';
  if (category === 'top_rated')      sortBy = 'vote_average.desc';
  if (category === 'recently_added') sortBy = 'primary_release_date.desc';

  const extra = {};
  if (category === 'top_rated') { extra['vote_count.gte'] = 200; }
  if (category === 'recently_added') {
    const today = new Date().toISOString().split('T')[0];
    const ago   = new Date(Date.now() - 180 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    extra['primary_release_date.gte'] = ago;
    extra['primary_release_date.lte'] = today;
  }

  try {
    const res     = await get('/discover/movie', Object.assign({ with_genres: genreId, sort_by: sortBy, page: page }, extra));
    const results = res.data && res.data.results ? res.data.results : [];
    return results.slice(0, 20).map(formatMovie);
  } catch (err) {
    console.error('getMoviesByGenre failed:', genreKey, category, err.message);
    return [];
  }
};

// ── Series by Genre ───────────────────────────────────
const getSeriesByGenre = async function(genreKey, category, page) {
  category = category || 'popular';
  page     = page     || 1;

  const genreId = SERIES_GENRES[genreKey.toLowerCase()];
  if (!genreId) { console.error('Unknown series genre:', genreKey); return []; }

  let sortBy = 'popularity.desc';
  if (category === 'top_rated')      sortBy = 'vote_average.desc';
  if (category === 'recently_added') sortBy = 'first_air_date.desc';

  const extra = {};
  if (category === 'top_rated') { extra['vote_count.gte'] = 100; }
  if (category === 'recently_added') {
    const today = new Date().toISOString().split('T')[0];
    const ago   = new Date(Date.now() - 180 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    extra['first_air_date.gte'] = ago;
    extra['first_air_date.lte'] = today;
  }

  try {
    const res     = await get('/discover/tv', Object.assign({ with_genres: genreId, sort_by: sortBy, page: page }, extra));
    const results = res.data && res.data.results ? res.data.results : [];
    return results.slice(0, 20).map(formatSeries);
  } catch (err) {
    console.error('getSeriesByGenre failed:', genreKey, category, err.message);
    return [];
  }
};

// ── Movie Details ─────────────────────────────────────
const getMovieDetails = async function(id) {
  try {
    const detailsRes = await get('/movie/' + id, { append_to_response: 'videos' });
    const creditsRes = await get('/movie/' + id + '/credits');
    const d = detailsRes.data;

    const trailerObj = d.videos && d.videos.results
      ? d.videos.results.find(function(v) { return v.type === 'Trailer' && v.site === 'YouTube'; })
      : null;

    const cast = creditsRes.data.cast
      ? creditsRes.data.cast.slice(0, 6).map(function(c) {
          return { name: c.name, character: c.character, photo: c.profile_path ? IMG + c.profile_path : null };
        })
      : [];

    return Object.assign(formatMovie(d), {
      tagline: d.tagline  || '',
      runtime: d.runtime  || null,
      genres:  d.genres   ? d.genres.map(function(g) { return g.name; }) : [],
      cast:    cast,
      trailer: trailerObj ? trailerObj.key : null
    });
  } catch (err) {
    console.error('getMovieDetails failed:', id, err.message);
    return null;
  }
};

// ── Series Details ────────────────────────────────────
const getSeriesDetails = async function(id) {
  try {
    const detailsRes = await get('/tv/' + id, { append_to_response: 'videos' });
    const creditsRes = await get('/tv/' + id + '/credits');
    const d = detailsRes.data;

    const trailerObj = d.videos && d.videos.results
      ? d.videos.results.find(function(v) { return v.type === 'Trailer' && v.site === 'YouTube'; })
      : null;

    const cast = creditsRes.data.cast
      ? creditsRes.data.cast.slice(0, 6).map(function(c) {
          return { name: c.name, character: c.character, photo: c.profile_path ? IMG + c.profile_path : null };
        })
      : [];

    return Object.assign(formatSeries(d), {
      tagline:  d.tagline             || '',
      seasons:  d.number_of_seasons  || null,
      episodes: d.number_of_episodes || null,
      genres:   d.genres ? d.genres.map(function(g) { return g.name; }) : [],
      cast:     cast,
      trailer:  trailerObj ? trailerObj.key : null
    });
  } catch (err) {
    console.error('getSeriesDetails failed:', id, err.message);
    return null;
  }
};

// ── Trending ──────────────────────────────────────────
const getTrending = async function(type) {
  type = type || 'all';
  try {
    const res     = await get('/trending/' + type + '/week');
    const results = res.data && res.data.results ? res.data.results : [];
    return results.slice(0, 10).map(function(item) {
      return item.media_type === 'tv' ? formatSeries(item) : formatMovie(item);
    });
  } catch (err) {
    console.error('getTrending failed:', type, err.message);
    return [];
  }
};

// ── Search ────────────────────────────────────────────
const search = async function(query) {
  try {
    const res     = await get('/search/multi', { query: query });
    const results = res.data && res.data.results ? res.data.results : [];
    return results
      .filter(function(item) { return item.media_type === 'movie' || item.media_type === 'tv'; })
      .slice(0, 20)
      .map(function(item) {
        return item.media_type === 'tv' ? formatSeries(item) : formatMovie(item);
      });
  } catch (err) {
    console.error('search failed:', query, err.message);
    return [];
  }
};
const getWatchProviders = async function(id, type) {
  var cacheKey = 'providers_' + type + '_' + id;
  var cached   = cacheGet(cacheKey);
  if (cached) return cached;

  try {
    var endpoint = type === 'series' ? '/tv/' + id + '/watch/providers' : '/movie/' + id + '/watch/providers';
    var res      = await get(endpoint);
    var results  = res.data && res.data.results ? res.data.results : {};

    // Try India first, then US, then first available country
    var countryData = results['IN'] || results['US'] || Object.values(results)[0] || null;

    if (!countryData) { cacheSet(cacheKey, []); return []; }

    // Combine flatrate (subscription) + rent + buy
    var flatrate = countryData.flatrate || [];
    var rent     = countryData.rent     || [];
    var buy      = countryData.buy      || [];

    var allProviders = [];
    var seen         = {};

    flatrate.forEach(function(p) {
      if (!seen[p.provider_id]) {
        seen[p.provider_id] = true;
        allProviders.push({ id: p.provider_id, name: p.provider_name, logo: 'https://image.tmdb.org/t/p/w92' + p.logo_path, type: 'stream' });
      }
    });
    rent.forEach(function(p) {
      if (!seen[p.provider_id]) {
        seen[p.provider_id] = true;
        allProviders.push({ id: p.provider_id, name: p.provider_name, logo: 'https://image.tmdb.org/t/p/w92' + p.logo_path, type: 'rent' });
      }
    });
    buy.forEach(function(p) {
      if (!seen[p.provider_id]) {
        seen[p.provider_id] = true;
        allProviders.push({ id: p.provider_id, name: p.provider_name, logo: 'https://image.tmdb.org/t/p/w92' + p.logo_path, type: 'buy' });
      }
    });

    var link = countryData.link || null;
    var data = { providers: allProviders, link: link };
    cacheSet(cacheKey, data);
    return data;
  } catch (err) {
    console.error('getWatchProviders failed:', id, err.message);
    return { providers: [], link: null };
  }
};

module.exports = {
  getMoviesByGenre,
  getMovieDetails,
  getSeriesByGenre,
  getSeriesDetails,
  getTrending,
  search,
  getWatchProviders,
  MOVIE_GENRES,
  SERIES_GENRES
};