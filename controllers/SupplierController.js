const db = require('../config/Db');

const SupplierController = {
    getAllSuppliers: async (req, res) => {
        try {
            const suppliers = await db.any('SELECT * FROM suppliers');
            return res.apiSuccess(suppliers);
        } catch (error) {
            console.error('Error fetching suppliers:', error);
            return res.apiError('Internal Server Error', 500);
        }
    },
    getSupplierById: async (req, res) => {
        const { id } = req.params;
        try {
            const supplier = await db.oneOrNone('SELECT * FROM suppliers WHERE id = $1', [id]);
            if (supplier) {
                return res.apiSuccess(supplier);
            } else {
                return res.apiError('Supplier not found', 404);
            }
        } catch (error) {
            console.error('Error fetching supplier:', error);
            return res.apiError('Internal Server Error', 500);
        }
    },
    createSupplier: async (req, res) => {
        const { name, contact_info } = req.body;
        try {
            const newSupplier = await db.one('INSERT INTO suppliers (name, contact_info) VALUES ($1, $2) RETURNING *', [name, contact_info]);
            return res.status(201).apiSuccess(newSupplier, 'Supplier created successfully', 201);
        } catch (error) {
            console.error('Error creating supplier:', error);
            return res.apiError('Internal Server Error', 500);
        }
    },
    updateSupplier: async (req, res) => {
        const { id } = req.params;
        const { name, contact_info } = req.body;
        try {
            const updatedSupplier = await db.oneOrNone('UPDATE suppliers SET name = $1, contact_info = $2 WHERE id = $3 RETURNING *', [name, contact_info, id]);
            if (updatedSupplier) {
                return res.apiSuccess(updatedSupplier);
            } else {
                return res.apiError('Supplier not found', 404);
            }
        } catch (error) {
            console.error('Error updating supplier:', error);
            return res.apiError('Internal Server Error', 500);
        }
    },
    deleteSupplier: async (req, res) => {
        const { id } = req.params;
        try {
            const result = await db.result('DELETE FROM suppliers WHERE id = $1', [id]);
            if (result.rowCount > 0) {
                return res.apiSuccess({ message: 'Supplier deleted successfully' });
            } else {
                return res.apiError('Supplier not found', 404);
            }
        } catch (error) {
            console.error('Error deleting supplier:', error);
            return res.apiError('Internal Server Error', 500);
        }
    }
};

module.exports = SupplierController;