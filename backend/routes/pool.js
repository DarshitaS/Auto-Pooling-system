const express = require('express');
const router = express.Router();
const auth = require('../middlewares/authMiddleware');
const poolController = require('../controllers/poolController');

// POST /api/pools/match - Find and create a pool for user's ride
router.post('/match', auth, poolController.matchRidesToPool);

// GET /api/pools/my - Get all pools user is part of
router.get('/my', auth, poolController.getUserPools);

module.exports = router;
