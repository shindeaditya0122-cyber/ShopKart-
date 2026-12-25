import { useState, useEffect, useRef } from "react";

const BIG_DEALS_SLIDES = [
  {
    id: 1,
    tag: "⚡ BIG DEALS FESTIVAL",
    discountBadge: "UP TO 60% OFF",
    title: "Big Deals & Offers: Mega Electronics Bonanza",
    subtitle: "Huge price drops on Alexa Smart Devices, Sony Wireless ANC Headphones & Apple AirPods Pro.",
    category: "Electronics",
    bgGradient: "linear-gradient(135deg, #09192f 0%, #172a45 50%, #1e3a5f 100%)",
    accentColor: "#f59e0b",
    featuredProducts: [
      {
        name: "Echo Dot (5th Gen) Alexa",
        price: "₹4,499",
        originalPrice: "₹5,499",
        discount: "18% OFF",
        image: "https://images.unsplash.com/photo-1543512214-318c7553f230?w=300&auto=format&fit=crop&q=80",
      },
      {
        name: "Apple AirPods Pro (2nd Gen)",
        price: "₹18,999",
        originalPrice: "₹24,900",
        discount: "24% OFF",
        image: "https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=300&auto=format&fit=crop&q=80",
      },
      {
        name: "Sony WH-1000XM5 ANC",
        price: "₹26,990",
        originalPrice: "₹34,990",
        discount: "23% OFF",
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&auto=format&fit=crop&q=80",
      },
    ],
  },
  {
    id: 2,
    tag: "🔥 MEGA FLAGSHIP DEALS",
    discountBadge: "SPECIAL FESTIVE OFFER",
    title: "Big Deals & Offers: Flagship 5G Smartphones",
    subtitle: "Upgrade to Apple iPhone 15 & top flagship devices with Instant Bank Discounts and No-Cost EMI.",
    category: "Electronics",
    bgGradient: "linear-gradient(135deg, #200f33 0%, #361856 50%, #4d1c79 100%)",
    accentColor: "#ec4899",
    featuredProducts: [
      {
        name: "Apple iPhone 15 (128 GB)",
        price: "₹71,999",
        originalPrice: "₹79,900",
        discount: "₹7,900 OFF",
        image: "https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=300&auto=format&fit=crop&q=80",
      },
      {
        name: "Fire TV Stick 4K Ultra HD",
        price: "₹3,999",
        originalPrice: "₹5,999",
        discount: "33% OFF",
        image: "https://images.unsplash.com/photo-1593784991095-a205069470b6?w=300&auto=format&fit=crop&q=80",
      },
      {
        name: "Logitech MX Master 3S",
        price: "₹8,995",
        originalPrice: "₹10,995",
        discount: "18% OFF",
        image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=300&auto=format&fit=crop&q=80",
      },
    ],
  },
  {
    id: 3,
    tag: "🎉 FASHION & LIFESTYLE BONANZA",
    discountBadge: "FLAT 50% - 70% OFF",
    title: "Big Deals & Offers: Top Brands Fashion Carnival",
    subtitle: "Exclusive deals on Nike, Levi's, Puma and Titan. Fresh festive styles with hassle-free returns.",
    category: "Fashion",
    bgGradient: "linear-gradient(135deg, #05261d 0%, #0c3e30 50%, #155543 100%)",
    accentColor: "#10b981",
    featuredProducts: [
      {
        name: "Nike Revolution 6 Running",
        price: "₹3,195",
        originalPrice: "₹4,995",
        discount: "36% OFF",
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300&auto=format&fit=crop&q=80",
      },
      {
        name: "Levi's Slim Fit Stretch Jeans",
        price: "₹2,299",
        originalPrice: "₹3,999",
        discount: "42% OFF",
        image: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=300&auto=format&fit=crop&q=80",
      },
      {
        name: "Titan Neo Classic Analog",
        price: "₹4,995",
        originalPrice: "₹7,495",
        discount: "33% OFF",
        image: "https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=300&auto=format&fit=crop&q=80",
      },
    ],
  },
  {
    id: 4,
    tag: "✨ HOME & KITCHEN SUPER DEALS",
    discountBadge: "UP TO 65% OFF",
    title: "Big Deals & Offers: Smart Home & Kitchen Delights",
    subtitle: "Make everyday living effortless with Philips Air Fryers, Induction Cooktops and Smart Vacuums.",
    category: "Home & Kitchen",
    bgGradient: "linear-gradient(135deg, #2e1704 0%, #462205 50%, #633008 100%)",
    accentColor: "#f97316",
    featuredProducts: [
      {
        name: "Philips Digital Air Fryer",
        price: "₹6,999",
        originalPrice: "₹11,995",
        discount: "41% OFF",
        image: "https://images.unsplash.com/photo-1585659722983-3a675dabf23d?w=300&auto=format&fit=crop&q=80",
      },
      {
        name: "Prestige Induction Cooktop",
        price: "₹2,499",
        originalPrice: "₹3,895",
        discount: "35% OFF",
        image: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=300&auto=format&fit=crop&q=80",
      },
      {
        name: "Dyson V8 Cord-Free Vacuum",
        price: "₹28,900",
        originalPrice: "₹39,900",
        discount: "27% OFF",
        image: "https://images.unsplash.com/photo-1558317374-067fb5f30001?w=300&auto=format&fit=crop&q=80",
      },
    ],
  },
];

