const express = require('express');
const { createCandidate, getCandidates } = require('../controllers/candidateController');
const { protect } = require('../middlewares/authMiddleware');
const { authorizeRoles } = require('../middlewares/roleMiddleware');

const router = express.Router();

router.post('/', protect, authorizeRoles('admin'), createCandidate);
router.get('/', getCandidates);

module.exports = router;
