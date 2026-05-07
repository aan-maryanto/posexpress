var express = require('express');
var router = express.Router();
var db = require('../config/Db');

/* GET home page. */
router.get('/', function(req, res, next) {
  res.render('index', { title: 'Express' });
});

router.get('/test-db', async (req, res) => {
  try {
    const result = await db.any('SELECT * FROM users');
    return res.apiSuccess(result);
  } catch (error) {
    console.error('Database error:', error);
    return res.apiError('Database error', 500);
  }
});

module.exports = router;