const express = require("express");
const { pool } = require("../config/db");
const amazonCatalog = require("../data/amazonCatalog");

const router = express.Router();

// GET /api/amazon/status
router.get("/status", (_req, res) => {
  return res.json({
    status: "online",
    provider: "ShopKart Amazon Catalog Feed",
    totalItems: amazonCatalog.length,
    timestamp: new Date().toISOString(),
  });
});

// GET /api/amazon/search?q=...&category=...&minPrice=...&maxPrice=...&sortBy=...
router.get("/search", (req, res) => {
  const q = String(req.query.q || "").trim().toLowerCase();
  const category = String(req.query.category || "All").trim();
  const minPrice = req.query.minPrice !== undefined ? Number(req.query.minPrice) : null;
  const maxPrice = req.query.maxPrice !== undefined ? Number(req.query.maxPrice) : null;
  const sortBy = String(req.query.sortBy || "").trim();

  let results = amazonCatalog.filter((item) => {
    const matchQuery =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.asin.toLowerCase().includes(q);
    const matchCategory =
      !category || category.toLowerCase() === "all" || item.category.toLowerCase() === category.toLowerCase();
    const matchMin = minPrice === null || !Number.isFinite(minPrice) || item.price >= minPrice;
    const matchMax = maxPrice === null || !Number.isFinite(maxPrice) || item.price <= maxPrice;
    return matchQuery && matchCategory && matchMin && matchMax;
  });

  if (sortBy === "price_asc") {
    results = [...results].sort((a, b) => a.price - b.price);
  } else if (sortBy === "price_desc") {
    results = [...results].sort((a, b) => b.price - a.price);
  } else if (sortBy === "rating") {
    results = [...results].sort((a, b) => b.rating - a.rating);
  }

  return res.json({ count: results.length, data: results });
});

// GET /api/amazon/deals (25%+ OFF)
router.get("/deals", (_req, res) => {
  const deals = amazonCatalog.filter((item) => item.discount >= 25);
  return res.json({ count: deals.length, data: deals });
});

// GET /api/amazon/product/:asin
router.get("/product/:asin", (req, res) => {
  const asin = String(req.params.asin || "").trim().toUpperCase();
  const found = amazonCatalog.find((item) => item.asin.toUpperCase() === asin);
  if (!found) {
    return res.status(404).json({ message: `Amazon product with ASIN ${asin} not found.` });
  }
  return res.json({ data: found });
});

// POST /api/amazon/import
router.post("/import", async (req, res) => {
  try {
    const {
      asin = null,
      name,
      description = "",
      category,
      image_url = "",
      price,
      original_price,
      rating = 4.5,
      review_count = 0,
      stock = 50,
    } = req.body;

    if (!name || !category || price === undefined) {
      return res.status(400).json({ message: "Product name, category, and price are required." });
    }

    // Avoid duplicate imports by ASIN or exact name
    if (asin) {
      const [existingByAsin] = await pool.query("SELECT * FROM products WHERE asin = ?", [asin]);
      if (existingByAsin.length > 0) {
        return res.json({
          message: `"${existingByAsin[0].name}" is already in the MySQL database.`,
          product: existingByAsin[0],
          alreadyExists: true,
        });
      }
    }

    const [result] = await pool.query(
      `INSERT INTO products
        (name, description, category, image_url, price, original_price, rating, review_count, stock, asin)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        String(name).trim(),
        String(description),
        String(category).trim(),
        String(image_url),
        Number(price),
        Number(original_price || price),
        Number(rating) || 4.5,
        Number(review_count) || 0,
        Number(stock) || 50,
        asin || null,
      ]
    );

    const [created] = await pool.query("SELECT * FROM products WHERE id = ?", [result.insertId]);

    return res.status(201).json({
      message: `"${name}" imported into MySQL database!`,
      product: created[0],
    });
  } catch (err) {
    console.error("Amazon import error:", err.message);
    return res.status(500).json({ message: "Failed to import Amazon product." });
  }
});

module.exports = router;
