import { getAuthHeaders } from "./authService";
import { API_BASE_URL } from "./apiConfig";

const CART_URL = `${API_BASE_URL}/cart`;

export async function getCart() {
  const response = await fetch(CART_URL, {
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    throw new Error("Failed to load cart");
  }

  return response.json();
}

export async function addCartItem(productId) {
  const response = await fetch(CART_URL, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ productId }),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to add product");
  }

  return result;
}

export async function removeCartItem(id) {
  const response = await fetch(`${CART_URL}/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to remove product");
  }

  return result;
}

export async function updateCartItem(id, quantity) {
  const response = await fetch(`${CART_URL}/${id}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify({ quantity }),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to update quantity");
  }

  return result;
}

export async function clearCart() {
  const response = await fetch(CART_URL, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    throw new Error("Failed to clear cart");
  }

  return response.json();
}
