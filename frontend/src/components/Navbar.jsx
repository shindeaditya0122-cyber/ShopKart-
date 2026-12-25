import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import LocationModal from "./LocationModal";

const DEFAULT_LOCATION = {
  city: "Pune",
  area: "Central Pune",
  pincode: "411001",
  state: "Maharashtra",
  lat: 18.5204,
  lon: 73.8567,
};

function Navbar({
  cartCount,
  search,
  setSearch,
  category = "All",
  setCategory,
  onCartClick,
  onOrdersClick,
  onSearchSubmit,
}) {
  const { user, openAuthModal, setIsProfileOpen } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const [isLocationOpen, setIsLocationOpen] = useState(false);
  const [deliveryLocation, setDeliveryLocation] = useState(() => {
    try {
      const saved = localStorage.getItem("shopkart_delivery_location");
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn("Could not parse saved location", e);
    }
    return DEFAULT_LOCATION;
  });

  const handleLocationSelect = (newLoc) => {
    setDeliveryLocation(newLoc);
    try {
      localStorage.setItem("shopkart_delivery_location", JSON.stringify(newLoc));
    } catch (e) {
      console.warn("Could not save delivery location", e);
    }
  };

  const handleAccountClick = () => {
    if (user) {
      setIsProfileOpen(true);
    } else {
      openAuthModal("login");
    }
  };

  const firstName = user ? user.name.split(" ")[0] : "Sign in";

  return (
    <>
      <nav className="navbar">
        <div className="logo" style={{ cursor: "pointer" }} onClick={() => window.location.reload()}>
          <span>shop</span>kart
        </div>

        {/* Delivering to Pune Location Picker */}
        <div
          className="location location-clickable"
          onClick={() => setIsLocationOpen(true)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") setIsLocationOpen(true);
          }}
          title="Click to update delivery location & view Pune map"
          style={{ cursor: "pointer" }}
        >
          <span className="location-pin-icon">📍</span>
          <div className="location-text">
            <small>Delivering to {deliveryLocation.city}</small>
            <strong>{deliveryLocation.pincode ? `${deliveryLocation.pincode} ▾` : `${deliveryLocation.city} ▾`}</strong>
          </div>
        </div>

        <form
          className="search-box"
          onSubmit={(e) => {
            e.preventDefault();
            if (onSearchSubmit) onSearchSubmit();
          }}
        >
          <select
            className="search-category-select"
            aria-label="Category selector"
            value={category}
            onChange={(e) => setCategory && setCategory(e.target.value)}
          >
            <option value="All">All Categories</option>
            <option value="Electronics">Electronics</option>
            <option value="Mobiles">Mobiles</option>
            <option value="Fashion">Fashion</option>
            <option value="Home">Home</option>
            <option value="Beauty">Beauty</option>
            <option value="Sports">Sports</option>
            <option value="Books">Books</option>
            <option value="Toys">Toys</option>
            <option value="Grocery">Grocery</option>
          </select>

          <input
            type="text"
            placeholder="Search ShopKart products, electronics, fashion..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <button type="submit" title="Search">🔍</button>
        </form>

        {/* User Account / Login Button */}
        <div
          className={`nav-item user-account-nav ${user ? "logged-in" : ""}`}
          onClick={handleAccountClick}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") handleAccountClick();
          }}
          title={user ? `Signed in as ${user.name} (${user.email}) - Click to view profile` : "Signed in as Aditya Shinde - Click to manage"}
          style={{ cursor: "pointer" }}
        >
          <small>Signed in as</small>
          <strong>{user?.name || "Aditya Shinde"} ▾</strong>
        </div>

        <div
          className="nav-item orders"
          onClick={onOrdersClick}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              if (onOrdersClick) onOrdersClick();
            }
          }}
          title="View your Returns & Orders"
          style={{ cursor: "pointer" }}
        >
          <small>Returns</small>
          <strong>& Orders</strong>
        </div>

        {/* Theme Toggle Button */}
        <div
          className="nav-item theme-nav-item"
          onClick={toggleTheme}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") toggleTheme();
          }}
          title={`Click to switch to ${theme === "dark" ? "Light" : "Dark"} Mode`}
          aria-label={`Current theme is ${theme}. Click to switch theme`}
          style={{ cursor: "pointer" }}
        >
          <small>Theme</small>
          <strong className="theme-toggle-label">
            <span className="theme-emoji">{theme === "dark" ? "☀️" : "🌙"}</span>
            <span>{theme === "dark" ? "Light" : "Dark"}</span>
          </strong>
        </div>

        {/* Cart Button */}
        <div
          className="cart"
          onClick={onCartClick}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              onCartClick();
            }
          }}
          style={{ cursor: "pointer" }}
        >
          🛒
          <span>{cartCount}</span>
          <strong>Cart</strong>
        </div>
      </nav>

      {/* Location & Map Modal */}
      <LocationModal
        isOpen={isLocationOpen}
        onClose={() => setIsLocationOpen(false)}
        currentLocation={deliveryLocation}
        onSelectLocation={handleLocationSelect}
      />
    </>
  );
}

export default Navbar;