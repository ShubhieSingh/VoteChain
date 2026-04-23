const express = require('express');
const {
  getOverview,
  getUsers,
  createUser,
  deleteUser,
  updateUserProfile,
  updateUserRole,
  updateVoteStatus,
  getTransactions,
} = require('../controllers/adminController');
const { protect } = require('../middlewares/authMiddleware');
const { authorizeRoles } = require('../middlewares/roleMiddleware');

const router = express.Router();

router.use(protect, authorizeRoles('admin'));

router.get('/overview', getOverview);
router.get('/transactions', getTransactions);
router.get('/users', getUsers);
router.post('/users', createUser);
router.delete('/users/:userId', deleteUser);
router.patch('/users/:userId', updateUserProfile);
router.patch('/users/:userId/role', updateUserRole);
router.patch('/users/:userId/vote-status', updateVoteStatus);

module.exports = router;
