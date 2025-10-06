const express = require('express');
const router = express.Router();
const auth = require('../middlewares/authMiddleware');
const chatController = require('../controllers/chatController');

// GET /api/chat/pool/:poolId - Get chat history for a pool
router.get('/pool/:poolId', auth, chatController.getChatHistory);

module.exports = router;