function Hero({ onCategorySelect }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [timeLeft, setTimeLeft] = useState({ hours: 8, minutes: 42, seconds: 15 });
  const touchStartX = useRef(null);

  // Live countdown timer
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { hours: 12, minutes: 0, seconds: 0 };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Continuous Automatic Slide every 3.5 seconds
  useEffect(() => {
    const slideInterval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % BIG_DEALS_SLIDES.length);
    }, 3500);

    return () => clearInterval(slideInterval);
  }, []);

  const handlePrev = (e) => {
    if (e) e.stopPropagation();
    setCurrentSlide((prev) => (prev - 1 + BIG_DEALS_SLIDES.length) % BIG_DEALS_SLIDES.length);
  };

  const handleNext = (e) => {
    if (e) e.stopPropagation();
    setCurrentSlide((prev) => (prev + 1) % BIG_DEALS_SLIDES.length);
  };

  const scrollToProducts = (cat) => {
    if (onCategorySelect && cat) {
      onCategorySelect(cat);
    }
    const target = document.querySelector("main.container") || document.querySelector(".products-grid");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  // Touch Swipe for Mobile
  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (diff > 50) {
      handleNext();
    } else if (diff < -50) {
      handlePrev();
    }
    touchStartX.current = null;
  };

  return (
    <section
      className="big-deals-slider-section"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      aria-label="Big Deals and Offers Slider"
    >
      {/* Top Animated Progress Bar indicating Auto-slide */}
      <div className="slider-progress-bar">
        <div key={currentSlide} className="slider-progress-fill" />
      </div>

      {/* Horizontal Sliding Track: Slides physically move across the screen */}
      <div
        className="big-deals-carousel-track"
        style={{
          transform: `translateX(-${currentSlide * 100}%)`,
        }}
      >
        {BIG_DEALS_SLIDES.map((slide, index) => (
          <div
            key={slide.id}
            className={`big-deals-slide ${index === currentSlide ? "is-active-slide" : ""}`}
            style={{ background: slide.bgGradient }}
          >
            {/* Ambient Glow */}
            <div
              className="slider-ambient-glow"
              style={{ background: slide.accentColor }}
            />

            <div className="big-deals-content">
              {/* Badges & Timer */}
              <div className="deals-top-row">
                <span className="deals-tag-badge">
                  {slide.tag}
                </span>
                <span
                  className="deals-discount-badge"
                  style={{ borderColor: slide.accentColor, color: slide.accentColor }}
                >
                  {slide.discountBadge}
                </span>
                <div className="deals-timer-pill">
                  ⏱️ Ends In:{" "}
                  <strong>
                    {String(timeLeft.hours).padStart(2, "0")}h :{" "}
                    {String(timeLeft.minutes).padStart(2, "0")}m :{" "}
                    {String(timeLeft.seconds).padStart(2, "0")}s
                  </strong>
                </div>
              </div>

              {/* Title & Description */}
              <h1 className="deals-slide-title">
                {slide.title}
              </h1>
              <p className="deals-slide-subtitle">
                {slide.subtitle}
              </p>

              {/* Action Buttons */}
              <div className="deals-cta-group">
                <button
                  className="deals-primary-btn"
                  onClick={() => scrollToProducts(slide.category)}
                  style={{ backgroundColor: slide.accentColor }}
                >
                  Shop {slide.category} Deals →
                </button>
                <button
                  className="deals-secondary-btn"
                  onClick={() => scrollToProducts("All")}
                >
                  View All Big Deals (4 Offers)
                </button>
              </div>
            </div>

            {/* Featured Product Mini Cards */}
            <div className="deals-featured-cards">
              {slide.featuredProducts.map((prod, pIdx) => (
                <div
                  key={pIdx}
                  className="mini-deal-card"
                  onClick={() => scrollToProducts(slide.category)}
                >
                  <div className="mini-deal-img-wrapper">
                    <img src={prod.image} alt={prod.name} loading="lazy" />
                    <span className="mini-deal-discount">{prod.discount}</span>
                  </div>
                  <div className="mini-deal-info">
                    <h4>{prod.name}</h4>
                    <div className="mini-deal-prices">
                      <span className="mini-deal-price">{prod.price}</span>
                      <span className="mini-deal-original">{prod.originalPrice}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Manual Left / Right Navigation Arrows */}
      <button
        className="slider-arrow arrow-left"
        onClick={handlePrev}
        aria-label="Previous Deal Offer"
      >
        ‹
      </button>
      <button
        className="slider-arrow arrow-right"
        onClick={handleNext}
        aria-label="Next Deal Offer"
      >
        ›
      </button>

      {/* Bottom Indicators with active indicator */}
      <div className="slider-dots-container">
        {BIG_DEALS_SLIDES.map((slide, index) => (
          <button
            key={slide.id}
            className={`slider-dot-btn ${index === currentSlide ? "active" : ""}`}
            onClick={() => setCurrentSlide(index)}
            aria-label={`Go to slide ${index + 1}`}
          >
            <span className="dot-pill-label">Offer {index + 1}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

export default Hero;
