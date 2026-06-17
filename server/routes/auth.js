const express = require('express');
const router = express.Router();
const { staffLogin } = require('../controllers/authController');

router.post('/staff-login', staffLogin);

module.exports = router;
