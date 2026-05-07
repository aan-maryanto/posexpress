const db = require('../config/Db');

const DiscountController = {
  getAllDiscounts: async (req, res) => {
    try {
      const discounts = await db.any(`
        SELECT d.*, jsonb_agg(jsonb_build_object(
          'id', dr.id,
          'product_id', dr.product_id,
          'type', dr.type,
          'min_quantity', dr.min_quantity,
          'discount_value', dr.discount_value
        ) ORDER BY dr.id) AS rules
        FROM discounts d
        LEFT JOIN discount_rules dr ON dr.discount_id = d.id
        GROUP BY d.id
        ORDER BY d.id
      `);

      return res.apiSuccess(discounts);
    } catch (error) {
      console.error('Error fetching discounts:', error);
      return res.apiError('Internal Server Error', 500);
    }
  },

  getActiveDiscounts: async (req, res) => {
    try {
      const discounts = await db.any(`
        SELECT d.*, jsonb_agg(jsonb_build_object(
          'id', dr.id,
          'product_id', dr.product_id,
          'type', dr.type,
          'min_quantity', dr.min_quantity,
          'discount_value', dr.discount_value
        ) ORDER BY dr.id) AS rules
        FROM discounts d
        LEFT JOIN discount_rules dr ON dr.discount_id = d.id
        WHERE d.is_active = TRUE
          AND CURRENT_TIMESTAMP BETWEEN d.start_date AND d.end_date
        GROUP BY d.id
        ORDER BY d.id
      `);

      return res.apiSuccess(discounts);
    } catch (error) {
      console.error('Error fetching active discounts:', error);
      return res.apiError('Internal Server Error', 500);
    }
  },

  getRulesByProduct: async (req, res) => {
    const { productId } = req.params;
    try {
      const rules = await db.any(
        `SELECT dr.*, d.name AS discount_name, d.start_date, d.end_date, d.is_active
         FROM discount_rules dr
         JOIN discounts d ON dr.discount_id = d.id
         WHERE dr.product_id = $1`,
        [productId]
      );

      return res.apiSuccess(rules);
    } catch (error) {
      console.error('Error fetching discount rules:', error);
      return res.apiError('Internal Server Error', 500);
    }
  },

  createDiscount: async (req, res) => {
    const { name, description, start_date, end_date, is_active = true } = req.body;
    try {
      const newDiscount = await db.one(
        `INSERT INTO discounts (name, description, start_date, end_date, is_active)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,
        [name, description, start_date, end_date, is_active]
      );

      return res.status(201).apiSuccess(newDiscount, 'Discount created successfully', 201);
    } catch (error) {
      console.error('Error creating discount:', error);
      return res.apiError('Internal Server Error', 500);
    }
  },

  createDiscountRule: async (req, res) => {
    const { discount_id, product_id, type, min_quantity, discount_value } = req.body;
    try {
      const newRule = await db.one(
        `INSERT INTO discount_rules (discount_id, product_id, type, min_quantity, discount_value)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,
        [discount_id, product_id, type, min_quantity || 1, discount_value]
      );

      return res.status(201).apiSuccess(newRule, 'Discount rule created successfully', 201);
    } catch (error) {
      console.error('Error creating discount rule:', error);
      return res.apiError('Internal Server Error', 500);
    }
  },

  calculateCartDiscounts: async (req, res) => {
    const cartItems = Array.isArray(req.body.cartItems) ? req.body.cartItems : [];
    if (!cartItems.length) {
      return res.apiError('cartItems harus berupa array dan tidak boleh kosong', 400);
    }

    try {
      const productIds = [...new Set(cartItems.map(item => item.product_id))];
      const rules = await db.any(
        `SELECT dr.*, d.name AS discount_name, d.start_date, d.end_date, d.is_active
         FROM discount_rules dr
         JOIN discounts d ON dr.discount_id = d.id
         WHERE dr.product_id IN ($1:csv)
           AND d.is_active = TRUE
           AND CURRENT_TIMESTAMP BETWEEN d.start_date AND d.end_date`,
        [productIds]
      );

      const rulesByProduct = rules.reduce((acc, rule) => {
        if (!acc[rule.product_id]) acc[rule.product_id] = [];
        acc[rule.product_id].push(rule);
        return acc;
      }, {});

      let subtotal = 0;
      let totalDiscount = 0;
      const items = cartItems.map(item => {
        const quantity = Number(item.quantity) || 0;
        const unitPrice = Number(item.unit_price) || 0;
        const lineSubtotal = unitPrice * quantity;
        subtotal += lineSubtotal;

        const availableRules = rulesByProduct[item.product_id] || [];
        let bestDiscount = 0;
        let appliedRule = null;
        let freeUnits = 0;
        let isFree = false;

        for (const rule of availableRules) {
          if (quantity < rule.min_quantity) {
            continue;
          }

          let discountAmount = 0;
          let currentFreeUnits = 0;
          let currentIsFree = false;

          if (rule.type === 'buy_x_get_y') {
            const groupSize = rule.min_quantity + rule.discount_value;
            const groups = Math.floor(quantity / groupSize);
            currentFreeUnits = groups * Number(rule.discount_value);
            discountAmount = currentFreeUnits * unitPrice;
            currentIsFree = currentFreeUnits > 0;
          } else if (rule.type === 'percentage_off') {
            discountAmount = lineSubtotal * (Number(rule.discount_value) / 100);
          } else if (rule.type === 'fixed_amount') {
            const times = Math.floor(quantity / Number(rule.min_quantity));
            discountAmount = Number(rule.discount_value) * times;
          }

          if (discountAmount > bestDiscount) {
            bestDiscount = discountAmount;
            appliedRule = rule;
            freeUnits = currentFreeUnits;
            isFree = currentIsFree;
          }
        }

        totalDiscount += bestDiscount;

        return {
          product_id: item.product_id,
          quantity,
          unit_price: unitPrice,
          subtotal: lineSubtotal,
          applied_discount_id: appliedRule ? appliedRule.id : null,
          discount_type: appliedRule ? appliedRule.type : null,
          discount_value: appliedRule ? Number(appliedRule.discount_value) : 0,
          discount_amount: Number(bestDiscount.toFixed(2)),
          is_free: isFree,
          free_units: freeUnits,
          total_after_discount: Number((lineSubtotal - bestDiscount).toFixed(2))
        };
      });

      const totalAfterDiscount = Number((subtotal - totalDiscount).toFixed(2));

      return res.apiSuccess({
        subtotal: Number(subtotal.toFixed(2)),
        total_discount: Number(totalDiscount.toFixed(2)),
        total_after_discount: totalAfterDiscount,
        items
      });
    } catch (error) {
      console.error('Error calculating discounts:', error);
      return res.apiError('Internal Server Error', 500);
    }
  }
};

module.exports = DiscountController;
