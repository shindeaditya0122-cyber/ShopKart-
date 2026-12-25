const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");
const bcrypt = require("bcryptjs");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const DB_HOST = process.env.DB_HOST || "127.0.0.1";
const DB_PORT = Number(process.env.DB_PORT) || 3306;
const DB_USER = process.env.DB_USER || "root";
const DB_PASSWORD = process.env.DB_PASSWORD || "";
const DB_NAME = process.env.DB_NAME || "shopkart_db";

async function initDatabase() {
  let connection;
  try {
    // 1. Connect to XAMPP MySQL server (without specifying database first)
    connection = await mysql.createConnection({
      host: DB_HOST,
      port: DB_PORT,
      user: DB_USER,
      password: DB_PASSWORD,
      multipleStatements: true,
    });

    console.log(`Connected to MySQL server at ${DB_HOST}:${DB_PORT}`);

    // 2. Run schema.sql to create database and all tables
    const schemaPath = path.join(__dirname, "schema.sql");
    const schemaSql = fs
      .readFileSync(schemaPath, "utf8")
      .replace(/`shopkart_db`/g, `\`${DB_NAME}\``);
    await connection.query(schemaSql);
    console.log(`Database "${DB_NAME}" and tables verified.`);

    // 3. Seed default demo user (matches frontend DEFAULT_USER and LoginPage demo button)
    const [existingUsers] = await connection.query(
      "SELECT id FROM users WHERE email = ?",
      ["demo@shopkart.com"]
    );

    let demoUserId;
    if (existingUsers.length === 0) {
      const hashedPassword = await bcrypt.hash("password123", 10);
      const [userResult] = await connection.query(
        "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
        ["Aditya Shinde", "demo@shopkart.com", hashedPassword]
      );
      demoUserId = userResult.insertId;
      console.log("Seeded demo user: demo@shopkart.com / password123");
    } else {
      demoUserId = existingUsers[0].id;
    }

    // 4. Seed products from backend/data/products.json if table is empty
    const [[{ productCount }]] = await connection.query(
      "SELECT COUNT(*) AS productCount FROM products"
    );

    if (productCount === 0) {
      const productsPath = path.join(__dirname, "..", "data", "products.json");
      const products = JSON.parse(fs.readFileSync(productsPath, "utf8"));

      const values = products.map((p) => [
        p.id,
        p.name,
        p.description || "",
        p.category,
        p.image_url || "",
        Number(p.price) || 0,
        Number(p.original_price || p.price) || 0,
        Number(p.rating) || 4.5,
        Number(p.review_count) || 0,
        Number(p.stock) || 50,
      ]);

      await connection.query(
        `INSERT INTO products
          (id, name, description, category, image_url, price, original_price, rating, review_count, stock)
         VALUES ?`,
        [values]
      );
      console.log(`Seeded ${products.length} products into MySQL.`);
    } else {
      console.log(`Products table already has ${productCount} rows.`);
    }

    // 5. Seed sample orders for demo user if orders table is empty
    const [[{ orderCount }]] = await connection.query(
      "SELECT COUNT(*) AS orderCount FROM orders"
    );

    if (orderCount === 0 && demoUserId) {
      const [sampleProducts] = await connection.query(
        "SELECT id, name, image_url, price FROM products ORDER BY id ASC LIMIT 3"
      );

      if (sampleProducts.length >= 2) {
        const p1 = sampleProducts[0];
        const p2 = sampleProducts[1];
        const deliveredDate = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);
        const upcomingDate = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);

        const [order1] = await connection.query(
          `INSERT INTO orders
            (user_id, order_number, total_amount, shipping_address, payment_method, status, delivery_date)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [
            demoUserId,
            "SK-408-921401",
            Number(p1.price),
            "Aditya Shinde, Flat 402, Sunshine Heights, MG Road, Bengaluru, Karnataka - 560001",
            "UPI (Google Pay / PhonePe / Paytm)",
            "DELIVERED",
            deliveredDate,
          ]
        );

        await connection.query(
          `INSERT INTO order_items (order_id, product_id, product_name, product_image, price, quantity)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [order1.insertId, p1.id, p1.name, p1.image_url, Number(p1.price), 1]
        );

        const [order2] = await connection.query(
          `INSERT INTO orders
            (user_id, order_number, total_amount, shipping_address, payment_method, status, delivery_date)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [
            demoUserId,
            "SK-408-921402",
            Number(p2.price),
            "Aditya Shinde, Flat 402, Sunshine Heights, MG Road, Bengaluru, Karnataka - 560001",
            "Cash on Delivery",
            "CONFIRMED",
            upcomingDate,
          ]
        );

        await connection.query(
          `INSERT INTO order_items (order_id, product_id, product_name, product_image, price, quantity)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [order2.insertId, p2.id, p2.name, p2.image_url, Number(p2.price), 1]
        );

        console.log("Seeded 2 sample orders (1 DELIVERED, 1 CONFIRMED) for demo user.");
      }
    }

    return true;
  } catch (err) {
    const isRefused =
      err.code === "ECONNREFUSED" ||
      (Array.isArray(err.errors) && err.errors.some((e) => e.code === "ECONNREFUSED"));
    if (isRefused) {
      console.error(
        `Could not connect to MySQL at ${DB_HOST}:${DB_PORT}. Please start MySQL in the XAMPP Control Panel and try again.`
      );
    } else {
      console.error("Database initialization failed:", err.message || err.code || String(err));
    }
    throw err;
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

if (require.main === module) {
  initDatabase()
    .then(() => {
      console.log("Database setup complete.");
      process.exit(0);
    })
    .catch(() => process.exit(1));
}

module.exports = initDatabase;
