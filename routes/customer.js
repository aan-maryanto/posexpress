const express = require('express');
const router = express.Router();
const CustomerController = require('../controllers/CustomerController');
const auth = require('../middleware/auth');

//customers
router.get('/customers', auth, CustomerController.getAllCustomers);
router.post('/customers', auth, CustomerController.createCustomer);
router.get('/customers/:id', auth, CustomerController.getCustomerById);
router.put('/customers/:id', auth, CustomerController.updateCustomer);
router.delete('/customers/:id', auth, CustomerController.deleteCustomer);

module.exports = router;