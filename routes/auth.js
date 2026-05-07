var express = require('express');
var router = express.Router();
var db = require('../config/Db');
var jwt = require('jsonwebtoken');
var bcrypt = require('bcrypt');
var dotenv = require('dotenv');
var AuthController = require('../controllers/AuthController');
var auth = require('../middleware/auth');

dotenv.config();

router.post('/login', AuthController.login);
router.post('/register', AuthController.register);
router.get('/logout', auth, AuthController.logout);

router.post('/forgot-password', auth, AuthController.forgotPassword);
router.post('/reset-password', auth, AuthController.resetPassword);

// router.get('/verify-email', AuthController.verifyEmail);

router.post('/token-refresh', auth, AuthController.tokenRefresh);

module.exports = router;