const express = require('express');
const router  = express.Router();
const auth    = require('../middleware/auth');
const { getRecommendations, getMyRatings } = require('../controllers/recommendationController');

router.get('/',           auth, getRecommendations);
router.get('/my-ratings', auth, getMyRatings);

module.exports = router;