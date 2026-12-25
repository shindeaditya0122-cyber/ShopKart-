import { useState } from "react";
import {
  getCart,
  updateCartItem,
  removeCartItem,
} from "../services/cartServices.js";
import { placeOrder } from "../services/orderServices.js";

function CartPage({ cart, setCart, onContinueShopping, onOrderPlaced }) {
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");
  const [showCheckout, setShowCheckout] = useState(false);
  const [shippingAddress, setShippingAddress] = useState("Aditya Shinde, Flat 402, Sunshine Heights, MG Road, Bengaluru, Karnataka - 560001");
  const [paymentMethod, setPaymentMethod] = useState("Cash on Delivery");
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  const total = cart.reduce(
    (sum, item) =>
      sum + Number(item.price) * Number(item.quantity),
    0
  );

  async function changeQuantity(item, amount) {
    const newQuantity = Number(item.quantity) + amount;

    try {
      setError("");
      setBusyId(item.cart_item_id);

      if (newQuantity < 1) {
        await removeCartItem(item.cart_item_id);
      } else {
        await updateCartItem(item.cart_item_id, newQuantity);
      }

      setCart(await getCart());
    } catch (err) {
      setError(err.message || "Could not update cart.");
    } finally {
      setBusyId(null);
    }
  }

  async function removeItem(item) {
    try {
      setError("");
      setBusyId(item.cart_item_id);

      await removeCartItem(item.cart_item_id);
      setCart(await getCart());
    } catch (err) {
      setError(err.message || "Could not remove product.");
    } finally {
      setBusyId(null);
    }
  }

  function handleStartCheckout() {
    if (cart.length === 0) return;
    setShowCheckout(true);
  }

  async function handleConfirmOrder(e) {
    e.preventDefault();
    if (!shippingAddress.trim()) {
      alert("Please provide a shipping address.");
      return;
    }

    setIsPlacingOrder(true);
    try {
      const res = await placeOrder({
        shipping_address: shippingAddress.trim(),
        payment_method: paymentMethod,
      });

      setCart([]);
      setShowCheckout(false);
      alert(`🎉 Order placed successfully! Order #${res.order?.order_number || ""}`);

      if (onOrderPlaced) {
        onOrderPlaced();
      } else if (onContinueShopping) {
        onContinueShopping();
      }
    } catch (err) {
      alert(err.message || "Failed to place order.");
    } finally {
      setIsPlacingOrder(false);
    }
  }

  return (
    <main className="container cart-page">
      <h2>Shopping Cart</h2>

      {error && <p className="cart-error">{error}</p>}

      {cart.length === 0 ? (
        <div className="empty-cart">
          <h3>Your cart is empty 🛒</h3>
          <p>Add some products to get started.</p>
          <button onClick={onContinueShopping}>
            Continue Shopping
          </button>
        </div>
      ) : (
        <div className="cart-layout">
          <section className="cart-items">
            {cart.map((item) => (
              <article
                className="cart-item"
                key={item.cart_item_id}
              >
                <img
                  className="cart-image"
                  src={item.image_url}
                  alt={item.name}
                />

                <div className="cart-details">
                  <h3>{item.name}</h3>

                  <p className="cart-price">
                    ₹{Number(item.price).toLocaleString("en-IN")}
                  </p>

                  <div className="quantity-controls">
                    <div className="qty-counter-group">
                      <button
                        type="button"
                        className="quantity-btn"
                        onClick={() => changeQuantity(item, -1)}
                        disabled={busyId === item.cart_item_id}
                        title="Decrease quantity"
                      >
                        -
                      </button>

                      <span className="quantity-value">
                        {item.quantity}
                      </span>

                      <button
                        type="button"
                        className="quantity-btn"
                        onClick={() => changeQuantity(item, 1)}
                        disabled={busyId === item.cart_item_id}
                        title="Increase quantity"
                      >
                        +
                      </button>
                    </div>

                    <span className="qty-divider">|</span>

                    <button
                      type="button"
                      className="remove-btn"
                      onClick={() => removeItem(item)}
                      disabled={busyId === item.cart_item_id}
                      title="Delete item from cart"
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </section>

          <aside className="cart-summary">
            <h3>Order Summary</h3>

            <div className="summary-row">
              <span>Items ({cart.reduce((t, i) => t + Number(i.quantity || 0), 0)})</span>
              <span>₹{total.toLocaleString("en-IN")}</span>
            </div>

            <div className="summary-row">
              <span>Delivery</span>
              <span style={{ color: "#16a34a", fontWeight: "bold" }}>FREE</span>
            </div>

            <hr />

            <div className="summary-row total-row">
              <strong>Order Total</strong>
              <strong>₹{total.toLocaleString("en-IN")}</strong>
            </div>

            <button
              className="checkout-button"
              onClick={handleStartCheckout}
              disabled={busyId !== null}
            >
              Proceed to Buy ({cart.length} items)
            </button>

            <button
              className="continue-button"
              onClick={onContinueShopping}
            >
              Continue Shopping
            </button>
          </aside>
        </div>
      )}

      {/* Checkout Confirmation Dialog */}
      {showCheckout && (
        <div className="checkout-dialog-overlay" onClick={() => setShowCheckout(false)}>
          <div className="checkout-dialog-card" onClick={(e) => e.stopPropagation()}>
            <div className="dialog-header">
              <h3>🛍️ Complete Your Order</h3>
              <button className="dialog-close" onClick={() => setShowCheckout(false)}>✕</button>
            </div>

            <form onSubmit={handleConfirmOrder} className="checkout-form">
              <div className="form-group">
                <label>Delivery Address:</label>
                <textarea
                  rows={3}
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="Enter full delivery address..."
                  required
                />
              </div>

              <div className="form-group">
                <label>Payment Method:</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                >
                  <option value="Cash on Delivery">Cash on Delivery (Pay at Doorstep)</option>
                  <option value="UPI (Google Pay / PhonePe / Paytm)">UPI (Google Pay / PhonePe / Paytm)</option>
                  <option value="Credit / Debit Card (Visa / Mastercard)">Credit / Debit Card (Visa / Mastercard)</option>
                  <option value="Net Banking">Net Banking</option>
                </select>
              </div>

              <div className="checkout-order-summary-box">
                <div className="summary-line">
                  <span>Order Subtotal:</span>
                  <strong>₹{total.toLocaleString("en-IN")}</strong>
                </div>
                <div className="summary-line">
                  <span>Estimated Delivery:</span>
                  <span>Within 3-4 business days</span>
                </div>
              </div>

              <div className="dialog-actions">
                <button
                  type="button"
                  className="btn-dialog-cancel"
                  onClick={() => setShowCheckout(false)}
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="btn-dialog-submit"
                  disabled={isPlacingOrder}
                >
                  {isPlacingOrder ? "Placing Order..." : `Place Your Order • ₹${total.toLocaleString("en-IN")}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

export default CartPage;
