import { useState, useEffect, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { fetchCategories } from "../services/productService";

const DEFAULT_CATEGORIES = [
  { id: "All", name: "All Categories", icon: "🌐", desc: "Browse all departments & 60+ products", count: 67 },
  { id: "Electronics", name: "Electronics", icon: "💻", desc: "Laptops, audio, smart watches & cameras", count: 11 },
  { id: "Mobiles", name: "Mobiles", icon: "📱", desc: "Smartphones, chargers, cables & accessories", count: 8 },
  { id: "Fashion", name: "Fashion", icon: "👗", desc: "Men's & women's apparel, footwear & watches", count: 8 },
  { id: "Home", name: "Home & Kitchen", icon: "🏠", desc: "Cookware, home decor, vacuums & appliances", count: 8 },
  { id: "Beauty", name: "Beauty & Grooming", icon: "💄", desc: "Skincare, cosmetics, perfumes & personal care", count: 7 },
  { id: "Sports", name: "Sports & Fitness", icon: "⚽", desc: "Gym equipment, activewear & sports gear", count: 7 },
  { id: "Books", name: "Books & Literature", icon: "📚", desc: "Bestsellers, self-help, tech & novels", count: 6 },
  { id: "Toys", name: "Toys & Games", icon: "🧸", desc: "Kids toys, educational puzzles & baby gear", count: 6 },
  { id: "Grocery", name: "Grocery & Gourmet", icon: "🛒", desc: "Snacks, beverages, organic foods & staples", count: 6 },
];

function CategoryBar({ category: activeCategory = "All", setCategory, onOpenCart, onOpenOrders }) {
  const { user, openAuthModal, setIsProfileOpen } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [searchFilter, setSearchFilter] = useState("");
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const drawerRef = useRef(null);

  // Fetch updated live categories and counts from backend
  useEffect(() => {
    fetchCategories()
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setCategories((prev) =>
            prev.map((item) => {
              if (item.id === "All") {
                const total = data.reduce((acc, row) => acc + (Number(row.count) || 0), 0);
                return total > 0 ? { ...item, count: total } : item;
              }
              const match = data.find(
                (row) => row.category?.toLowerCase() === item.id.toLowerCase()
              );
              return match ? { ...item, count: Number(match.count) } : item;
            })
          );
        }
      })
      .catch((err) => {
        console.warn("Could not refresh category counts:", err.message);
      });
  }, []);

  // Close drawer on ESC key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  // Lock body scroll when drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
      setSearchFilter("");
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const handleSelectCategory = (catId) => {
    setCategory(catId);
    setIsOpen(false);
    // Smooth scroll to products section
    const productsSection = document.getElementById("products-container") || document.querySelector(".products-container");
    if (productsSection) {
      productsSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleUserClick = () => {
    setIsOpen(false);
    if (user) {
      setIsProfileOpen(true);
    } else {
      openAuthModal("login");
    }
  };

  // Filter categories by search input
  const filteredCategories = categories.filter((cat) => {
    if (!searchFilter.trim()) return true;
    const term = searchFilter.toLowerCase();
    return (
      cat.name.toLowerCase().includes(term) ||
      cat.id.toLowerCase().includes(term) ||
      cat.desc.toLowerCase().includes(term)
    );
  });

  return (
    <>
      {/* Category Navbar Bar */}
      <div className="category-bar">
        {/* Main "All Categories" Button that opens the categories menu */}
        <button
          className={`all-btn ${isOpen ? "open" : ""} ${activeCategory === "All" ? "active" : ""}`}
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
          title="Click to view all product categories"
        >
          <span className="hamburger-icon">☰</span>
          <span className="all-text">All Categories</span>
          <span className="dropdown-arrow">{isOpen ? "▲" : "▾"}</span>
        </button>

        {/* Horizontal Quick Category Pills */}
        {categories
          .filter((c) => c.id !== "All")
          .map((cat) => (
            <button
              key={cat.id}
              className={activeCategory === cat.id ? "active" : ""}
              onClick={() => handleSelectCategory(cat.id)}
              title={`View ${cat.name}`}
            >
              {cat.id}
            </button>
          ))}

        <button
          className="special-deals-btn"
          onClick={() => handleSelectCategory("All")}
          title="Browse all Today's Deals"
        >
          🔥 Today's Deals
        </button>
        <button
          className="special-deals-btn"
          onClick={() => handleSelectCategory("Electronics")}
          title="Browse Best Selling Electronics"
        >
          ⭐ Best Sellers
        </button>
      </div>

      {/* Side Drawer & Dropdown with All Categories Inserted */}
      {isOpen && (
        <div
          className="category-drawer-backdrop"
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        >
          <div
            className="category-drawer"
            ref={drawerRef}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label="All Categories Navigation"
          >
            {/* Drawer Header with Amazon Blue Branding */}
            <div className="drawer-header">
              <div className="drawer-user-info" onClick={handleUserClick} role="button" tabIndex={0}>
                <div className="drawer-avatar">👤</div>
                <div className="drawer-user-text">
                  <small>Signed in as</small>
                  <strong>{user ? user.name : "Aditya Shinde"} ▾</strong>
                </div>
              </div>
              <button
                className="drawer-close-btn"
                onClick={() => setIsOpen(false)}
                title="Close Categories Menu (Esc)"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            {/* Quick Search Filter inside Drawer */}
            <div className="drawer-search-box">
              <span className="search-icon">🔍</span>
              <input
                type="text"
                placeholder="Search all 10 categories..."
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                autoFocus
              />
              {searchFilter && (
                <button
                  className="clear-search-btn"
                  onClick={() => setSearchFilter("")}
                  title="Clear search"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Drawer Body with All Categories */}
            <div className="drawer-content">
              {/* Primary Section: All Categories */}
              <div className="drawer-section">
                <h3 className="drawer-section-title">Shop By Department</h3>

                <div className="category-items-list">
                  {filteredCategories.length === 0 ? (
                    <div className="no-category-found">
                      <p>No categories found matching &quot;{searchFilter}&quot;</p>
                      <button
                        className="reset-filter-btn"
                        onClick={() => setSearchFilter("")}
                      >
                        Show All Categories
                      </button>
                    </div>
                  ) : (
                    filteredCategories.map((cat) => {
                      const isActive = activeCategory === cat.id;
                      return (
                        <div
                          key={cat.id}
                          className={`category-drawer-item ${isActive ? "selected" : ""}`}
                          onClick={() => handleSelectCategory(cat.id)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              handleSelectCategory(cat.id);
                            }
                          }}
                        >
                          <span className="cat-icon-badge">{cat.icon}</span>
                          <div className="cat-details">
                            <div className="cat-name-row">
                              <span className="cat-name">{cat.name}</span>
                              {isActive && <span className="cat-active-pill">Active</span>}
                            </div>
                            <span className="cat-desc">{cat.desc}</span>
                          </div>
                          <span className="cat-count-badge">{cat.count} items</span>
                          <span className="cat-arrow">›</span>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Secondary Section: Programs & Features */}
              <div className="drawer-section">
                <h3 className="drawer-section-title">Trending & Deals</h3>
                <div
                  className="category-drawer-item deal-item"
                  onClick={() => handleSelectCategory("All")}
                  role="button"
                  tabIndex={0}
                >
                  <span className="cat-icon-badge">🔥</span>
                  <div className="cat-details">
                    <span className="cat-name">Today&apos;s Deals & Discounts</span>
                    <span className="cat-desc">Save up to 60% on Amazon top picks</span>
                  </div>
                  <span className="cat-arrow">›</span>
                </div>
                <div
                  className="category-drawer-item deal-item"
                  onClick={() => handleSelectCategory("Electronics")}
                  role="button"
                  tabIndex={0}
                >
                  <span className="cat-icon-badge">⭐</span>
                  <div className="cat-details">
                    <span className="cat-name">Best Selling Electronics</span>
                    <span className="cat-desc">Smart speakers, laptops & headphones</span>
                  </div>
                  <span className="cat-arrow">›</span>
                </div>
              </div>

              {/* Tertiary Section: Account & Shortcuts */}
              <div className="drawer-section">
                <h3 className="drawer-section-title">Help & Settings</h3>
                <div
                  className="category-drawer-item"
                  onClick={() => {
                    setIsOpen(false);
                    if (onOpenOrders) {
                      onOpenOrders();
                    } else {
                      handleUserClick();
                    }
                  }}
                  role="button"
                  tabIndex={0}
                >
                  <span className="cat-icon-badge">👤</span>
                  <div className="cat-details">
                    <span className="cat-name">Your Account & Orders</span>
                    <span className="cat-desc">{user ? `Signed in as ${user.name} (${user.email})` : "Signed in as Aditya Shinde (demo@shopkart.com)"}</span>
                  </div>
                  <span className="cat-arrow">›</span>
                </div>

                {onOpenCart && (
                  <div
                    className="category-drawer-item"
                    onClick={() => {
                      setIsOpen(false);
                      onOpenCart();
                    }}
                    role="button"
                    tabIndex={0}
                  >
                    <span className="cat-icon-badge">🛒</span>
                    <div className="cat-details">
                      <span className="cat-name">View Shopping Cart</span>
                      <span className="cat-desc">Review your selected items</span>
                    </div>
                    <span className="cat-arrow">›</span>
                  </div>
                )}

                {/* Theme Switcher in Drawer */}
                <div
                  className="category-drawer-item theme-drawer-item"
                  onClick={toggleTheme}
                  role="button"
                  tabIndex={0}
                  title={`Switch to ${theme === "dark" ? "Light" : "Dark"} Mode`}
                >
                  <span className="cat-icon-badge">{theme === "dark" ? "☀️" : "🌙"}</span>
                  <div className="cat-details">
                    <span className="cat-name">Appearance: {theme === "dark" ? "Dark Mode" : "Light Mode"}</span>
                    <span className="cat-desc">Tap to switch to {theme === "dark" ? "Light" : "Dark"} theme</span>
                  </div>
                  <span className="cat-count-badge" style={{ background: theme === "dark" ? "#1e293b" : "#e2e8f0", color: theme === "dark" ? "#38bdf8" : "#0f172a" }}>
                    {theme === "dark" ? "Dark" : "Light"}
                  </span>
                </div>
              </div>
            </div>

            {/* Drawer Footer */}
            <div className="drawer-footer">
              <span>ShopKart • Amazon Inspired Shopping Experience</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default CategoryBar;