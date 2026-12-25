function ProductCard({ product, addToCart, onProductClick }) {
  const price = Number(product.price) || 0;
  const oldPrice = Number(product.original_price || product.oldPrice) || 0;
  const rating = Number(product.rating) || 0;
  const reviews = Number(product.review_count || product.reviews) || 0;
  const imageUrl = product.image_url || product.image || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80";

  const discount =
    oldPrice > price
      ? Math.round(((oldPrice - price) / oldPrice) * 100)
      : 0;

  const isBestSeller = rating >= 4.6;

  const handleCardClick = (e) => {
    // If clicking add to cart button or wishlist, don't open details
    if (e.target.closest(".add-cart") || e.target.closest(".wishlist")) {
      return;
    }
    if (onProductClick) {
      onProductClick(product);
    }
  };

  return (
    <div
      className="product-card clickable-card"
      onClick={handleCardClick}
      title="Click to view product details"
    >
      {discount > 0 && (
        <div className="discount">{discount}% OFF</div>
      )}

      {isBestSeller && (
        <div className="best-seller-tag">#1 Best Seller</div>
      )}

      <div
        className="wishlist"
        title="Add to Wishlist"
        onClick={(e) => {
          e.stopPropagation();
          alert(`Added ${product.name} to your Wishlist!`);
        }}
      >
        ♡
      </div>

      <div className="product-img-wrapper">
        <img
          src={imageUrl}
          alt={product.name}
          loading="lazy"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80";
          }}
        />
      </div>

      <div className="product-info">
        <span className="category">{product.category}</span>

        <h3 title={product.name}>{product.name}</h3>

        <div className="rating">
          <span className="stars">⭐ {rating.toFixed(1)}</span>
          <span className="review-count"> ({reviews.toLocaleString("en-IN")})</span>
        </div>

        <div className="price">
          <strong>
            ₹{price.toLocaleString("en-IN")}
          </strong>

          {oldPrice > price && (
            <del>
              ₹{oldPrice.toLocaleString("en-IN")}
            </del>
          )}
        </div>

        <p className="delivery">
          <span className="prime-badge">✓prime</span> FREE Delivery Tomorrow
        </p>

        <button
          className="add-cart"
          onClick={(e) => {
            e.stopPropagation();
            addToCart(product);
          }}
        >
          Add to Cart
        </button>
      </div>
    </div>
  );
}

export default ProductCard;
