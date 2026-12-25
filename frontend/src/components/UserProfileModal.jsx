import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

function UserProfileModal({ isOpen, onClose, cartCount = 0 }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  if (!isOpen || !user) return null;

  const initials = user.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "U";

  const handleLogout = () => {
    logout();
    onClose();
  };

  return (
    <div className="auth-overlay" onClick={onClose}>
      <div className="auth-card profile-card" onClick={(e) => e.stopPropagation()}>
        <button className="auth-close-btn" onClick={onClose} aria-label="Close">
          ✕
        </button>

        <div className="profile-header">
          <div className="profile-avatar">{initials}</div>
          <h3>{user.name}</h3>
          <p className="profile-email">{user.email}</p>
          <span className="profile-badge">🟢 Active Member (ID #{user.id})</span>
        </div>

        <div className="profile-body">
          <div className="profile-stat-box">
            <div className="profile-stat">
              <span className="stat-num">{cartCount}</span>
              <span className="stat-label">Items in Cart</span>
            </div>
            <div className="profile-stat">
              <span className="stat-num">Verified</span>
              <span className="stat-label">Account Status</span>
            </div>
            <div className="profile-stat">
              <span className="stat-num">MySQL</span>
              <span className="stat-label">Database Sync</span>
            </div>
          </div>

          <div className="profile-details-list">
            <div className="detail-row">
              <span className="detail-title">User ID:</span>
              <span className="detail-val">#{user.id}</span>
            </div>
            <div className="detail-row">
              <span className="detail-title">Email:</span>
              <span className="detail-val">{user.email}</span>
            </div>
            <div className="detail-row">
              <span className="detail-title">Authentication:</span>
              <span className="detail-val">JWT Bearer Token (Secure)</span>
            </div>
          </div>

          {/* Theme Mode Switcher in Account Page */}
          <div className="profile-theme-switch-box">
            <div className="theme-switch-info">
              <span className="theme-switch-icon">{theme === "dark" ? "🌙" : "☀️"}</span>
              <div className="theme-switch-text">
                <strong>Appearance: {theme === "dark" ? "Dark Mode" : "Light Mode"}</strong>
                <small>{theme === "dark" ? "Dark slate theme active" : "Bright clean theme active"}</small>
              </div>
            </div>
            <button
              type="button"
              className="profile-theme-toggle-btn"
              onClick={toggleTheme}
              title={`Switch to ${theme === "dark" ? "Light" : "Dark"} Mode`}
            >
              {theme === "dark" ? "☀️ Light Mode" : "🌙 Dark Mode"}
            </button>
          </div>

          <div className="profile-actions">
            <button
              type="button"
              className="profile-logout-btn"
              onClick={handleLogout}
            >
              🚪 Sign Out of ShopKart
            </button>
            <button
              type="button"
              className="profile-continue-btn"
              onClick={onClose}
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default UserProfileModal;
