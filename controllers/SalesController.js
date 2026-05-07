const db = require('../config/Db');

const SalesController = {
  getAllSales: async (req, res) => {
    try {
      const sales = await db.any(`
        SELECT s.*, c.name AS customer_name, u.username AS cashier_name
        FROM sales s
        LEFT JOIN customers c ON s.customer_id = c.id
        LEFT JOIN users u ON s.user_id = u.id
        ORDER BY s.sale_date DESC
      `);

      return res.apiSuccess(sales);
    } catch (error) {
      console.error('Error fetching sales:', error);
      return res.apiError('Internal Server Error', 500);
    }
  },

  getSaleById: async (req, res) => {
    const { id } = req.params;
    try {
      const sale = await db.oneOrNone(`
        SELECT s.*, c.name AS customer_name, u.username AS cashier_name
        FROM sales s
        LEFT JOIN customers c ON s.customer_id = c.id
        LEFT JOIN users u ON s.user_id = u.id
        WHERE s.id = $1
      `, [id]);

      if (!sale) {
        return res.apiError('Sale not found', 404);
      }

      const items = await db.any(`
        SELECT si.*, p.name AS product_name, p.description AS product_description
        FROM sale_items si
        LEFT JOIN products p ON si.product_id = p.id
        WHERE si.sale_id = $1
      `, [id]);

      return res.apiSuccess({ sale, items });
    } catch (error) {
      console.error('Error fetching sale by id:', error);
      return res.apiError('Internal Server Error', 500);
    }
  },

  createSale: async (req, res) => {
    const userId = req.user?.id || null;
    const {
      customer_id,
      payment_method,
      tax_amount = 0,
      discount_amount = 0,
      discount_from_rules = 0,
      items = []
    } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.apiError('items harus berupa array dan tidak boleh kosong', 400);
    }

    try {
      const saleResult = await db.tx(async t => {
        const subtotal = items.reduce((sum, item) => {
          const quantity = Number(item.quantity) || 0;
          const unitPrice = Number(item.unit_price) || 0;
          return sum + quantity * unitPrice;
        }, 0);

        const totalAmount = Number(
          (subtotal - Number(discount_amount) - Number(discount_from_rules) + Number(tax_amount)).toFixed(2)
        );

        const sale = await t.one(
          `INSERT INTO sales (customer_id, user_id, subtotal, total_amount, tax_amount, discount_amount, discount_from_rules, payment_method)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
           RETURNING *`,
          [customer_id, userId, subtotal, totalAmount, tax_amount, discount_amount, discount_from_rules, payment_method]
        );

        const saleItems = [];
        for (const item of items) {
          const quantity = Number(item.quantity) || 0;
          const unitPrice = Number(item.unit_price) || 0;
          const totalPrice = Number(item.total_price) || Number((quantity * unitPrice).toFixed(2));
          const appliedDiscountId = item.applied_discount_id || null;
          const appliedDiscountAmount = Number(item.applied_discount_amount || 0);
          const isFree = Boolean(item.is_free);

          const saleItem = await t.one(
            `INSERT INTO sale_items (sale_id, product_id, quantity, unit_price, total_price, applied_discount_id, applied_discount_amount, is_free)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
             RETURNING *`,
            [sale.id, item.product_id, quantity, unitPrice, totalPrice, appliedDiscountId, appliedDiscountAmount, isFree]
          );

          saleItems.push(saleItem);

          await t.none(
            `UPDATE products SET stock_quantity = GREATEST(stock_quantity - $1, 0) WHERE id = $2`,
            [quantity, item.product_id]
          );
        }

        return { sale, items: saleItems };
      });

    } catch (error) {
      console.error('Error creating sale:', error);
      return res.apiError('Internal Server Error', 500);
    }
  },
  getSaleReceipt: async (req, res) => {
    const { id } = req.params;
    try {
      const sale = await db.oneOrNone(`
        SELECT s.*, c.name AS customer_name, c.email AS customer_email, c.phone AS customer_phone, c.address AS customer_address,
               u.username AS cashier_username, u.email AS cashier_email
        FROM sales s
        LEFT JOIN customers c ON s.customer_id = c.id
        LEFT JOIN users u ON s.user_id = u.id
        WHERE s.id = $1
      `, [id]);

      if (!sale) {
        return res.apiError('Sale not found', 404);
      }

      const items = await db.any(`
        SELECT si.*, p.name AS product_name, p.description AS product_description,
               dr.type AS discount_type, dr.discount_value AS discount_rule_value
        FROM sale_items si
        LEFT JOIN products p ON si.product_id = p.id
        LEFT JOIN discount_rules dr ON si.applied_discount_id = dr.id
        WHERE si.sale_id = $1
        ORDER BY si.id
      `, [id]);

      const payments = await db.any(`
        SELECT * FROM payments WHERE sale_id = $1 ORDER BY payment_date DESC
      `, [id]);

      const receiptData = {
        receipt_number: `RCP-${sale.id.toString().padStart(6, '0')}`,
        sale_date: sale.sale_date,
        sale_time: new Date(sale.sale_date).toLocaleTimeString('id-ID'),
        sale_date_formatted: new Date(sale.sale_date).toLocaleDateString('id-ID'),
        sale: {
          id: sale.id,
          subtotal: Number(sale.subtotal),
          discount_amount: Number(sale.discount_amount),
          discount_from_rules: Number(sale.discount_from_rules),
          tax_amount: Number(sale.tax_amount),
          total_amount: Number(sale.total_amount),
          payment_method: sale.payment_method
        },
        customer: {
          name: sale.customer_name || 'Walk-in Customer',
          email: sale.customer_email,
          phone: sale.customer_phone,
          address: sale.customer_address
        },
        cashier: {
          username: sale.cashier_username,
          email: sale.cashier_email
        },
        items: items.map(item => ({
          product_name: item.product_name,
          product_description: item.product_description,
          quantity: Number(item.quantity),
          unit_price: Number(item.unit_price),
          total_price: Number(item.total_price),
          applied_discount_amount: Number(item.applied_discount_amount),
          is_free: item.is_free,
          discount_type: item.discount_type,
          discount_rule_value: item.discount_rule_value,
          line_total: Number(item.total_price) - Number(item.applied_discount_amount)
        })),
        payments: payments.map(payment => ({
          id: payment.id,
          amount: Number(payment.amount),
          payment_method: payment.payment_method,
          payment_date: payment.payment_date
        })),
        summary: {
          item_count: items.length,
          total_quantity: items.reduce((sum, item) => sum + Number(item.quantity), 0),
          subtotal: Number(sale.subtotal),
          total_discount: Number(sale.discount_amount) + Number(sale.discount_from_rules),
          tax: Number(sale.tax_amount),
          grand_total: Number(sale.total_amount)
        },
        store_info: {
          name: 'POS Express Minimarket',
          address: 'Jl. Contoh No. 123, Kota Contoh',
          phone: '(021) 123-4567',
          email: 'info@posexpress.com',
          website: 'www.posexpress.com'
        },
        footer_message: 'Terima kasih atas kunjungan Anda!\nBarang yang sudah dibeli tidak dapat ditukar/dikembalikan.'
      };

      return res.apiSuccess(receiptData);
    } catch (error) {
      console.error('Error fetching sale receipt:', error);
      return res.apiError('Internal Server Error', 500);
    }
  }
};

module.exports = SalesController;
