const express = require('express');
const { getProfile, updateProfile } = require('../controllers/userController');
const { protect } = require('../middlewares/authMiddleware');
const { uploadUserPhoto } = require('../middlewares/uploadMiddleware');

const router = express.Router();

router.get('/profile', protect, getProfile);
router.patch('/profile', protect, uploadUserPhoto.single('photo'), updateProfile);

module.exports = router;
