const express = require('express');
const { createElection, getElections, updateElectionStatus } = require('../controllers/electionController');
const { protect } = require('../middlewares/authMiddleware');
const { authorizeRoles } = require('../middlewares/roleMiddleware');

const router = express.Router();

router.get('/', getElections);
router.post('/', protect, authorizeRoles('admin'), createElection);
router.patch('/:electionId/status', protect, authorizeRoles('admin'), updateElectionStatus);

module.exports = router;
