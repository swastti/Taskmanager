const express = require('express');
const router = express.Router();
const { registerUser, loginUser, getProfile,forgotPassword,resetPassword } = require('../controllers/userController');
const { protect } = require('../middlewares/authMiddleware');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/profile', protect, getProfile); // Protected route
router.post('/forgot-password', forgotPassword);
router.put('/reset-password/:token', resetPassword);
router.get('/profile', protect, getProfile);

module.exports = router;
