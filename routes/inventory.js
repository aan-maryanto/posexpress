const express = require('express');
const router = express.Router();
const InventoryController = require('../controllers/InventoryController');
const auth = require('../middleware/auth');

// Inventory routes
router.get('/', auth, InventoryController.getAllInventory);
router.post('/', auth, InventoryController.createInventory);
router.get('/:id', auth, InventoryController.getInventoryById);
router.put('/:id', auth, InventoryController.updateInventory);
router.delete('/:id', auth, InventoryController.deleteInventory);

module.exports = router;