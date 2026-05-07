const db = require('../config/Db');

const InventoryController = {
    getAllInventory: async (req, res) => {
        try {
            const inventory = await db.any('SELECT * FROM inventory');
            return res.apiSuccess(inventory);
        } catch (error) {
            console.error('Error fetching inventory:', error);
            return res.apiError('Internal Server Error', 500);
        }
    },
    getInventoryById: async (req, res) => {
        const { id } = req.params;
        try {
            const item = await db.oneOrNone('SELECT * FROM inventory WHERE id = $1', [id]);
            if (item) {
                return res.apiSuccess(item);
            } else {
                return res.apiError('Inventory item not found', 404);
            }
        } catch (error) {
            console.error('Error fetching inventory item:', error);
            return res.apiError('Internal Server Error', 500);
        }
    },
    createInventory: async (req, res) => {
        const { product_id, quantity, location } = req.body;
        try {
            const newItem = await db.one('INSERT INTO inventory (product_id, quantity, location) VALUES ($1, $2, $3) RETURNING *', [product_id, quantity, location]);
            return res.status(201).apiSuccess(newItem, 'Inventory item created successfully', 201);
        } catch (error) {
            console.error('Error creating inventory item:', error);
            return res.apiError('Internal Server Error', 500);
        }
    },
    updateInventory: async (req, res) => {
        const { id } = req.params;
        const { product_id, quantity, location } = req.body;
        try {
            const updatedItem = await db.oneOrNone('UPDATE inventory SET product_id = $1, quantity = $2, location = $3 WHERE id = $4 RETURNING *', [product_id, quantity, location, id]);
            if (updatedItem) {
                return res.apiSuccess(updatedItem);
            } else {
                return res.apiError('Inventory item not found', 404);
            }
        } catch (error) {
            console.error('Error updating inventory item:', error);
            return res.apiError('Internal Server Error', 500);
        }
    },
    deleteInventory: async (req, res) => {
        const { id } = req.params;
        try {
            const result = await db.result('DELETE FROM inventory WHERE id = $1', [id]);
            if (result.rowCount > 0) {
                return res.apiSuccess({ message: 'Inventory item deleted successfully' });
            } else {
                return res.apiError('Inventory item not found', 404);
            }
        } catch (error) {
            console.error('Error deleting inventory item:', error);
            return res.apiError('Internal Server Error', 500);
        }
    },
};

module.exports = InventoryController;