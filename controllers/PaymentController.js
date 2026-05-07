const db = require('../config/Db');

const PaymentController = {
  getAllPayments: async (req, res) => {
    try {
      const payments = await db.any(`
        SELECT p.*, s.customer_id, s.user_id AS cashier_id, s.payment_method AS sale_payment_method
        FROM payments p
        LEFT JOIN sales s ON p.sale_id = s.id
        ORDER BY p.payment_date DESC
      `);

      return res.apiSuccess(payments);
    } catch (error) {
      console.error('Error fetching payments:', error);
      return res.apiError('Internal Server Error', 500);
    }
  },

  getPaymentById: async (req, res) => {
    const { id } = req.params;
    try {
      const payment = await db.oneOrNone('SELECT * FROM payments WHERE id = $1', [id]);
      if (!payment) {
        return res.apiError('Payment not found', 404);
      }
      return res.apiSuccess(payment);
    } catch (error) {
      console.error('Error fetching payment:', error);
      return res.apiError('Internal Server Error', 500);
    }
  },

  getPaymentsBySale: async (req, res) => {
    const { saleId } = req.params;
    try {
      const payments = await db.any('SELECT * FROM payments WHERE sale_id = $1 ORDER BY payment_date DESC', [saleId]);
      return res.apiSuccess(payments);
    } catch (error) {
      console.error('Error fetching payments by sale:', error);
      return res.apiError('Internal Server Error', 500);
    }
  },

  createPayment: async (req, res) => {
    const { sale_id, amount, payment_method, payment_date } = req.body;
    if (!sale_id || !amount || !payment_method) {
      return res.apiError('sale_id, amount, and payment_method are required', 400);
    }

    try {
      const sale = await db.oneOrNone('SELECT * FROM sales WHERE id = $1', [sale_id]);
      if (!sale) {
        return res.apiError('Sale not found', 404);
      }

      const payment = await db.one(
        `INSERT INTO payments (sale_id, amount, payment_method, payment_date)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [sale_id, amount, payment_method, payment_date || new Date()]
      );

      return res.status(201).apiSuccess(payment, 'Payment created successfully', 201);
    } catch (error) {
      console.error('Error creating payment:', error);
      return res.apiError('Internal Server Error', 500);
    }
  }
};

module.exports = PaymentController;
