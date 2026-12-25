const express = require("express");
const { pool } = require("../config/db");
const { optionalAuth } = require("../middleware/auth");

const router = express.Router();
router.use(optionalAuth);

function mapCartRow(row) {
  return {
    cart_item_id: Number(row.cart_item_id),
    product_id: Number(row.product_id),
    quantity: Number(row.quantity),
    name: row.name,
    description: row.description,
    category: row.category,
    image_url: row.image_url,
    price: Number(row.price),
    original_price: Number(row.original_price),
    rating: Number(row.rating),
    stock: Number(row.stock),
  };
}

// GET /api/cart
router.get("/", async (req, res) => {
  try {
    const userId = req.user.id;
    const [rows] = await pool.query(
      `SELECT
         c.id AS cart_item_id,
         c.product_id,
         c.quantity,
         p.name,
         p.description,
         p.category,
         p.image_url,
         p.price,
         p.original_price,
         p.rating,
         p.stock
       FROM cart_items c
       INNER JOIN products p ON p.id = c.product_id
       WHERE c.user_id = ?
       ORDER BY c.created_at DESC, c.id DESC`,
      [userId]
    );

    return res.json(rows.map(mapCartRow));
  } catch (err) {
    console.error("Get cart error:", err.message);
    return res.status(500).json({ message: "Failed to load cart." });
  }
});

// POST /api/cart
router.post("/", async (req, res) => {
  try {
    const userId = req.user.id;
    const productId = Number(req.body.productId || req.body.product_id);
    const quantityToAdd = Math.max(1, Number(req.body.quantity) || 1);

    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({ message: "Valid productId is required." });
    }

    const [products] = await pool.query("SELECT id, name FROM products WHERE id = ?", [productId]);
    if (products.length === 0) {
      return res.status(404).json({ message: "Product not found." });
    }

    const [existing] = await pool.query(
      "SELECT id, quantity FROM cart_items WHERE user_id = ? AND product_id = ?",
      [userId, productId]
    );

    let cartItemId;
    if (existing.length > 0) {
      cartItemId = existing[0].id;
      const newQuantity = Number(existing[0].quantity) + quantityToAdd;
      await pool.query("UPDATE cart_items SET quantity = ? WHERE id = ?", [newQuantity, cartItemId]);
    } else {
      const [result] = await pool.query(
        "INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)",
        [userId, productId, quantityToAdd]
      );
      cartItemId = result.insertId;
    }

    const [rows] = await pool.query(
      `SELECT
         c.id AS cart_item_id,
         c.product_id,
         c.quantity,
         p.name,
         p.description,
         p.category,
         p.image_url,
         p.price,
         p.original_price,
         p.rating,
         p.stock
       FROM cart_items c
       INNER JOIN products p ON p.id = c.product_id
       WHERE c.id = ?`,
      [cartItemId]
    );

    return res.status(201).json({
      message: "Product added to cart.",
      item: mapCartRow(rows[0]),
    });
  } catch (err) {
    console.error("Add cart item error:", err.message);
    return res.status(500).json({ message: "Failed to add product to cart." });
  }
});

// PUT /api/cart/:id
router.put("/:id", async (req, res) => {
  try {
    const userId = req.user.id;
    const cartItemId = Number(req.params.id);
    const quantity = Number(req.body.quantity);

    if (!Number.isInteger(cartItemId) || cartItemId <= 0) {
      return res.status(400).json({ message: "Invalid cart item ID." });
    }
    if (!Number.isFinite(quantity)) {
      return res.status(400).json({ message: "Valid quantity is required." });
    }

    if (quantity < 1) {
      await pool.query("DELETE FROM cart_items WHERE id = ? AND user_id = ?", [cartItemId, userId]);
      return res.json({ message: "Cart item removed." });
    }

    const [result] = await pool.query(
      "UPDATE cart_items SET quantity = ? WHERE id = ? AND user_id = ?",
      [Math.floor(quantity), cartItemId, userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Cart item not found." });
    }

    return res.json({ message: "Quantity updated.", cart_item_id: cartItemId, quantity: Math.floor(quantity) });
  } catch (err) {
    console.error("Update cart item error:", err.message);
    return res.status(500).json({ message: "Failed to update quantity." });
  }
});

// DELETE /api/cart/:id
router.delete("/:id", async (req, res) => {
  try {
    const userId = req.user.id;
    const cartItemId = Number(req.params.id);

    if (!Number.isInteger(cartItemId) || cartItemId <= 0) {
      return res.status(400).json({ message: "Invalid cart item ID." });
    }

    const [result] = await pool.query(
      "DELETE FROM cart_items WHERE id = ? AND user_id = ?",
      [cartItemId, userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Cart item not found." });
    }

    return res.json({ message: "Product removed from cart." });
  } catch (err) {
    console.error("Delete cart item error:", err.message);
    return res.status(500).json({ message: "Failed to remove product." });
  }
});

// DELETE /api/cart
router.delete("/", async (req, res) => {
  try {
    await pool.query("DELETE FROM cart_items WHERE user_id = ?", [req.user.id]);
    return res.json({ message: "Cart cleared." });
  } catch (err) {
    console.error("Clear cart error:", err.message);
    return res.status(500).json({ message: "Failed to clear cart." });
  }
});

module.exports = router;
