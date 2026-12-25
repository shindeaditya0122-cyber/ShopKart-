import { API_BASE_URL } from "./apiConfig";

const BASE_URL = `${API_BASE_URL}/orders`;

function getAuthHeaders() {
  const token = localStorage.getItem("shopkart_token");
  const headers = { "Content-Type": "application/json" };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
}

/**
 * Fetch all orders for current user
 */
export async function getOrders() {
  const res = await fetch(BASE_URL, {
    headers: getAuthHeaders(),
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.message || "Failed to fetch orders");
  }
  const data = await res.json();
  return data.orders || [];
}

/**
 * Fetch single order details
 */
export async function getOrderById(id) {
  const res = await fetch(`${BASE_URL}/${id}`, {
    headers: getAuthHeaders(),
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.message || "Failed to fetch order details");
  }
  const data = await res.json();
  return data.order;
}

/**
 * Place a new order
 */
export async function placeOrder({ shipping_address, payment_method, items }) {
  const res = await fetch(BASE_URL, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({
      shipping_address,
      payment_method,
      items,
    }),
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.message || "Failed to place order");
  }
  return await res.json();
}

/**
 * Cancel an order
 */
export async function cancelOrder(orderId) {
  const res = await fetch(`${BASE_URL}/${orderId}/cancel`, {
    method: "POST",
    headers: getAuthHeaders(),
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.message || "Failed to cancel order");
  }
  return await res.json();
}

/**
 * Submit a return request
 */
export async function submitReturn({ order_id, order_item_id, reason, comments }) {
  const res = await fetch(`${BASE_URL}/returns`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({
      order_id,
      order_item_id,
      reason,
      comments,
    }),
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.message || "Failed to submit return");
  }
  return await res.json();
}

/**
 * Fetch all return requests
 */
export async function getReturns() {
  const res = await fetch(`${BASE_URL}/returns/all`, {
    headers: getAuthHeaders(),
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.message || "Failed to fetch returns");
  }
  const data = await res.json();
  return data.returns || [];
}
