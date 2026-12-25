const express = require("express");
const { pool } = require("../config/db");

const router = express.Router();

// Normalize numeric fields returned by MySQL DECIMAL columns
function normalizeProduct(row) {
  return {
    ...row,
    id: Number(row.id),
    price: Number(row.price),
    original_price: Number(row.original_price),
    rating: Number(row.rating),
    review_count: Number(row.review_count),
    stock: Number(row.stock),
  };
}

// GET /api/products/categories (must come before /:id)
router.get("/categories", async (_req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT category, COUNT(*) AS count
       FROM products
       GROUP BY category
       ORDER BY category ASC`
    );
    return res.json(rows.map((r) => ({ category: r.category, count: Number(r.count) })));
  } catch (err) {
    console.error("Categories error:", err.message);
    return res.status(500).json({ message: "Failed to load categories." });
  }
});

// GET /api/products?category=...&search=...
router.get("/", async (req, res) => {
  try {
    const category = String(req.query.category || "").trim();
    const search = String(req.query.search || "").trim();

    const conditions = [];
    const params = [];

    if (category && category.toLowerCase() !== "all") {
      conditions.push("LOWER(category) = LOWER(?)");
      params.push(category);
    }

    if (search) {
      conditions.push("(LOWER(name) LIKE ? OR LOWER(description) LIKE ? OR LOWER(category) LIKE ?)");
      const likeTerm = `%${search.toLowerCase()}%`;
      params.push(likeTerm, likeTerm, likeTerm);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
    const [rows] = await pool.query(
      `SELECT id, name, description, category, image_url, price, original_price, rating, review_count, stock, asin, created_at
       FROM products
       ${whereClause}
       ORDER BY id ASC`,
      params
    );

    return res.json(rows.map(normalizeProduct));
  } catch (err) {
    console.error("Products list error:", err.message);
    return res.status(500).json({ message: "Failed to fetch products." });
  }
});

// GET /api/products/:id
router.get("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: "Invalid product ID." });
    }

    const [rows] = await pool.query(
      `SELECT id, name, description, category, image_url, price, original_price, rating, review_count, stock, asin, created_at
       FROM products
       WHERE id = ?`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Product not found." });
    }

    return res.json(normalizeProduct(rows[0]));
  } catch (err) {
    console.error("Product detail error:", err.message);
    return res.status(500).json({ message: "Failed to fetch product." });
  }
});

// POST /api/products
router.post("/", async (req, res) => {
  try {
    const {
      name,
      description = "",
      category,
      image_url = "",
      price,
      original_price,
      rating = 4.5,
      review_count = 0,
      stock = 50,
      asin = null,
    } = req.body;

    if (!name || !category || price === undefined) {
      return res.status(400).json({ message: "name, category, and price are required." });
    }

    const numericPrice = Number(price);
    const numericOriginalPrice = original_price !== undefined ? Number(original_price) : numericPrice;

    const [result] = await pool.query(
      `INSERT INTO products
        (name, description, category, image_url, price, original_price, rating, review_count, stock, asin)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        String(name).trim(),
        String(description),
        String(category).trim(),
        String(image_url),
        numericPrice,
        numericOriginalPrice,
        Number(rating) || 4.5,
        Number(review_count) || 0,
        Number(stock) || 50,
        asin || null,
      ]
    );

    const [created] = await pool.query("SELECT * FROM products WHERE id = ?", [result.insertId]);
    return res.status(201).json(normalizeProduct(created[0]));
  } catch (err) {
    console.error("Create product error:", err.message);
    return res.status(500).json({ message: "Failed to create product." });
  }
});

// PUT /api/products/:id
router.put("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: "Invalid product ID." });
    }

    const [existing] = await pool.query("SELECT * FROM products WHERE id = ?", [id]);
    if (existing.length === 0) {
      return res.status(404).json({ message: "Product not found." });
    }

    const current = existing[0];
    const updated = {
      name: req.body.name !== undefined ? String(req.body.name).trim() : current.name,
      description: req.body.description !== undefined ? String(req.body.description) : current.description,
      category: req.body.category !== undefined ? String(req.body.category).trim() : current.category,
      image_url: req.body.image_url !== undefined ? String(req.body.image_url) : current.image_url,
      price: req.body.price !== undefined ? Number(req.body.price) : Number(current.price),
      original_price:
        req.body.original_price !== undefined
          ? Number(req.body.original_price)
          : Number(current.original_price),
      rating: req.body.rating !== undefined ? Number(req.body.rating) : Number(current.rating),
      review_count:
        req.body.review_count !== undefined ? Number(req.body.review_count) : Number(current.review_count),
      stock: req.body.stock !== undefined ? Number(req.body.stock) : Number(current.stock),
    };

    await pool.query(
      `UPDATE products
       SET name = ?, description = ?, category = ?, image_url = ?, price = ?, original_price = ?, rating = ?, review_count = ?, stock = ?
       WHERE id = ?`,
      [
        updated.name,
        updated.description,
        updated.category,
        updated.image_url,
        updated.price,
        updated.original_price,
        updated.rating,
        updated.review_count,
        updated.stock,
        id,
      ]
    );

    const [rows] = await pool.query("SELECT * FROM products WHERE id = ?", [id]);
    return res.json(normalizeProduct(rows[0]));
  } catch (err) {
    console.error("Update product error:", err.message);
    return res.status(500).json({ message: "Failed to update product." });
  }
});

// DELETE /api/products/:id
router.delete("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: "Invalid product ID." });
    }

    const [result] = await pool.query("DELETE FROM products WHERE id = ?", [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Product not found." });
    }

    return res.json({ message: "Product deleted successfully." });
  } catch (err) {
    console.error("Delete product error:", err.message);
    return res.status(500).json({ message: "Failed to delete product." });
  }
});

module.exports = router;
