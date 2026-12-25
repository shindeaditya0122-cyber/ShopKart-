const express = require("express");
const { pool } = require("../config/db");
const { optionalAuth } = require("../middleware/auth");

const router = express.Router();
router.use(optionalAuth);

function generateCode(prefix) {
  const part = Math.floor(100 + Math.random() * 900);
  const tail = String(Date.now()).slice(-6);
  return `${prefix}-${part}-${tail}`;
}

async function attachOrderDetails(orders) {
  if (!orders.length) return [];

  const orderIds = orders.map((o) => o.id);

  const [items] = await pool.query(
    `SELECT id, order_id, product_id, product_name, product_image, price, quantity
     FROM order_items
     WHERE order_id IN (?)
     ORDER BY id ASC`,
    [orderIds]
  );

  const [returns] = await pool.query(
    `SELECT id, return_number, order_id, order_item_id, reason, comments, refund_amount, refund_method, status, pickup_date, created_at
     FROM order_returns
     WHERE order_id IN (?)
     ORDER BY created_at DESC`,
    [orderIds]
  );

  const itemsByOrder = new Map();
  for (const item of items) {
    const key = item.order_id;
    if (!itemsByOrder.has(key)) itemsByOrder.set(key, []);
    itemsByOrder.get(key).push({
      ...item,
      id: Number(item.id),
      order_id: Number(item.order_id),
      product_id: item.product_id ? Number(item.product_id) : null,
      price: Number(item.price),
      quantity: Number(item.quantity),
    });
  }

  const returnsByOrder = new Map();
  for (const ret of returns) {
    const key = ret.order_id;
    if (!returnsByOrder.has(key)) returnsByOrder.set(key, []);
    returnsByOrder.get(key).push({
      ...ret,
      id: Number(ret.id),
      order_id: Number(ret.order_id),
      order_item_id: ret.order_item_id ? Number(ret.order_item_id) : null,
      refund_amount: Number(ret.refund_amount),
    });
  }

  return orders.map((order) => ({
    ...order,
    id: Number(order.id),
    user_id: Number(order.user_id),
    total_amount: Number(order.total_amount),
    items: itemsByOrder.get(order.id) || [],
    returns: returnsByOrder.get(order.id) || [],
  }));
}

