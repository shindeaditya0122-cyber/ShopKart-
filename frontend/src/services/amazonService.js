import { API_BASE_URL } from "./apiConfig";

const AMAZON_API_URL = `${API_BASE_URL}/amazon`;

/**
 * Search Amazon products via Backend Amazon API
 */
export async function searchAmazonProducts(query = "", category = "All", options = {}) {
  const params = new URLSearchParams();
  if (query) params.append("q", query);
  if (category && category !== "All") params.append("category", category);
  if (options.minPrice) params.append("minPrice", options.minPrice);
  if (options.maxPrice) params.append("maxPrice", options.maxPrice);
  if (options.sortBy) params.append("sortBy", options.sortBy);

  const response = await fetch(`${AMAZON_API_URL}/search?${params.toString()}`);
  if (!response.ok) {
    throw new Error("Failed to fetch products from Amazon API");
  }
  return await response.json();
}

/**
 * Fetch Amazon Lightning Deals
 */
export async function fetchAmazonDeals() {
  const response = await fetch(`${AMAZON_API_URL}/deals`);
  if (!response.ok) {
    throw new Error("Failed to fetch Amazon deals");
  }
  return await response.json();
}

/**
 * Fetch product by Amazon ASIN
 */
export async function fetchAmazonProductByAsin(asin) {
  const response = await fetch(`${AMAZON_API_URL}/product/${asin}`);
  if (!response.ok) {
    throw new Error(`Amazon product with ASIN ${asin} not found`);
  }
  return await response.json();
}

/**
 * Import an Amazon product into MySQL store database
 */
export async function importAmazonProduct(productData) {
  const response = await fetch(`${AMAZON_API_URL}/import`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(productData),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Failed to import Amazon product");
  }
  return data;
}

/**
 * Get Amazon API status
 */
export async function getAmazonApiStatus() {
  const response = await fetch(`${AMAZON_API_URL}/status`);
  if (!response.ok) {
    throw new Error("Amazon API service unreachable");
  }
  return await response.json();
}
