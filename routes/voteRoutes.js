const express = require('express');
const { castVote, getTransactionStatus } = require('../controllers/voteController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.post('/vote', protect, castVote);
router.get('/tx/:hash', getTransactionStatus);

module.exports = router;
