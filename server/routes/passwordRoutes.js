const express = require('express');
const { requestPasswordReset, resetPassword } = require('../controllers/passwordController');

const router = express.Router();

router.post('/forgot', requestPasswordReset);
router.post('/reset', resetPassword);

module.exports = router;
