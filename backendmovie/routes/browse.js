const express = require('express');
const router  = express.Router();
const auth    = require('../middleware/auth');
const c       = require('../controllers/browseController');

router.get('/genres',              c.getGenres);
router.get('/trending',            c.getTrending);
router.get('/search',              c.searchMedia);
router.get('/movies/:genre',       c.getMoviesByGenre);
router.get('/series/:genre',       c.getSeriesByGenre);
router.get('/details/movie/:id',   c.getMovieDetails);
router.get('/details/series/:id',  c.getSeriesDetails);
router.get('/providers/:type/:id', c.getWatchProviders);
router.get('/my-rating/:type/:id', auth, c.getMyRating);
router.post('/rate',               auth, c.rateMedia);
router.post('/watchlist',          auth, c.toggleWatchlist);
router.get('/watchlist',           auth, c.getWatchlist);

module.exports = router;