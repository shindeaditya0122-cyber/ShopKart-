import { useState, useEffect } from "react";
import "./App.css";
import Navbar from "./components/Navbar";
import CategoryBar from "./components/CategoryBar";
import Hero from "./components/Hero";
import ProductCard from "./components/ProductCard";
import ProductDetailsPage from "./components/ProductDetailsPage";
import CartPage from "./components/CartPage";
import LoginPage from "./components/LoginPage";
import UserProfileModal from "./components/UserProfileModal";
import OrdersPage from "./components/OrdersPage";
import Footer from "./components/Footer";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ThemeProvider, useTheme } from "./context/ThemeContext";

import { fetchProducts } from "./services/productService";
import { getCart, addCartItem } from "./services/cartServices";

function MainContent() {
  const { user, isAuthModalOpen, closeAuthModal, openAuthModal, isProfileOpen, setIsProfileOpen, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [showCart, setShowCart] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isOrdersOpen, setIsOrdersOpen] = useState(false);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isBackendConnected, setIsBackendConnected] = useState(false);

  const loadStoreProducts = () => {
    setLoading(true);
    fetchProducts(category, search)
      .then((res) => {
        setProducts(res.data);
        setIsBackendConnected(res.isFromBackend);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching products:", err);
        setLoading(false);
      });
  };

  // Load products whenever category or search changes
  useEffect(() => {
    loadStoreProducts();
  }, [category, search]);

  // Reload cart whenever user state changes (login / logout)
  useEffect(() => {
    getCart()
      .then((items) => setCart(items))
      .catch((error) => {
        console.error("Could not load cart:", error);
      });
  }, [user]);

  const addToCart = async (product) => {
    try {
      await addCartItem(product.id);
      const updatedCart = await getCart();
      setCart(updatedCart);
      alert(`🛒 ${product.name} added to cart!`);
    } catch (error) {
      console.error("Add to cart error:", error);
      alert(error.message || "Could not add product to cart.");
    }
  };

  const handleBuyNow = async (product) => {
    try {
      await addCartItem(product.id);
      const updatedCart = await getCart();
      setCart(updatedCart);
      setSelectedProduct(null);
      setShowCart(true);
    } catch (error) {
      console.error("Buy now error:", error);
      alert(error.message || "Could not proceed to checkout.");
    }
  };

  const cartCount = cart.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  );

  const handleCategorySelect = (newCategory) => {
    setCategory(newCategory);
    setSelectedProduct(null);
    setShowCart(false);
  };

  const handleSearchChange = (newSearch) => {
    setSearch(newSearch);
    if (newSearch && selectedProduct) {
      setSelectedProduct(null);
    }
  };

  return (
    <div className={`app-container theme-${theme}`}>
      <Navbar
        cartCount={cartCount}
        search={search}
        setSearch={handleSearchChange}
        category={category}
        setCategory={handleCategorySelect}
        onCartClick={() => {
          setShowCart(true);
          setSelectedProduct(null);
        }}
        onOrdersClick={() => setIsOrdersOpen(true)}
      />

      {/* Backend & Auth Status Header Bar */}
      <div className="status-bar">
        <div className="status-db">
          {isBackendConnected ? (
            <span>🟢 Connected to MySQL Database (API Running on Port 5000)</span>
          ) : (
            <span>🟡 Database Connecting or Using Local Fallback</span>
          )}
        </div>

        <div className="status-auth">
          {user ? (
            <div className="logged-in-pill">
              <span>👤 Signed in as <strong>{user.name}</strong> ({user.email})</span>
              <button
                className="status-action-btn"
                onClick={() => setIsProfileOpen(true)}
              >
                My Profile
              </button>
              <button
                className="status-logout-btn"
                onClick={logout}
              >
                Sign Out
              </button>
            </div>
          ) : (
            <div className="guest-pill">
              <span>👋 Browsing as Guest</span>
              <button
                className="status-login-btn"
                onClick={() => openAuthModal("login")}
              >
                ⚡ Sign In as Aditya Shinde
              </button>
            </div>
          )}
        </div>
      </div>

      {showCart ? (
        <CartPage
          cart={cart}
          setCart={setCart}
          onContinueShopping={() => setShowCart(false)}
          onOrderPlaced={() => {
            setShowCart(false);
            setIsOrdersOpen(true);
          }}
        />
      ) : selectedProduct ? (
        <ProductDetailsPage
          product={selectedProduct}
          onBack={() => setSelectedProduct(null)}
          onAddToCart={addToCart}
          onBuyNow={handleBuyNow}
        />
      ) : (
        <>
          <CategoryBar
            category={category}
            setCategory={handleCategorySelect}
            onOpenCart={() => {
              setSelectedProduct(null);
              setShowCart(true);
            }}
            onOpenOrders={() => setIsOrdersOpen(true)}
          />

          <Hero onCategorySelect={handleCategorySelect} />

          <main className="container">
            <div className="section-header">
              <div>
                <h2>Today's Deals {category !== "All" && `• ${category}`}</h2>
                <p>Showing {products.length} bestselling Amazon products directly from MySQL Database</p>
              </div>

              <div className="deals-actions">
                <button onClick={() => setCategory("All")}>
                  {category === "All" ? "Viewing All Deals" : "Reset Filter"}
                </button>
              </div>
            </div>

            {loading ? (
              <div
                style={{
                  textAlign: "center",
                  padding: "60px 20px",
                  fontSize: "18px",
                }}
              >
                <p>⏳ Loading products from database...</p>
              </div>
            ) : (
              <div className="products-grid">
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    addToCart={addToCart}
                    onProductClick={(p) => {
                      setSelectedProduct(p);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                  />
                ))}
              </div>
            )}

            {!loading && products.length === 0 && (
              <div className="no-products">
                <h2>😔 No products found</h2>
                <p>Try searching for another product or selecting a different category.</p>
              </div>
            )}
          </main>
        </>
      )}

      {/* Global Footer with Language & Country India */}
      <Footer onOpenOrders={() => setIsOrdersOpen(true)} />

      {/* Login & Registration Modal */}
      <LoginPage
        isOpen={isAuthModalOpen}
        onClose={closeAuthModal}
      />

      {/* User Account / Profile Modal */}
      <UserProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        cartCount={cartCount}
      />

      {/* Returns & Orders Page Modal */}
      <OrdersPage
        isOpen={isOrdersOpen}
        onClose={() => setIsOrdersOpen(false)}
        setCart={setCart}
        onContinueShopping={() => {
          setIsOrdersOpen(false);
          setShowCart(false);
        }}
      />
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <MainContent />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
