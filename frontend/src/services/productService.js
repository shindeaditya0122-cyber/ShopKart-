import fallbackProducts from "../data/product";
import { API_BASE_URL } from "./apiConfig";

const BASE_URL = `${API_BASE_URL}/products`;

/**
 * Fetch all products from Hibernate/MySQL backend.
 * Gracefully falls back to local data if the backend is not running yet.
 */
export async function fetchProducts(category = "All", search = "") {
  try {
    const params = new URLSearchParams();
    if (category && category !== "All") {
      params.append("category", category);
    }
    if (search && search.trim() !== "") {
      params.append("search", search.trim());
    }

    const queryString = params.toString() ? `?${params.toString()}` : "";
    const response = await fetch(`${BASE_URL}${queryString}`);

    if (!response.ok) {
      throw new Error(`Server responded with status: ${response.status}`);
    }

    const data = await response.json();
    return { data, isFromBackend: true };
  } catch (error) {
    console.warn("Backend not available, using offline fallback data:", error.message);
    
    // Fallback to local mock data if backend is offline
    const filtered = fallbackProducts.filter((product) => {
      const matchesSearch = product.name.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = category === "All" || product.category === category;
      return matchesSearch && matchesCategory;
    });

    return { data: filtered, isFromBackend: false };
  }
}

/**
 * Fetch distinct categories from backend
 */
export async function fetchCategories() {
  try {
    const response = await fetch(`${BASE_URL}/categories`);
    if (!response.ok) throw new Error("Failed to load categories");
    const categories = await response.json();
    return categories;
  } catch (error) {
    return [
      { category: "Beauty", count: 7 },
      { category: "Books", count: 6 },
      { category: "Electronics", count: 11 },
      { category: "Fashion", count: 8 },
      { category: "Grocery", count: 6 },
      { category: "Home", count: 8 },
      { category: "Mobiles", count: 8 },
      { category: "Sports", count: 7 },
      { category: "Toys", count: 6 },
    ];
  }
}

/**
 * Create a new product in the database
 */
export async function createProduct(product) {
  const response = await fetch(BASE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(product),
  });
  if (!response.ok) throw new Error("Failed to create product");
  return await response.json();
}

/**
 * Fetch a single product by ID from MySQL backend
 */
export async function fetchProductById(id) {
  try {
    const response = await fetch(`${BASE_URL}/${id}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch product #${id}`);
    }
    return await response.json();
  } catch (error) {
    console.warn("Backend unavailable for single product, using fallback:", error.message);
    const found = fallbackProducts.find((p) => p.id === Number(id));
    return found || null;
  }
}
