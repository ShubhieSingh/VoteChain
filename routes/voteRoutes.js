const express = require('express');
const { castVote, getTransactionStatus, getMyTransactions } = require('../controllers/voteController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.post('/vote', protect, castVote);
router.get('/tx/:hash', getTransactionStatus);
router.get('/my-transactions', protect, getMyTransactions);

module.exports = router;
