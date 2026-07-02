const express = require('express');
const { register, login, logout, refresh, profile, changePassword } = require('../controllers/authController');
const { authMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/logout', authMiddleware, logout);
router.post('/refresh', refresh);
router.get('/profile', authMiddleware, profile);
router.patch('/change-password', authMiddleware, changePassword);

module.exports = router;
