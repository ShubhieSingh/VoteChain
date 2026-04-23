const express = require('express');
const {
	createCandidate,
	getCandidates,
	deleteCandidate,
	toggleCandidateStatus,
} = require('../controllers/candidateController');
const { protect } = require('../middlewares/authMiddleware');
const { authorizeRoles } = require('../middlewares/roleMiddleware');
const { uploadCandidateAssets } = require('../middlewares/uploadMiddleware');

const router = express.Router();

router.post(
	'/',
	protect,
	authorizeRoles('admin'),
	uploadCandidateAssets.fields([
		{ name: 'photo', maxCount: 1 },
		{ name: 'partySymbol', maxCount: 1 },
	]),
	createCandidate
);
router.get('/', getCandidates);
router.delete('/:candidateId', protect, authorizeRoles('admin'), deleteCandidate);
router.patch('/:candidateId/status', protect, authorizeRoles('admin'), toggleCandidateStatus);

module.exports = router;
