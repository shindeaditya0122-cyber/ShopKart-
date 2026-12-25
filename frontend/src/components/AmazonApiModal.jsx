import { useState, useEffect } from "react";
import {
  searchAmazonProducts,
  fetchAmazonDeals,
  importAmazonProduct,
} from "../services/amazonService";

function AmazonApiModal({ isOpen, onClose, onAddToCart, onProductImported }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [filterMode, setFilterMode] = useState("all"); // "all" | "deals"
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [importedAsins, setImportedAsins] = useState({});
  const [importStatus, setImportStatus] = useState(null);

  useEffect(() => {
    if (!isOpen) return;
    loadAmazonData();
  }, [isOpen, category, filterMode]);

  const loadAmazonData = async () => {
    setLoading(true);
    setImportStatus(null);
    try {
      if (filterMode === "deals") {
        const res = await fetchAmazonDeals();
        setResults(res.data || []);
      } else {
        const res = await searchAmazonProducts(query, category);
        setResults(res.data || []);
      }
    } catch (err) {
      console.error("Failed to load Amazon API products:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setFilterMode("all");
    loadAmazonData();
  };

  const handleImport = async (product) => {
    try {
      setImportStatus({ text: `Importing "${product.name}" into MySQL...`, type: "loading" });
      const res = await importAmazonProduct(product);
      setImportedAsins((prev) => ({ ...prev, [product.asin]: true }));
      setImportStatus({ text: `✅ ${res.message || "Product imported successfully into Database!"}`, type: "success" });
      if (onProductImported) onProductImported();
    } catch (err) {
      setImportStatus({ text: `❌ ${err.message || "Failed to import product"}`, type: "error" });
    }
  };

  if (!isOpen) return null;

  return (
    <div className="auth-overlay" onClick={onClose}>
      <div className="amazon-modal-card" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="amazon-modal-header">
          <div className="amazon-api-brand">
            <span className="amazon-pill-icon">⚡</span>
            <div>
              <h3>Amazon Product Advertising API Hub</h3>
              <p>Live product search, ASIN registry & 1-click MySQL database import</p>
            </div>
          </div>
          <button className="auth-close-btn" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        {/* Filter & Search Bar */}
        <div className="amazon-search-container">
          <form className="amazon-api-search-form" onSubmit={handleSearchSubmit}>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="amazon-category-select"
            >
              <option value="All">All Categories</option>
              <option value="Electronics">Electronics</option>
              <option value="Mobiles">Mobiles</option>
              <option value="Fashion">Fashion</option>
              <option value="Home">Home & Kitchen</option>
              <option value="Beauty">Beauty</option>
              <option value="Sports">Sports</option>
              <option value="Books">Books</option>
              <option value="Toys">Toys & Games</option>
              <option value="Grocery">Grocery</option>
            </select>

            <input
              type="text"
              placeholder="Search Amazon live (e.g. echo, airpods, coffee, lego)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="amazon-search-input"
            />

            <button type="submit" className="amazon-search-btn">
              🔍 Search Amazon
            </button>
          </form>

          {/* Quick Filter Buttons */}
          <div className="amazon-quick-filters">
            <button
              className={`filter-btn ${filterMode === "all" ? "active" : ""}`}
              onClick={() => {
                setFilterMode("all");
              }}
            >
              🌐 All Amazon Products
            </button>
            <button
              className={`filter-btn ${filterMode === "deals" ? "active" : ""}`}
              onClick={() => {
                setFilterMode("deals");
              }}
            >
              🔥 Lightning Deals (25%+ OFF)
            </button>
            <span className="amazon-feed-badge">
              🟢 Live Feed: {results.length} Products Found
            </span>
          </div>

          {/* Status Alert */}
          {importStatus && (
            <div className={`amazon-import-alert ${importStatus.type}`}>
              {importStatus.text}
            </div>
          )}
        </div>

        {/* Product Grid */}
        <div className="amazon-products-scroll">
          {loading ? (
            <div className="amazon-loading-box">
              <p>⏳ Fetching live items from Amazon API...</p>
            </div>
          ) : results.length === 0 ? (
            <div className="amazon-empty-box">
              <h4>No Amazon products found for your query</h4>
              <p>Try searching for different terms like "apple", "headphones", or "coffee".</p>
            </div>
          ) : (
            <div className="amazon-grid">
              {results.map((item) => {
                const isImported = importedAsins[item.asin];
                return (
                  <div key={item.asin} className="amazon-item-card">
                    <div className="amazon-card-badges">
                      <span className="asin-badge">ASIN: {item.asin}</span>
                      {item.is_prime && <span className="prime-mini">✓prime</span>}
                    </div>

                    <div className="amazon-img-box">
                      <img src={item.image_url} alt={item.name} loading="lazy" />
                    </div>

                    <div className="amazon-item-details">
                      <span className="amazon-item-cat">{item.category}</span>
                      <h4 title={item.name}>{item.name}</h4>

                      <div className="amazon-item-rating">
                        ⭐ {item.rating?.toFixed(1)}
                        <span className="review-num">
                          ({Number(item.review_count || 0).toLocaleString("en-IN")})
                        </span>
                      </div>

                      <div className="amazon-item-pricing">
                        <strong>₹{Number(item.price).toLocaleString("en-IN")}</strong>
                        {item.original_price > item.price && (
                          <del>₹{Number(item.original_price).toLocaleString("en-IN")}</del>
                        )}
                        {item.discount > 0 && (
                          <span className="discount-tag">{item.discount}% OFF</span>
                        )}
                      </div>

                      <div className="amazon-item-actions">
                        <button
                          type="button"
                          className={`import-btn ${isImported ? "imported" : ""}`}
                          onClick={() => handleImport(item)}
                          disabled={isImported}
                        >
                          {isImported ? "✓ In Database" : "📥 Import to DB"}
                        </button>
                        <button
                          type="button"
                          className="cart-btn"
                          onClick={() => onAddToCart && onAddToCart(item)}
                        >
                          🛒 Add to Cart
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AmazonApiModal;
