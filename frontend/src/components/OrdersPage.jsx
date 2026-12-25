import { useState, useEffect } from "react";
import { getOrders, cancelOrder, submitReturn, getReturns } from "../services/orderServices";
import { addCartItem, getCart } from "../services/cartServices";

function OrdersPage({ isOpen, onClose, setCart, onContinueShopping }) {
  const [activeTab, setActiveTab] = useState("orders"); // "orders" | "returns"
  const [orders, setOrders] = useState([]);
  const [returns, setReturns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  // Return Modal State
  const [returnModalOpen, setReturnModalOpen] = useState(false);
  const [selectedOrderForReturn, setSelectedOrderForReturn] = useState(null);
  const [selectedItemForReturn, setSelectedItemForReturn] = useState(null);
  const [returnReason, setReturnReason] = useState("Performance or quality not adequate");
  const [returnComments, setReturnComments] = useState("");
  const [submittingReturn, setSubmittingReturn] = useState(false);

  // Tracking Modal State
  const [trackingModalOpen, setTrackingModalOpen] = useState(false);
  const [selectedOrderForTracking, setSelectedOrderForTracking] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [ordersData, returnsData] = await Promise.all([
        getOrders(),
        getReturns(),
      ]);
      setOrders(ordersData);
      setReturns(returnsData);
    } catch (err) {
      console.error("Failed to load orders/returns:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadData();
    }
  }, [isOpen]);

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm("Are you sure you want to cancel this order?")) return;
    try {
      await cancelOrder(orderId);
      setStatusMessage("Order cancelled successfully.");
      loadData();
      setTimeout(() => setStatusMessage(""), 4000);
    } catch (err) {
      alert(err.message || "Could not cancel order.");
    }
  };

  const handleOpenReturnModal = (order, item) => {
    setSelectedOrderForReturn(order);
    setSelectedItemForReturn(item);
    setReturnReason("Performance or quality not adequate");
    setReturnComments("");
    setReturnModalOpen(true);
  };

  const handleSubmitReturn = async (e) => {
    e.preventDefault();
    if (!selectedOrderForReturn) return;

    setSubmittingReturn(true);
    try {
      await submitReturn({
        order_id: selectedOrderForReturn.id,
        order_item_id: selectedItemForReturn ? selectedItemForReturn.id : null,
        reason: returnReason,
        comments: returnComments,
      });

      setReturnModalOpen(false);
      setStatusMessage("🎉 Return request submitted! Pickup has been scheduled.");
      setActiveTab("returns");
      await loadData();
      setTimeout(() => setStatusMessage(""), 5000);
    } catch (err) {
      alert(err.message || "Failed to submit return request.");
    } finally {
      setSubmittingReturn(false);
    }
  };

  const handleBuyAgain = async (item) => {
    try {
      await addCartItem(item.product_id);
      if (setCart) {
        const updated = await getCart();
        setCart(updated);
      }
      alert(`🛒 ${item.product_name} added to cart!`);
    } catch (err) {
      alert(err.message || "Could not add item to cart.");
    }
  };

  const handleTrackPackage = (order) => {
    setSelectedOrderForTracking(order);
    setTrackingModalOpen(true);
  };

  if (!isOpen) return null;

  // Filter orders by search term
  const filteredOrders = orders.filter((o) => {
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    const matchNumber = o.order_number?.toLowerCase().includes(term);
    const matchItem = o.items?.some((i) => i.product_name?.toLowerCase().includes(term));
    return matchNumber || matchItem;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case "DELIVERED":
        return <span className="order-badge badge-delivered">✓ Delivered</span>;
      case "SHIPPED":
        return <span className="order-badge badge-shipped">🚚 Shipped</span>;
      case "CONFIRMED":
        return <span className="order-badge badge-confirmed">📦 Confirmed</span>;
      case "CANCELLED":
        return <span className="order-badge badge-cancelled">✕ Cancelled</span>;
      case "RETURNED":
        return <span className="order-badge badge-returned">↩ Returned</span>;
      default:
        return <span className="order-badge">{status}</span>;
    }
  };

  const getReturnStatusBadge = (status) => {
    switch (status) {
      case "PICKUP_SCHEDULED":
        return <span className="order-badge badge-shipped">🚚 Pickup Scheduled</span>;
      case "REFUNDED":
        return <span className="order-badge badge-delivered">✓ Refunded</span>;
      case "APPROVED":
        return <span className="order-badge badge-confirmed">✓ Approved</span>;
      case "REQUESTED":
        return <span className="order-badge badge-confirmed">⌛ Under Review</span>;
      case "REJECTED":
        return <span className="order-badge badge-cancelled">✕ Rejected</span>;
      default:
        return <span className="order-badge">{status}</span>;
    }
  };

  return (
    <div className="orders-page-overlay" onClick={onClose}>
      <div className="orders-page-modal" onClick={(e) => e.stopPropagation()}>
        {/* Modal Top Header */}
        <div className="orders-modal-header">
          <div className="orders-header-title">
            <span className="orders-icon">📦</span>
            <div>
              <h2>Your Returns & Orders</h2>
              <p>Track shipments, manage past purchases, and initiate returns</p>
            </div>
          </div>
          <button className="orders-close-btn" onClick={onClose} title="Close">
            ✕
          </button>
        </div>

        {/* Global Toast Alert */}
        {statusMessage && (
          <div className="orders-toast-message">
            {statusMessage}
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="orders-tabs-bar">
          <button
            className={`orders-tab-btn ${activeTab === "orders" ? "active" : ""}`}
            onClick={() => setActiveTab("orders")}
          >
            <span>Orders ({orders.length})</span>
          </button>
          <button
            className={`orders-tab-btn ${activeTab === "returns" ? "active" : ""}`}
            onClick={() => setActiveTab("returns")}
          >
            <span>Returns & Refunds ({returns.length})</span>
          </button>
        </div>

        {/* Search Bar for Orders */}
        <div className="orders-search-filter">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search all orders by item name or order ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button className="clear-filter-btn" onClick={() => setSearchTerm("")}>
              ✕
            </button>
          )}
        </div>

        {/* Modal Content Body */}
        <div className="orders-modal-content">
          {loading ? (
            <div className="orders-loading-state">
              <div className="spinner"></div>
              <p>Loading your orders & returns from database...</p>
            </div>
          ) : activeTab === "orders" ? (
            /* ================= ORDERS TAB ================= */
            filteredOrders.length === 0 ? (
              <div className="orders-empty-state">
                <span className="empty-icon">📭</span>
                <h3>No Orders Found</h3>
                <p>
                  {searchTerm
                    ? `No orders matching "${searchTerm}"`
                    : "You haven't placed any orders yet."}
                </p>
                {onContinueShopping && (
                  <button
                    className="shop-now-btn"
                    onClick={() => {
                      onClose();
                      onContinueShopping();
                    }}
                  >
                    Start Shopping Now
                  </button>
                )}
              </div>
            ) : (
              <div className="orders-cards-list">
                {filteredOrders.map((order) => {
                  const orderDate = new Date(order.created_at).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  });
                  const deliveryDate = order.delivery_date
                    ? new Date(order.delivery_date).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })
                    : "Within 3-4 days";

                  const canCancel = order.status === "CONFIRMED" || order.status === "PENDING";
                  const canReturn = order.status === "DELIVERED";

                  return (
                    <div key={order.id} className="order-card-box">
                      {/* Order Card Top Ribbon */}
                      <div className="order-card-ribbon">
                        <div className="ribbon-col">
                          <small>ORDER PLACED</small>
                          <span>{orderDate}</span>
                        </div>
                        <div className="ribbon-col">
                          <small>TOTAL</small>
                          <strong className="order-total-price">₹{Number(order.total_amount).toLocaleString("en-IN")}</strong>
                        </div>
                        <div className="ribbon-col ribbon-ship-to">
                          <small>SHIP TO</small>
                          <span title={order.shipping_address}>
                            {order.shipping_address?.split(",")[0] || "Delivery Address"} ▾
                          </span>
                        </div>
                        <div className="ribbon-col ribbon-order-num">
                          <small>ORDER # {order.order_number}</small>
                          <span className="pay-method-badge">{order.payment_method}</span>
                        </div>
                      </div>

                      {/* Order Status & Items Body */}
                      <div className="order-card-body">
                        <div className="order-status-headline">
                          <div className="status-flex">
                            {getStatusBadge(order.status)}
                            <span className="delivery-timing-text">
                              {order.status === "DELIVERED"
                                ? `Delivered on ${deliveryDate}`
                                : order.status === "CANCELLED"
                                ? "This order was cancelled."
                                : `Arriving by ${deliveryDate}`}
                            </span>
                          </div>
                        </div>

                        {/* List of Products in this Order */}
                        <div className="order-items-grid">
                          {order.items?.map((item) => {
                            // Check if this item has an active return
                            const itemReturn = order.returns?.find((r) => r.order_item_id === item.id);

                            return (
                              <div key={item.id} className="order-item-entry">
                                <img
                                  src={item.product_image || "https://placehold.co/100x100?text=Product"}
                                  alt={item.product_name}
                                  className="order-item-thumb"
                                />
                                <div className="order-item-info">
                                  <h4 className="item-title">{item.product_name}</h4>
                                  <div className="item-meta-row">
                                    <span className="item-price-tag">₹{Number(item.price).toLocaleString("en-IN")}</span>
                                    <span className="item-qty-tag">Qty: {item.quantity}</span>
                                  </div>

                                  {itemReturn && (
                                    <div className="item-return-notice">
                                      ↩ Return Request: {getReturnStatusBadge(itemReturn.status)}
                                    </div>
                                  )}
                                </div>

                                <div className="order-item-actions">
                                  <button
                                    className="btn-item-action btn-buy-again"
                                    onClick={() => handleBuyAgain(item)}
                                  >
                                    🛒 Buy Again
                                  </button>

                                  {canReturn && !itemReturn && (
                                    <button
                                      className="btn-item-action btn-return-item"
                                      onClick={() => handleOpenReturnModal(order, item)}
                                    >
                                      ↩ Return or Replace
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {/* Order Footer Actions */}
                        <div className="order-card-footer">
                          <button
                            className="order-footer-btn"
                            onClick={() => handleTrackPackage(order)}
                          >
                            📍 Track Package
                          </button>

                          {canCancel && (
                            <button
                              className="order-footer-btn btn-cancel-order"
                              onClick={() => handleCancelOrder(order.id)}
                            >
                              Cancel Order
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          ) : (
            /* ================= RETURNS TAB ================= */
            returns.length === 0 ? (
              <div className="orders-empty-state">
                <span className="empty-icon">🔄</span>
                <h3>No Return Requests</h3>
                <p>You have not requested any returns yet. Eligible items can be returned within 10 days of delivery.</p>
              </div>
            ) : (
              <div className="returns-list-container">
                {returns.map((ret) => {
                  const returnDate = new Date(ret.created_at).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  });
                  const pickupDate = ret.pickup_date
                    ? new Date(ret.pickup_date).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })
                    : "Scheduled soon";

                  return (
                    <div key={ret.id} className="return-card-box">
                      <div className="return-card-header">
                        <div>
                          <strong>RETURN # {ret.return_number}</strong>
                          <span className="return-order-ref">For Order #{ret.order_number}</span>
                        </div>
                        {getReturnStatusBadge(ret.status)}
                      </div>

                      <div className="return-card-body">
                        <div className="return-item-summary">
                          {ret.product_image && (
                            <img
                              src={ret.product_image}
                              alt={ret.product_name}
                              className="return-item-thumb"
                            />
                          )}
                          <div className="return-details-col">
                            <h4>{ret.product_name || "Returned Item"}</h4>
                            <div className="return-reason-box">
                              <span className="reason-label">Reason:</span>
                              <strong>{ret.reason}</strong>
                            </div>
                            {ret.comments && (
                              <p className="return-user-comment">&quot;{ret.comments}&quot;</p>
                            )}
                          </div>
                        </div>

                        <div className="return-meta-box">
                          <div className="meta-pair">
                            <small>Refund Amount:</small>
                            <span className="refund-amount-text">₹{Number(ret.refund_amount).toLocaleString("en-IN")}</span>
                          </div>
                          <div className="meta-pair">
                            <small>Refund Mode:</small>
                            <span>{ret.refund_method || "Original Payment Method"}</span>
                          </div>
                          <div className="meta-pair">
                            <small>Pickup Date:</small>
                            <span>{pickupDate}</span>
                          </div>
                          <div className="meta-pair">
                            <small>Initiated On:</small>
                            <span>{returnDate}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          )}
        </div>

        {/* ================= INITIATE RETURN MODAL DIALOG ================= */}
        {returnModalOpen && (
          <div className="return-dialog-overlay" onClick={() => setReturnModalOpen(false)}>
            <div className="return-dialog-card" onClick={(e) => e.stopPropagation()}>
              <div className="dialog-header">
                <h3>↩ Return or Replace Item</h3>
                <button className="dialog-close" onClick={() => setReturnModalOpen(false)}>
                  ✕
                </button>
              </div>

              <form onSubmit={handleSubmitReturn} className="return-form">
                {selectedItemForReturn && (
                  <div className="dialog-product-preview">
                    <img
                      src={selectedItemForReturn.product_image}
                      alt={selectedItemForReturn.product_name}
                    />
                    <div>
                      <strong>{selectedItemForReturn.product_name}</strong>
                      <p>Refund Amount: <span>₹{Number(selectedItemForReturn.price * (selectedItemForReturn.quantity || 1)).toLocaleString("en-IN")}</span></p>
                    </div>
                  </div>
                )}

                <div className="form-group">
                  <label>Why are you returning this item?</label>
                  <select
                    value={returnReason}
                    onChange={(e) => setReturnReason(e.target.value)}
                    required
                  >
                    <option value="Performance or quality not adequate">Performance or quality not adequate</option>
                    <option value="Defective or does not work">Defective or does not work</option>
                    <option value="Item arrived damaged">Item arrived damaged</option>
                    <option value="Wrong item was sent">Wrong item was sent</option>
                    <option value="Item not as described on website">Item not as described on website</option>
                    <option value="No longer needed / Changed mind">No longer needed / Changed mind</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Additional Comments or Details:</label>
                  <textarea
                    rows={3}
                    placeholder="Describe the issue so our returns team can process your refund quickly..."
                    value={returnComments}
                    onChange={(e) => setReturnComments(e.target.value)}
                  />
                </div>

                <div className="dialog-return-pickup-notice">
                  📍 A delivery executive will pick up the package from your delivery address within 48 hours. Your refund will be credited directly to your original payment method.
                </div>

                <div className="dialog-actions">
                  <button
                    type="button"
                    className="btn-dialog-cancel"
                    onClick={() => setReturnModalOpen(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-dialog-submit"
                    disabled={submittingReturn}
                  >
                    {submittingReturn ? "Submitting..." : "Confirm Return Request"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ================= TRACK PACKAGE MODAL ================= */}
        {trackingModalOpen && selectedOrderForTracking && (
          <div className="tracking-dialog-overlay" onClick={() => setTrackingModalOpen(false)}>
            <div className="tracking-dialog-card" onClick={(e) => e.stopPropagation()}>
              <div className="dialog-header">
                <h3>📍 Shipment Tracking - {selectedOrderForTracking.order_number}</h3>
                <button className="dialog-close" onClick={() => setTrackingModalOpen(false)}>
                  ✕
                </button>
              </div>

              <div className="tracking-stepper">
                <div className="tracking-step completed">
                  <div className="step-circle">✓</div>
                  <div className="step-label">
                    <strong>Order Confirmed</strong>
                    <small>{new Date(selectedOrderForTracking.created_at).toLocaleDateString("en-IN")}</small>
                  </div>
                </div>

                <div className={`tracking-step ${selectedOrderForTracking.status !== "CONFIRMED" ? "completed" : "active"}`}>
                  <div className="step-circle">{selectedOrderForTracking.status !== "CONFIRMED" ? "✓" : "2"}</div>
                  <div className="step-label">
                    <strong>Shipped via Blue Dart</strong>
                    <small>Tracking ID: BD9842104IN</small>
                  </div>
                </div>

                <div className={`tracking-step ${selectedOrderForTracking.status === "DELIVERED" ? "completed" : selectedOrderForTracking.status === "OUT_FOR_DELIVERY" ? "active" : ""}`}>
                  <div className="step-circle">{selectedOrderForTracking.status === "DELIVERED" ? "✓" : "3"}</div>
                  <div className="step-label">
                    <strong>Out for Delivery</strong>
                    <small>Local Delivery Center</small>
                  </div>
                </div>

                <div className={`tracking-step ${selectedOrderForTracking.status === "DELIVERED" ? "completed" : ""}`}>
                  <div className="step-circle">{selectedOrderForTracking.status === "DELIVERED" ? "✓" : "4"}</div>
                  <div className="step-label">
                    <strong>Delivered</strong>
                    <small>{selectedOrderForTracking.delivery_date ? new Date(selectedOrderForTracking.delivery_date).toLocaleDateString("en-IN") : "Pending"}</small>
                  </div>
                </div>
              </div>

              <div className="tracking-ship-address">
                <strong>Delivery Address:</strong>
                <p>{selectedOrderForTracking.shipping_address}</p>
              </div>

              <button className="btn-tracking-done" onClick={() => setTrackingModalOpen(false)}>
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default OrdersPage;
