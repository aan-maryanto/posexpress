const db = require('../config/Db');

const CategoryController = {
    getAllCategories: async (req, res) => {
        try {
            const categories = await db.any('SELECT * FROM categories');
            return res.apiSuccess(categories);
        } catch (error) {
            console.error('Error fetching categories:', error);
            return res.apiError('Internal Server Error', 500);
        }
    },
    
    getCategoryById: async (req, res) => {
        const { id } = req.params;
        try {
            const category = await db.oneOrNone('SELECT * FROM categories WHERE id = $1', [id]);
            if (category) {
                return res.apiSuccess(category);
            } else {
                return res.apiError('Category not found', 404);
            }
        } catch (error) {
            console.error('Error fetching category:', error);
            return res.apiError('Internal Server Error', 500);
        }
    },

    createCategory: async (req, res) => {
        const { name, description } = req.body;
        try {
            const newCategory = await db.one('INSERT INTO categories (name, description) VALUES ($1, $2) RETURNING *', [name, description]);
            return res.status(201).apiSuccess(newCategory, 'Category created successfully', 201);
        } catch (error) {
            console.error('Error creating category:', error);
            return res.apiError('Internal Server Error', 500);
        }
    },

    updateCategory: async (req, res) => {
        const { id } = req.params;
        const { name, description } = req.body;
        try {
            const updatedCategory = await db.oneOrNone('UPDATE categories SET name = $1, description = $2 WHERE id = $3 RETURNING *', [name, description, id]);
            if (updatedCategory) {
                return res.apiSuccess(updatedCategory);
            } else {
                return res.apiError('Category not found', 404);
            }
        } catch (error) {
            console.error('Error updating category:', error);
            return res.apiError('Internal Server Error', 500);
        }
    },

    deleteCategory: async (req, res) => {
        const { id } = req.params;
        try {
            const result = await db.result('DELETE FROM categories WHERE id = $1', [id]);
            if (result.rowCount > 0) {
                return res.apiSuccess({ message: 'Category deleted successfully' });
            } else {
                return res.apiError('Category not found', 404);
            }
        } catch (error) {
            console.error('Error deleting category:', error);
            return res.apiError('Internal Server Error', 500);
        }
    }
};

module.exports = CategoryController;