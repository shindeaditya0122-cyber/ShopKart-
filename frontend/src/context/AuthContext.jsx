import { createContext, useContext, useState, useEffect } from "react";
import {
  getStoredUser,
  getToken,
  loginUser,
  registerUser,
  logoutUser,
  getProfile,
  DEFAULT_USER,
} from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getStoredUser() || DEFAULT_USER);
  const [token, setToken] = useState(getToken());
  const [loading, setLoading] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState("login"); // "login" | "register"
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  // Validate session on initial app load
  useEffect(() => {
    async function verifySession() {
      const savedToken = getToken();
      if (savedToken) {
        try {
          const freshUser = await getProfile();
          if (freshUser) {
            const lower = (freshUser.name || "").toLowerCase();
            if (
              lower.includes("vema") ||
              lower.includes("verma") ||
              lower === "aditya" ||
              freshUser.email === "demo@shopkart.com"
            ) {
              freshUser.name = "Aditya Shinde";
            }
            setUser(freshUser);
            setToken(savedToken);
          }
        } catch (err) {
          console.warn("Session validation notice:", err.message);
          const stored = getStoredUser();
          setUser(stored || DEFAULT_USER);
        }
      } else {
        const stored = getStoredUser();
        setUser(stored || DEFAULT_USER);
      }
      setLoading(false);
    }

    verifySession();
  }, []);

  const login = async (email, password) => {
    const res = await loginUser(email, password);
    setUser(res.user);
    setToken(res.token);
    setIsAuthModalOpen(false);
    return res;
  };

  const register = async (name, email, password) => {
    const res = await registerUser(name, email, password);
    setUser(res.user);
    setToken(res.token);
    setIsAuthModalOpen(false);
    return res;
  };

  const logout = () => {
    logoutUser();
    setUser(null);
    setToken(null);
    setIsProfileOpen(false);
  };

  const openAuthModal = (mode = "login") => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthModalOpen,
        authModalMode,
        setAuthModalMode,
        openAuthModal,
        closeAuthModal,
        isProfileOpen,
        setIsProfileOpen,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
