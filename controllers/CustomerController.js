const db = require('../config/Db');

const CustomerController = {
    getAllCustomers: async (req, res) => {
        try {
            const customers = await db.any('SELECT * FROM customers');
            return res.apiSuccess(customers);
        } catch (error) {
            console.error('Error fetching customers:', error);
            return res.apiError('Internal Server Error', 500);
        }
    },
    getCustomerById: async (req, res) => {
        const { id } = req.params;
        try {
            const customer = await db.oneOrNone('SELECT * FROM customers WHERE id = $1', [id]);
            if (customer) {
                return res.apiSuccess(customer);
            } else {
                return res.apiError('Customer not found', 404);
            }
        } catch (error) {
            console.error('Error fetching customer:', error);
            return res.apiError('Internal Server Error', 500);
        }
    },
    createCustomer: async (req, res) => {
        const { name, email, phone } = req.body;
        try {
            const newCustomer = await db.one('INSERT INTO customers (name, email, phone) VALUES ($1, $2, $3) RETURNING *', [name, email, phone]);
            return res.status(201).apiSuccess(newCustomer, 'Customer created successfully', 201);
        } catch (error) {
            console.error('Error creating customer:', error);
            return res.apiError('Internal Server Error', 500);
        }
    },
    updateCustomer: async (req, res) => {
        const { id } = req.params;
        const { name, email, phone } = req.body;
        try {
            const updatedCustomer = await db.oneOrNone('UPDATE customers SET name = $1, email = $2, phone = $3 WHERE id = $4 RETURNING *', [name, email, phone, id]);
            if (updatedCustomer) {
                return res.apiSuccess(updatedCustomer);
            } else {
                return res.apiError('Customer not found', 404);
            }
        } catch (error) {
            console.error('Error updating customer:', error);
            return res.apiError('Internal Server Error', 500);
        }
    },
    deleteCustomer: async (req, res) => {
        const { id } = req.params;
        try {
            const result = await db.result('DELETE FROM customers WHERE id = $1', [id]);
            if (result.rowCount > 0) {
                return res.apiSuccess({ message: 'Customer deleted successfully' });
            } else {
                return res.apiError('Customer not found', 404);
            }
        } catch (error) {
            console.error('Error deleting customer:', error);
            return res.apiError('Internal Server Error', 500);
        }
    },
};

module.exports = CustomerController;