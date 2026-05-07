var express = require('express');
var router = express.Router();
var DiscountController = require('../controllers/DiscountController');

router.get('/', DiscountController.getAllDiscounts);
router.get('/active', DiscountController.getActiveDiscounts);
router.get('/product/:productId', DiscountController.getRulesByProduct);
router.post('/', DiscountController.createDiscount);
router.post('/rule', DiscountController.createDiscountRule);
router.post('/calculate', DiscountController.calculateCartDiscounts);

module.exports = router;