// GET /api/orders/returns/all (must come before /:id)
router.get("/returns/all", async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT
         r.id,
         r.return_number,
         r.order_id,
         r.order_item_id,
         r.reason,
         r.comments,
         r.refund_amount,
         r.refund_method,
         r.status,
         r.pickup_date,
         r.created_at,
         o.order_number,
         oi.product_name,
         oi.product_image
       FROM order_returns r
       INNER JOIN orders o ON o.id = r.order_id
       LEFT JOIN order_items oi ON oi.id = r.order_item_id
       WHERE r.user_id = ?
       ORDER BY r.created_at DESC`,
      [req.user.id]
    );

    const formatted = rows.map((row) => ({
      ...row,
      id: Number(row.id),
      order_id: Number(row.order_id),
      order_item_id: row.order_item_id ? Number(row.order_item_id) : null,
      refund_amount: Number(row.refund_amount),
    }));

    return res.json({ returns: formatted });
  } catch (err) {
    console.error("Get returns error:", err.message);
    return res.status(500).json({ message: "Failed to fetch returns." });
  }
});

// POST /api/orders/returns (must come before /:id)
router.post("/returns", async (req, res) => {
  try {
    const userId = req.user.id;
    const orderId = Number(req.body.order_id);
    const orderItemId = req.body.order_item_id ? Number(req.body.order_item_id) : null;
    const reason = String(req.body.reason || "").trim();
    const comments = String(req.body.comments || "").trim();

    if (!Number.isInteger(orderId) || orderId <= 0 || !reason) {
      return res.status(400).json({ message: "order_id and reason are required." });
    }

    const [orders] = await pool.query(
      "SELECT id, total_amount, payment_method FROM orders WHERE id = ? AND user_id = ?",
      [orderId, userId]
    );
    if (orders.length === 0) {
      return res.status(404).json({ message: "Order not found." });
    }

    let refundAmount = Number(orders[0].total_amount);
    if (orderItemId) {
      const [items] = await pool.query(
        "SELECT id, price, quantity FROM order_items WHERE id = ? AND order_id = ?",
        [orderItemId, orderId]
      );
      if (items.length === 0) {
        return res.status(404).json({ message: "Order item not found." });
      }
      refundAmount = Number(items[0].price) * Number(items[0].quantity);

      const [existingReturn] = await pool.query(
        "SELECT id FROM order_returns WHERE order_id = ? AND order_item_id = ?",
        [orderId, orderItemId]
      );
      if (existingReturn.length > 0) {
        return res.status(409).json({ message: "A return request already exists for this item." });
      }
    }

    const returnNumber = generateCode("RET");
    const pickupDate = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);
    const refundMethod = orders[0].payment_method || "Original Payment Method";

    const [result] = await pool.query(
      `INSERT INTO order_returns
        (return_number, order_id, order_item_id, user_id, reason, comments, refund_amount, refund_method, status, pickup_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'PICKUP_SCHEDULED', ?)`,
      [returnNumber, orderId, orderItemId, userId, reason, comments, refundAmount, refundMethod, pickupDate]
    );

    const [created] = await pool.query("SELECT * FROM order_returns WHERE id = ?", [result.insertId]);

    return res.status(201).json({
      message: "Return request submitted successfully.",
      returnRequest: {
        ...created[0],
        refund_amount: Number(created[0].refund_amount),
      },
    });
  } catch (err) {
    console.error("Submit return error:", err.message);
    return res.status(500).json({ message: "Failed to submit return request." });
  }
});

// GET /api/orders
router.get("/", async (req, res) => {
  try {
    const [orders] = await pool.query(
      `SELECT id, user_id, order_number, total_amount, shipping_address, payment_method, status, delivery_date, created_at
       FROM orders
       WHERE user_id = ?
       ORDER BY created_at DESC, id DESC`,
      [req.user.id]
    );

    const detailed = await attachOrderDetails(orders);
    return res.json({ orders: detailed });
  } catch (err) {
    console.error("Get orders error:", err.message);
    return res.status(500).json({ message: "Failed to fetch orders." });
  }
});

// GET /api/orders/:id
router.get("/:id", async (req, res) => {
  try {
    const orderId = Number(req.params.id);
    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({ message: "Invalid order ID." });
    }

    const [orders] = await pool.query(
      `SELECT id, user_id, order_number, total_amount, shipping_address, payment_method, status, delivery_date, created_at
       FROM orders
       WHERE id = ? AND user_id = ?`,
      [orderId, req.user.id]
    );

    if (orders.length === 0) {
      return res.status(404).json({ message: "Order not found." });
    }

    const [detailed] = await attachOrderDetails(orders);
    return res.json({ order: detailed });
  } catch (err) {
    console.error("Get order by id error:", err.message);
    return res.status(500).json({ message: "Failed to fetch order details." });
  }
});

// POST /api/orders
router.post("/", async (req, res) => {
  const connection = await pool.getConnection();
  try {
    const userId = req.user.id;
    const shippingAddress = String(req.body.shipping_address || "").trim();
    const paymentMethod = String(req.body.payment_method || "Cash on Delivery").trim();
    const requestedItems = Array.isArray(req.body.items) ? req.body.items : null;

    if (!shippingAddress) {
      return res.status(400).json({ message: "Shipping address is required." });
    }

    await connection.beginTransaction();

    let orderItems = [];
    let shouldClearCart = false;

    if (requestedItems && requestedItems.length > 0) {
      for (const item of requestedItems) {
        const productId = Number(item.product_id || item.productId || item.id) || null;
        const quantity = Math.max(1, Number(item.quantity) || 1);

        if (productId) {
          const [prodRows] = await connection.query(
            "SELECT id, name, image_url, price FROM products WHERE id = ?",
            [productId]
          );
          if (prodRows.length > 0) {
            const p = prodRows[0];
            orderItems.push({
              product_id: p.id,
              product_name: p.name,
              product_image: p.image_url,
              price: Number(p.price),
              quantity,
            });
            continue;
          }
        }

        orderItems.push({
          product_id: null,
          product_name: String(item.product_name || item.name || "Product"),
          product_image: String(item.product_image || item.image_url || ""),
          price: Number(item.price) || 0,
          quantity,
        });
      }
    } else {
      const [cartRows] = await connection.query(
        `SELECT c.product_id, c.quantity, p.name, p.image_url, p.price
         FROM cart_items c
         INNER JOIN products p ON p.id = c.product_id
         WHERE c.user_id = ?`,
        [userId]
      );

      if (cartRows.length === 0) {
        await connection.rollback();
        return res.status(400).json({ message: "Your cart is empty." });
      }

      orderItems = cartRows.map((row) => ({
        product_id: row.product_id,
        product_name: row.name,
        product_image: row.image_url,
        price: Number(row.price),
        quantity: Number(row.quantity),
      }));
      shouldClearCart = true;
    }

    const totalAmount = orderItems.reduce(
      (sum, item) => sum + Number(item.price) * Number(item.quantity),
      0
    );

    const orderNumber = generateCode("SK");
    const deliveryDate = new Date(Date.now() + 4 * 24 * 60 * 60 * 1000);

    const [orderResult] = await connection.query(
      `INSERT INTO orders
        (user_id, order_number, total_amount, shipping_address, payment_method, status, delivery_date)
       VALUES (?, ?, ?, ?, ?, 'CONFIRMED', ?)`,
      [userId, orderNumber, totalAmount, shippingAddress, paymentMethod, deliveryDate]
    );

    const orderId = orderResult.insertId;
    const itemValues = orderItems.map((i) => [
      orderId,
      i.product_id,
      i.product_name,
      i.product_image,
      i.price,
      i.quantity,
    ]);

    await connection.query(
      `INSERT INTO order_items (order_id, product_id, product_name, product_image, price, quantity)
       VALUES ?`,
      [itemValues]
    );

    if (shouldClearCart) {
      await connection.query("DELETE FROM cart_items WHERE user_id = ?", [userId]);
    }

    await connection.commit();

    const [orderRows] = await pool.query("SELECT * FROM orders WHERE id = ?", [orderId]);
    const [detailedOrder] = await attachOrderDetails(orderRows);

    return res.status(201).json({
      message: "Order placed successfully.",
      order: detailedOrder,
    });
  } catch (err) {
    await connection.rollback();
    console.error("Place order error:", err.message);
    return res.status(500).json({ message: "Failed to place order." });
  } finally {
    connection.release();
  }
});

// POST /api/orders/:id/cancel
router.post("/:id/cancel", async (req, res) => {
  try {
    const orderId = Number(req.params.id);
    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({ message: "Invalid order ID." });
    }

    const [orders] = await pool.query(
      "SELECT id, status FROM orders WHERE id = ? AND user_id = ?",
      [orderId, req.user.id]
    );

    if (orders.length === 0) {
      return res.status(404).json({ message: "Order not found." });
    }

    const currentStatus = orders[0].status;
    if (currentStatus !== "PENDING" && currentStatus !== "CONFIRMED") {
      return res.status(400).json({ message: `Cannot cancel order with status ${currentStatus}.` });
    }

    await pool.query("UPDATE orders SET status = 'CANCELLED' WHERE id = ?", [orderId]);
    return res.json({ message: "Order cancelled successfully.", id: orderId, status: "CANCELLED" });
  } catch (err) {
    console.error("Cancel order error:", err.message);
    return res.status(500).json({ message: "Failed to cancel order." });
  }
});

module.exports = router;
