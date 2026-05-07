var express = require('express');
var router = express.Router();
const AuthController = require('../controllers/AuthController');
const auth = require('../middleware/auth');

/* GET users listing. */
router.get('/', function(req, res, next) {
  res.send('respond with a resource');
});

/* POST register */
router.post('/register', AuthController.register);

/* POST login */
router.post('/login', AuthController.login);

/* POST logout */
router.post('/logout', auth, AuthController.logout);

module.exports = router;
