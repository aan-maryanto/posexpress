const express = require('express');
const router = express.Router();
const CategoryController = require('../controllers/CategoryController');
const ProductController = require('../controllers/ProductController');
const SupplierController = require('../controllers/SupplierController');
const auth = require('../middleware/auth');

//categories
router.get('/categories', auth, CategoryController.getAllCategories);
router.post('/categories', auth, CategoryController.createCategory);
router.get('/categories/:id', auth, CategoryController.getCategoryById);
router.put('/categories/:id', auth, CategoryController.updateCategory);
router.delete('/categories/:id', auth, CategoryController.deleteCategory);

//products
router.get('/products', auth, ProductController.getAllProducts);
router.post('/products', auth, ProductController.createProduct);
router.get('/products/:id', auth, ProductController.getProductById);
router.put('/products/:id', auth, ProductController.updateProduct);
router.delete('/products/:id', auth, ProductController.deleteProduct);

//suppliers
router.all('/suppliers', auth, SupplierController.getAllSuppliers);
router.post('/suppliers', auth, SupplierController.createSupplier);
router.get('/suppliers/:id', auth, SupplierController.getSupplierById);
router.put('/suppliers/:id', auth, SupplierController.updateSupplier);
router.delete('/suppliers/:id', auth, SupplierController.deleteSupplier);


module.exports = router;