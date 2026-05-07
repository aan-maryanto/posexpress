const db = require('../config/Db');

const ProductController = {
    getAllProducts: async (req, res) => {
        try {
            const products = await db.any('SELECT * FROM products');
            return res.apiSuccess(products);
        } catch (error) {
            console.error('Error fetching products:', error);
            return res.apiError('Internal Server Error', 500);
        }
    },
    getProductById: async (req, res) => {
        const { id } = req.params;
        try {
            const product = await db.oneOrNone('SELECT * FROM products WHERE id = $1', [id]);
            if (product) {
                return res.apiSuccess(product);
            } else {
                return res.apiError('Product not found', 404);
            }
        } catch (error) {
            console.error('Error fetching product:', error);
            return res.apiError('Internal Server Error', 500);
        }
    },
    createProduct: async (req, res) => { 
        const { name, description, price, category_id } = req.body;
        try {
            const newProduct = await db.one('INSERT INTO products (name, description, price, category_id) VALUES ($1, $2, $3, $4) RETURNING *', [name, description, price, category_id]);
            return res.status(201).apiSuccess(newProduct, 'Product created successfully', 201);
        } catch (error) {
            console.error('Error creating product:', error);
            return res.apiError('Internal Server Error', 500);
        }
    },
    updateProduct: async (req, res) => {
        const { id } = req.params;
        const { name, description, price, category_id } = req.body;
        try {
            const updatedProduct = await db.oneOrNone('UPDATE products SET name = $1, description = $2, price = $3, category_id = $4 WHERE id = $5 RETURNING *', [name, description, price, category_id, id]);
            if (updatedProduct) {
                return res.apiSuccess(updatedProduct);
            } else {
                return res.apiError('Product not found', 404);
            }
        } catch (error) {
            console.error('Error updating product:', error);
            return res.apiError('Internal Server Error', 500);
        }
    },
    deleteProduct: async (req, res) => {
        const { id } = req.params;
        try {
            const result = await db.result('DELETE FROM products WHERE id = $1', [id]);
            if (result.rowCount > 0) {
                return res.apiSuccess({ message: 'Product deleted successfully' });
            } else {
                return res.apiError('Product not found', 404);
            }
        } catch (error) {
            console.error('Error deleting product:', error);
            return res.apiError('Internal Server Error', 500);
        }
    }
};

module.exports = ProductController;
