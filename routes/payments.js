const express = require('express');
const router = express.Router();
const PaymentController = require('../controllers/PaymentController');
const auth = require('../middleware/auth');

router.get('/', auth, PaymentController.getAllPayments);
router.get('/:id', auth, PaymentController.getPaymentById);
router.get('/sale/:saleId', auth, PaymentController.getPaymentsBySale);
router.post('/', auth, PaymentController.createPayment);

module.exports = router;
