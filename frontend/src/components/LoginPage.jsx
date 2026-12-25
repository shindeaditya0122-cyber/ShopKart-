import { useState } from "react";
import { useAuth } from "../context/AuthContext";

function LoginPage({ isOpen, onClose }) {
  const { login, register, authModalMode, setAuthModalMode } = useAuth();

  // Form states
  const [isLogin, setIsLogin] = useState(authModalMode !== "register");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // UI state
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  // Switch between Login and Register
  const toggleMode = (mode) => {
    setIsLogin(mode === "login");
    setAuthModalMode(mode);
    setError("");
    setSuccess("");
  };

  // Quick Demo Login helper
  const handleDemoLogin = async () => {
    setError("");
    setSuccess("");
    setLoading(true);
    setEmail("demo@shopkart.com");
    setPassword("password123");

    try {
      await login("demo@shopkart.com", "password123");
      setSuccess("Welcome back, Aditya Shinde! Security alert sent to demo@shopkart.com");
      setTimeout(() => {
        onClose();
      }, 1200);
    } catch (err) {
      setError(err.message || "Demo login failed");
    } finally {
      setLoading(false);
    }
  };

  // Form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!email || !password) {
      setError("Please fill in all required fields.");
      return;
    }

    if (!isLogin) {
      if (!name.trim()) {
        setError("Please enter your full name.");
        return;
      }
      if (password.length < 6) {
        setError("Password must be at least 6 characters.");
        return;
      }
      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
    }

    setLoading(true);

    try {
      if (isLogin) {
        await login(email, password);
        setSuccess(`Signed in! Security alert sent to ${email}`);
      } else {
        await register(name, email, password);
        setSuccess(`Account created! Welcome email sent to ${email}`);
      }

      setTimeout(() => {
        onClose();
      }, 1200);
    } catch (err) {
      setError(err.message || "Authentication failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-overlay" onClick={onClose}>
      <div className="auth-card" onClick={(e) => e.stopPropagation()}>
        {/* Close Button */}
        <button
          className="auth-close-btn"
          onClick={onClose}
          aria-label="Close dialog"
        >
          ✕
        </button>

        {/* Brand Header */}
        <div className="auth-header">
          <div className="auth-logo">
            <span>shop</span>kart
          </div>
          <h2>{isLogin ? "Sign In to Your Account" : "Create ShopKart Account"}</h2>
          <p>
            {isLogin
              ? "Access your saved cart, orders, and personalized deals"
              : "Join millions of shoppers with instant access to exclusive deals"}
          </p>
        </div>

        {/* Quick Demo Login Pill */}
        <div className="demo-login-box">
          <div className="demo-info">
            <strong>⚡ Quick Access:</strong> Signed in as Aditya Shinde
          </div>
          <button
            type="button"
            className="demo-btn"
            onClick={handleDemoLogin}
            disabled={loading}
          >
            Instant Sign In as Aditya Shinde
          </button>
        </div>

        {/* Tab switchers */}
        <div className="auth-tabs">
          <button
            type="button"
            className={`auth-tab ${isLogin ? "active" : ""}`}
            onClick={() => toggleMode("login")}
          >
            Sign In
          </button>
          <button
            type="button"
            className={`auth-tab ${!isLogin ? "active" : ""}`}
            onClick={() => toggleMode("register")}
          >
            New Customer? Start Here
          </button>
        </div>

        {/* Status alerts */}
        {error && (
          <div className="auth-alert error">
            <span className="alert-icon">⚠️</span>
            <span>{error}</span>
          </div>
        )}
        {success && (
          <div className="auth-alert success">
            <span className="alert-icon">✅</span>
            <span>{success}</span>
          </div>
        )}

        {/* Authentication Form */}
        <form className="auth-form" onSubmit={handleSubmit}>
          {!isLogin && (
            <div className="form-group">
              <label htmlFor="reg-name">Your Full Name</label>
              <input
                id="reg-name"
                type="text"
                placeholder="e.g. Aditya Shinde"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required={!isLogin}
                autoFocus={!isLogin}
              />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="auth-email">Email Address</label>
            <input
              id="auth-email"
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoFocus={isLogin}
            />
          </div>

          <div className="form-group">
            <div className="label-with-toggle">
              <label htmlFor="auth-password">Password</label>
              <button
                type="button"
                className="toggle-pw-btn"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
            <input
              id="auth-password"
              type={showPassword ? "text" : "password"}
              placeholder={isLogin ? "Enter your password" : "At least 6 characters"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            {!isLogin && (
              <small className="form-hint">
                Passwords must be at least 6 characters.
              </small>
            )}
          </div>

          {!isLogin && (
            <div className="form-group">
              <label htmlFor="auth-confirm-pw">Re-enter Password</label>
              <input
                id="auth-confirm-pw"
                type={showPassword ? "text" : "password"}
                placeholder="Confirm password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required={!isLogin}
              />
            </div>
          )}

          {isLogin && (
            <div className="auth-options">
              <label className="remember-me">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                Keep me signed in
              </label>
              <span className="forgot-pw">Secure 256-bit SSL</span>
            </div>
          )}

          <button
            type="submit"
            className="auth-submit-btn"
            disabled={loading}
          >
            {loading ? (
              <span className="auth-spinner">⏳ Connecting to Database...</span>
            ) : isLogin ? (
              "Sign In"
            ) : (
              "Create Account"
            )}
          </button>
        </form>

        {/* Footer info */}
        <div className="auth-footer">
          <p>
            By continuing, you agree to ShopKart's Conditions of Use and Privacy Notice.
          </p>
          <div className="auth-switch-prompt">
            {isLogin ? (
              <span>
                New to ShopKart?{" "}
                <button
                  type="button"
                  className="link-btn"
                  onClick={() => toggleMode("register")}
                >
                  Create an account
                </button>
              </span>
            ) : (
              <span>
                Already have an account?{" "}
                <button
                  type="button"
                  className="link-btn"
                  onClick={() => toggleMode("login")}
                >
                  Sign in
                </button>
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
