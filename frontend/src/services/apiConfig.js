// Dynamically resolve backend host:
// If accessed via localhost -> connects to http://localhost:5000
// If accessed via Wi-Fi IP (e.g. 192.168.0.102) -> connects to http://192.168.0.102:5000
// If VITE_API_URL is set in environment -> uses that URL
const getApiBaseUrl = () => {
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }
  const hostname = typeof window !== "undefined" && window.location.hostname ? window.location.hostname : "localhost";
  return `http://${hostname}:5000/api`;
};

export const API_BASE_URL = getApiBaseUrl();
