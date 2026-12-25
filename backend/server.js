const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { testConnection } = require("./config/db");
const initDatabase = require("./database/initDb");

const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const cartRoutes = require("./routes/cartRoutes");
const orderRoutes = require("./routes/orderRoutes");
const amazonRoutes = require("./routes/amazonRoutes");

const app = express();
const PORT = Number(process.env.PORT) || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Root & Health Check
app.get("/", (_req, res) => {
  res.json({
    service: "ShopKart Node.js + XAMPP MySQL Backend",
    status: "running",
    apiBase: "/api",
  });
});

app.get("/api/health", async (_req, res) => {
  try {
    await testConnection();
    res.json({ status: "ok", database: "connected" });
  } catch (err) {
    res.status(503).json({
      status: "error",
      database: "disconnected",
      message: "Start MySQL in XAMPP Control Panel and check backend/.env settings.",
    });
  }
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/amazon", amazonRoutes);

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
});

// Error Handler
app.use((err, _req, res, _next) => {
  console.error("Unhandled server error:", err);
  res.status(500).json({ message: "Internal server error." });
});

async function startServer() {
  try {
    await initDatabase();
    await testConnection();
    console.log("MySQL connection verified.");
  } catch (err) {
    console.warn(
      "Starting server without active MySQL connection. Start MySQL in XAMPP and run `npm run db:init`."
    );
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`ShopKart API server listening on http://localhost:${PORT}`);
  });
}

startServer();
