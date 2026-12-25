import { useState } from "react";

const INITIAL_REVIEWS = [
  {
    id: 1,
    author: "Rohit Sharma",
    location: "Pune, Maharashtra",
    date: "14 October 2026",
    rating: 5,
    title: "Exceptional quality and same-day delivery in Pune!",
    comment:
      "Ordered this yesterday morning and received it before evening in Pune! Packaging was completely tamper-proof and the product is 100% genuine with official warranty. The performance and build quality have exceeded my expectations.",
    helpfulCount: 34,
    verified: true,
  },
  {
    id: 2,
    author: "Pooja Mehta",
    location: "Mumbai, Maharashtra",
    date: "10 October 2026",
    rating: 5,
    title: "Best purchase in this category, highly recommended!",
    comment:
      "I was comparing multiple options before buying this, and I am so glad I chose this one. Super comfortable to use, durable finish, and works seamlessly out of the box. Absolutely worth every rupee.",
    helpfulCount: 19,
    verified: true,
  },
  {
    id: 3,
    author: "Vikram Deshmukh",
    location: "Kothrud, Pune",
    date: "04 October 2026",
    rating: 4,
    title: "Great value for money, prompt customer service",
    comment:
      "The product is well-engineered and feels sturdy in hand. I had a quick question regarding setup and the customer support helpline resolved it within two minutes. Good battery/operational life so far.",
    helpfulCount: 12,
    verified: true,
  },
  {
    id: 4,
    author: "Ananya Iyer",
    location: "Bengaluru, Karnataka",
    date: "28 September 2026",
    rating: 5,
    title: "Genuine product with valid manufacturer warranty",
    comment:
      "Registered the serial number on the official manufacturer portal without any issue. Prime delivery was smooth, and product functions flawlessly. Will definitely buy again from ShopKart.",
    helpfulCount: 8,
    verified: true,
  },
];

