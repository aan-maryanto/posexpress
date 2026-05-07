const express = require('express');
const router = express.Router();
const SalesController = require('../controllers/SalesController');
const auth = require('../middleware/auth');

router.get('/', auth, SalesController.getAllSales);
router.get('/:id', auth, SalesController.getSaleById);
router.get('/:id/receipt', auth, SalesController.getSaleReceipt);
router.post('/', auth, SalesController.createSale);
router.get('/receipt/:saleId', auth, SalesController.getSaleReceipt);

module.exports = router;