function ProductDetailsPage({ product, onBack, onAddToCart, onBuyNow }) {
  const [quantity, setQuantity] = useState(1);
  const [addedNotice, setAddedNotice] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  // Reviews state
  const [reviewsList, setReviewsList] = useState(INITIAL_REVIEWS);
  const [helpfulClicked, setHelpfulClicked] = useState({});
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [filterRating, setFilterRating] = useState("all");

  // New review form state
  const [newRating, setNewRating] = useState(5);
  const [newName, setNewName] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [newComment, setNewComment] = useState("");
  const [formSuccess, setFormSuccess] = useState(false);

  if (!product) return null;

  const price = Number(product.price) || 0;
  const oldPrice = Number(product.original_price || product.oldPrice) || 0;
  const rating = Number(product.rating) || 4.5;
  const reviewsCount = Number(product.review_count || product.reviews) || 1200;
  const imageUrl =
    product.image_url ||
    product.image ||
    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80";

  const discount =
    oldPrice > price
      ? Math.round(((oldPrice - price) / oldPrice) * 100)
      : 0;

  const savings = oldPrice > price ? oldPrice - price : 0;
  const isBestSeller = rating >= 4.6;

  const handleAdd = () => {
    for (let i = 0; i < quantity; i++) {
      onAddToCart(product);
    }
    setAddedNotice(true);
    setTimeout(() => setAddedNotice(false), 2500);
  };

  const handleBuy = () => {
    for (let i = 0; i < quantity; i++) {
      onAddToCart(product);
    }
    if (onBuyNow) {
      onBuyNow(product, quantity);
    }
  };

  const handleHelpful = (id) => {
    if (helpfulClicked[id]) return;
    setReviewsList((prev) =>
      prev.map((r) => (r.id === id ? { ...r, helpfulCount: r.helpfulCount + 1 } : r))
    );
    setHelpfulClicked((prev) => ({ ...prev, [id]: true }));
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!newName.trim() || !newTitle.trim() || !newComment.trim()) return;

    const newRev = {
      id: Date.now(),
      author: newName.trim(),
      location: "Pune, India",
      date: "Just now",
      rating: Number(newRating),
      title: newTitle.trim(),
      comment: newComment.trim(),
      helpfulCount: 0,
      verified: true,
    };

    setReviewsList([newRev, ...reviewsList]);
    setNewName("");
    setNewTitle("");
    setNewComment("");
    setNewRating(5);
    setFormSuccess(true);
    setTimeout(() => {
      setFormSuccess(false);
      setShowReviewForm(false);
    }, 1800);
  };

  // Generate category-specific and item-specific technical details
  const brandName = product.name.toLowerCase().includes("bella vita")
    ? "Bella Vita Luxury"
    : product.name.split(" ")[0] || "ShopKart";
  const modelNo = `SK-${(product.id || 1).toString().padStart(4, "0")}`;

  const technicalSpecifications = [
    { label: "Brand", value: brandName },
    { label: "Manufacturer", value: `${brandName} / ShopKart India Pvt Ltd` },
    { label: "Model Number", value: modelNo },
    { label: "Product Name", value: product.name },
    { label: "Category", value: product.category },
    { label: "Stock Status", value: `In Stock (${product.stock || 25} Units Available)` },
    { label: "Customer Rating", value: `${rating.toFixed(1)} out of 5 Stars (${reviewsCount.toLocaleString("en-IN")} global ratings)` },
    { label: "Item Weight", value: "340 Grams (Approx.)" },
    { label: "Product Dimensions", value: "19.5 x 12.8 x 5.2 cm" },
    { label: "Country of Origin", value: "India" },
    { label: "Warranty Description", value: "1 Year Manufacturer Warranty against all defects" },
    { label: "Included Components", value: `${product.name}, Warranty Card, Authenticity Seal & Quick Guide` },
    { label: "Importer / Packer", value: "ShopKart Retail Hub, Rajiv Gandhi Infotech Park, Hinjewadi, Pune - 411057" },
    { label: "Customer Service Hotline", value: "1800-200-KART (Toll-Free 24x7) | support@shopkart.in" },
  ];

  if (product.category === "Electronics" || product.category === "Mobiles") {
    technicalSpecifications.splice(
      5,
      0,
      { label: "Connectivity Technology", value: "Bluetooth 5.3, Dual-Band Wi-Fi & USB-C High Speed" },
      { label: "Battery / Power Source", value: "Rechargeable Lithium-Ion Battery (Fast Charge: 80% in 35 mins)" },
      { label: "Compatible Devices", value: "Android, iOS, Windows, macOS, Smart TVs & Tablets" }
    );
  } else if (product.category === "Fashion") {
    technicalSpecifications.splice(
      5,
      0,
      { label: "Material / Fabric", value: "100% Breathable Organic Cotton (Bio-Washed for Ultra Softness)" },
      { label: "Fit Type", value: "Regular Comfort Fit (True to Indian Standards)" },
      { label: "Care Instructions", value: "Machine Wash Cold, Gentle Cycle, Tumble Dry Low" }
    );
  } else if (product.category === "Beauty") {
    const isPerfume =
      product.name.toLowerCase().includes("perfume") ||
      product.name.toLowerCase().includes("parfum") ||
      product.name.toLowerCase().includes("cologne") ||
      product.name.toLowerCase().includes("oud");
    technicalSpecifications.splice(
      5,
      0,
      {
        label: "Item Form",
        value: isPerfume ? "Liquid Spray (Eau De Parfum / Eau De Cologne)" : "Serum / Cream / Grooming",
      },
      {
        label: "Fragrance Scent",
        value: product.name.toLowerCase().includes("oud")
          ? "Woody & Oriental Spicy Amber Oud"
          : product.name.toLowerCase().includes("rose")
          ? "Damask Rose, Amber & Vanilla Floral"
          : product.name.toLowerCase().includes("aquatic") || product.name.toLowerCase().includes("skai")
          ? "Aquatic & Citrus Bergamot Fresh"
          : product.name.toLowerCase().includes("ceo")
          ? "Woody, Lemon, Lavender & Masculine Vetiver"
          : "Fresh Luxury French Notes",
      },
      { label: "Longevity & Projection", value: "12+ Hours Long-Lasting Intense Scent Projection" },
      { label: "Safety & Standards", value: "IFRA Certified Fragrance, 100% Cruelty-Free, Skin Safe" }
    );
  } else if (product.category === "Home" || product.category === "Grocery") {
    technicalSpecifications.splice(
      5,
      0,
      { label: "Material Quality", value: "Food-Grade Stainless Steel & BPA-Free Certified Polymer" },
      { label: "Special Features", value: "Corrosion Resistant, Ergonomic Handle & Easy to Clean" }
    );
  }

  const filteredReviews =
    filterRating === "all"
      ? reviewsList
      : reviewsList.filter((r) => r.rating === Number(filterRating));

  const highlights = [
    product.description || "High performance genuine product engineered for durability and reliability.",
    "Certified 100% original manufacturer quality with premium materials.",
    "Compatible with standard accessories, plugs, and device ecosystems.",
    "Energy efficient design engineered for daily professional and personal use.",
    "Includes 1-Year manufacturer warranty and 24/7 dedicated customer assistance.",
  ];

  return (
    <div className="product-details-container">
      {/* Breadcrumb & Navigation */}
      <div className="details-breadcrumb">
        <button className="back-btn" onClick={onBack}>
          ← Back to Deals
        </button>
        <span className="crumb-sep">/</span>
        <span className="crumb-category">{product.category}</span>
        <span className="crumb-sep">/</span>
        <span className="crumb-title">{product.name}</span>
      </div>

      {addedNotice && (
        <div className="added-toast">
          ✅ <strong>{quantity}x {product.name}</strong> added to your cart!
        </div>
      )}

      {/* Main Product Showcase */}
      <div className="details-layout">
        {/* LEFT COLUMN: Gallery */}
        <div className="details-gallery">
          <div className="main-image-box">
            {discount > 0 && (
              <span className="details-discount-badge">{discount}% OFF</span>
            )}
            <img
              src={imageUrl}
              alt={product.name}
              className="details-main-img"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src =
                  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80";
              }}
            />
          </div>

          <div className="thumbnail-row">
            <div className="thumb-item active">
              <img src={imageUrl} alt="Thumbnail 1" />
            </div>
            <div className="thumb-item">
              <img src={imageUrl} alt="Thumbnail 2" style={{ filter: "brightness(0.95)" }} />
            </div>
            <div className="thumb-item">
              <img src={imageUrl} alt="Thumbnail 3" style={{ filter: "contrast(1.1)" }} />
            </div>
          </div>
        </div>

        {/* MIDDLE COLUMN: Information & Specs */}
        <div className="details-info">
          {isBestSeller && (
            <div className="bestseller-banner">
              #1 Best Seller in {product.category}
            </div>
          )}

          <h1 className="details-title">{product.name}</h1>
          <p className="details-brand">
            Brand: <span>{brandName} Authorized Official</span>
          </p>

          <div className="details-ratings-row">
            <div className="stars-badge">
              {"★".repeat(Math.floor(rating))}
              {"☆".repeat(5 - Math.floor(rating))}
              <span className="rating-num"> {rating.toFixed(1)}</span>
            </div>
            <span
              className="rating-count"
              onClick={() => {
                setActiveTab("reviews");
                const el = document.getElementById("specs-reviews-anchor");
                if (el) el.scrollIntoView({ behavior: "smooth" });
              }}
              style={{ cursor: "pointer" }}
            >
              {reviewsCount.toLocaleString("en-IN")} ratings
            </span>
            <span className="rating-divider">|</span>
            <span className="bought-badge">1,000+ bought in past month</span>
          </div>

          <hr className="details-divider" />

          {/* Pricing Box */}
          <div className="details-pricing-box">
            {discount > 0 && <span className="limited-deal-tag">Limited time deal</span>}
            <div className="price-main-row">
              {discount > 0 && <span className="discount-percent">-{discount}%</span>}
              <span className="currency-symbol">₹</span>
              <span className="price-big">{price.toLocaleString("en-IN")}</span>
            </div>

            {oldPrice > price && (
              <p className="mrp-row">
                M.R.P.: <del>₹{oldPrice.toLocaleString("en-IN")}</del>
                <span className="saved-amount">
                  {" "}
                  (You save ₹{savings.toLocaleString("en-IN")})
                </span>
              </p>
            )}

            <p className="taxes-note">Inclusive of all taxes</p>
            <p className="emi-note">
              <strong>EMI</strong> starts at ₹{Math.round(price / 6).toLocaleString("en-IN")}
              /month. No Cost EMI available.
            </p>
          </div>

          {/* Offers Grid */}
          <div className="offers-grid">
            <div className="offer-card">
              <strong>Bank Offer</strong>
              <p>Upto ₹1,500 instant discount on Credit Cards</p>
            </div>
            <div className="offer-card">
              <strong>Partner Offers</strong>
              <p>Get GST invoice and save up to 28% on business purchases</p>
            </div>
            <div className="offer-card">
              <strong>No Cost EMI</strong>
              <p>Avail 0% interest on credit cards up to 6 months</p>
            </div>
          </div>

          {/* Services Row */}
          <div className="services-row">
            <div className="service-item">
              <span className="service-icon">🔄</span>
              <span>7 Days Replacement</span>
            </div>
            <div className="service-item">
              <span className="service-icon">🚚</span>
              <span>Free Delivery</span>
            </div>
            <div className="service-item">
              <span className="service-icon">🛡️</span>
              <span>1 Year Warranty</span>
            </div>
            <div className="service-item">
              <span className="service-icon">💵</span>
              <span>Pay on Delivery</span>
            </div>
          </div>

          <hr className="details-divider" />

          {/* Highlights & About This Item */}
          <div className="about-item-section">
            <h3>About this item</h3>
            <ul className="highlights-list">
              {highlights.map((point, index) => (
                <li key={index}>{point}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* RIGHT COLUMN: Buy Box */}
        <div className="details-buybox">
          <div className="buybox-price">
            <span className="currency">₹</span>
            <span className="amount">{price.toLocaleString("en-IN")}</span>
          </div>

          <div className="buybox-delivery">
            <span className="free-tag">FREE Prime Delivery</span> by{" "}
            <strong>Tomorrow, 11 AM</strong>. Order within 4 hrs 15 mins.
          </div>

          <div className="buybox-location">
            📍 Delivering to <strong>Pune 411001</strong> - Central Pune
          </div>

          <div className="stock-status in-stock">
            🟢 In Stock (Ships from ShopKart Fulfilment Hub)
          </div>

          <div className="buybox-seller">
            Sold by <strong>ShopKart Retail Pvt Ltd</strong> and Fullfilled by ShopKart.
          </div>

          <div className="quantity-row">
            <label htmlFor="detail-qty">Quantity:</label>
            <select
              id="detail-qty"
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
            >
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                <option key={num} value={num}>
                  {num}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            className="buybox-btn add-to-cart-btn"
            onClick={handleAdd}
          >
            🛒 Add to Cart
          </button>

          <button
            type="button"
            className="buybox-btn buy-now-btn"
            onClick={handleBuy}
          >
            ⚡ Buy Now
          </button>

          <div className="secure-trans">
            🔒 Secure transaction with 256-bit SSL encryption
          </div>
        </div>
      </div>

      {/* Specifications & Reviews Section */}
      <div className="details-extra-section" id="specs-reviews-anchor">
        <div className="details-tabs">
          <button
            className={`tab-btn ${activeTab === "overview" ? "active" : ""}`}
            onClick={() => setActiveTab("overview")}
          >
            📋 Technical Details
          </button>
          <button
            className={`tab-btn ${activeTab === "reviews" ? "active" : ""}`}
            onClick={() => setActiveTab("reviews")}
          >
            ⭐ Customer Reviews ({reviewsCount.toLocaleString("en-IN")})
          </button>
        </div>

        {/* 1. TECHNICAL DETAILS TAB */}
        {activeTab === "overview" && (
          <div className="specs-table-container">
            <div className="specs-header-info">
              <h3>Technical Details & Specifications</h3>
              <p>Complete official manufacturer specifications for {product.name}</p>
            </div>
            <table className="specs-table">
              <tbody>
                {technicalSpecifications.map((spec, idx) => (
                  <tr key={idx}>
                    <td className="spec-label">{spec.label}</td>
                    <td className="spec-value">{spec.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 2. CUSTOMER REVIEWS TAB */}
        {activeTab === "reviews" && (
          <div className="reviews-container">
            {/* Review Summary Breakdown Box */}
            <div className="reviews-summary-card">
              <div className="rating-overview-left">
                <div className="big-rating-number">{rating.toFixed(1)}</div>
                <div className="review-stars-visual">
                  {"★".repeat(Math.floor(rating))}
                  {"☆".repeat(5 - Math.floor(rating))}
                </div>
                <p className="rating-caption">
                  {rating.toFixed(1)} out of 5 stars
                </p>
                <small className="ratings-total-note">
                  {reviewsCount.toLocaleString("en-IN")} global ratings
                </small>
              </div>

              {/* Star Rating Percent Bars (Amazon Style) */}
              <div className="rating-bars-middle">
                {[
                  { star: 5, pct: 72 },
                  { star: 4, pct: 18 },
                  { star: 3, pct: 6 },
                  { star: 2, pct: 2 },
                  { star: 1, pct: 2 },
                ].map((item) => (
                  <div
                    key={item.star}
                    className="bar-row"
                    onClick={() =>
                      setFilterRating(
                        filterRating === String(item.star) ? "all" : String(item.star)
                      )
                    }
                    title={`Filter by ${item.star} stars (${item.pct}%)`}
                    style={{ cursor: "pointer" }}
                  >
                    <span className="star-level">{item.star} star</span>
                    <div className="bar-track">
                      <div
                        className="bar-fill"
                        style={{ width: `${item.pct}%` }}
                      />
                    </div>
                    <span className="bar-percent">{item.pct}%</span>
                  </div>
                ))}
              </div>

              {/* Review this Product CTA */}
              <div className="write-review-cta-right">
                <h4>Review this product</h4>
                <p>Share your thoughts with other customers across India</p>
                <button
                  type="button"
                  className="write-review-btn"
                  onClick={() => setShowReviewForm(!showReviewForm)}
                >
                  {showReviewForm ? "✕ Cancel Review" : "✍️ Write a Customer Review"}
                </button>
              </div>
            </div>

            {/* Write Review Form */}
            {showReviewForm && (
              <form className="write-review-form" onSubmit={handleReviewSubmit}>
                <h4>Write an Honest Customer Review</h4>
                {formSuccess && (
                  <div className="review-success-msg">
                    ✅ Thank you! Your review has been published.
                  </div>
                )}

                <div className="form-group-rating">
                  <label>Overall Rating:</label>
                  <div className="star-rating-picker">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <span
                        key={star}
                        className={`star-pick ${newRating >= star ? "active" : ""}`}
                        onClick={() => setNewRating(star)}
                      >
                        ★
                      </span>
                    ))}
                    <span className="star-pick-label">{newRating} of 5 Stars</span>
                  </div>
                </div>

                <div className="form-row-2">
                  <div className="form-group">
                    <label>Your Name *</label>
                    <input
                      type="text"
                      placeholder="e.g. Rahul Patil"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Review Headline / Title *</label>
                    <input
                      type="text"
                      placeholder="e.g. Premium quality & fast shipping"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Your Detailed Review *</label>
                  <textarea
                    rows="3"
                    placeholder="What did you like or dislike about this product? How was the delivery?"
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    required
                  />
                </div>

                <button type="submit" className="submit-review-btn">
                  Submit Review
                </button>
              </form>
            )}

            {/* Filter Chips Bar */}
            <div className="review-filters-bar">
              <span className="filter-label">Filter reviews:</span>
              <button
                type="button"
                className={`filter-chip ${filterRating === "all" ? "active" : ""}`}
                onClick={() => setFilterRating("all")}
              >
                All Stars ({reviewsList.length})
              </button>
              <button
                type="button"
                className={`filter-chip ${filterRating === "5" ? "active" : ""}`}
                onClick={() => setFilterRating("5")}
              >
                5 Stars Only
              </button>
              <button
                type="button"
                className={`filter-chip ${filterRating === "4" ? "active" : ""}`}
                onClick={() => setFilterRating("4")}
              >
                4 Stars Only
              </button>
            </div>

            {/* Reviews List */}
            <div className="reviews-list">
              {filteredReviews.length === 0 ? (
                <p className="no-reviews-msg">No reviews match the selected star filter.</p>
              ) : (
                filteredReviews.map((rev) => (
                  <div key={rev.id} className="customer-review-item">
                    <div className="review-author">
                      <div className="author-avatar">
                        {rev.author.charAt(0).toUpperCase()}
                      </div>
                      <div className="author-meta">
                        <strong className="author-name">{rev.author}</strong>
                        {rev.location && (
                          <span className="author-loc">({rev.location})</span>
                        )}
                      </div>
                      {rev.verified && (
                        <span className="verified-badge">✓ Verified Purchase</span>
                      )}
                    </div>

                    <div className="review-rating-row">
                      <span className="review-rating-stars">
                        {"★".repeat(rev.rating)}
                        {"☆".repeat(5 - rev.rating)}
                      </span>
                      <strong className="review-headline">{rev.title}</strong>
                    </div>

                    <div className="review-date-row">
                      <span>Reviewed in India on {rev.date}</span>
                    </div>

                    <p className="review-text">{rev.comment}</p>

                    <div className="review-actions-row">
                      <span className="helpful-note">
                        {rev.helpfulCount > 0
                          ? `${rev.helpfulCount} people found this helpful`
                          : "Be the first to find this helpful"}
                      </span>
                      <button
                        type="button"
                        className={`helpful-btn ${helpfulClicked[rev.id] ? "clicked" : ""}`}
                        onClick={() => handleHelpful(rev.id)}
                        disabled={helpfulClicked[rev.id]}
                      >
                        {helpfulClicked[rev.id] ? "✓ Helpful" : "👍 Helpful"}
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ProductDetailsPage;
