import { useState } from "react";

const LANGUAGES = [
  { code: "EN", name: "English", nativeName: "English" },
  { code: "HI", name: "Hindi", nativeName: "हिन्दी" },
  { code: "MR", name: "Marathi", nativeName: "मराठी" },
];

const GET_TO_KNOW_US_FEATURES = [
  {
    label: "About ShopKart",
    info: {
      title: "About ShopKart India",
      icon: "🏢",
      badge: "Our Story",
      summary: "ShopKart is India's customer-obsessed online marketplace, connecting over 100 million consumers with genuine brands, verified merchants, and local artisans.",
      bullets: [
        "Founded with a mission to deliver convenience and reliability across all Indian PIN codes",
        "Over 10 million products across Electronics, Fashion, Home, and Essentials",
        "Backed by state-of-the-art logistics and automated fulfillment centers in 14+ Indian states"
      ],
      ctaText: "Shop All Deals",
      ctaAction: "scrollToTop"
    }
  },
  {
    label: "Careers",
    info: {
      title: "Careers at ShopKart",
      icon: "💼",
      badge: "We're Hiring",
      summary: "Join thousands of builders, designers, and engineers creating the future of digital retail and logistics technology.",
      bullets: [
        "Open positions across Software Engineering, Supply Chain, AI/ML, and Marketing",
        "World-class hubs in Bengaluru, Hyderabad, Mumbai, and Gurugram",
        "Comprehensive health benefits, parental leave, and continuous learning allowances"
      ],
      ctaText: "Send Resume (careers@shopkart.in)",
      mailTo: "careers@shopkart.in"
    }
  },
  {
    label: "Press Releases",
    info: {
      title: "ShopKart Press & Media Hub",
      icon: "📰",
      badge: "Latest News",
      summary: "Explore official announcements, seasonal sale results, corporate milestones, and technology breakthroughs.",
      bullets: [
        "Great Indian Festive Sale breaks record with 25 million items delivered within 48 hours",
        "ShopKart partners with Indian MSME ministry to empower 50,000 local craftsmen",
        "Deployment of 5,000 additional electric delivery vans across Tier-1 and Tier-2 cities"
      ]
    }
  },
  {
    label: "ShopKart Science & AI",
    info: {
      title: "ShopKart Science & AI Innovation",
      icon: "🔬",
      badge: "Tech & AI",
      summary: "Discover how cutting-edge Machine Learning and robotics power our search, real-time pricing, and package routing.",
      bullets: [
        "AI-driven predictive stocking ensuring same-day dispatch for high-demand goods",
        "Computer vision quality checks verifying product packaging authenticity",
        "Semantic search algorithms understanding queries in multiple regional Indian languages"
      ]
    }
  },
  {
    label: "Sustainability Initiatives",
    info: {
      title: "Sustainability & Green Commerce",
      icon: "🌱",
      badge: "Eco Friendly",
      summary: "Our commitment to 100% single-use plastic-free packaging and renewable energy powered fulfillment hubs.",
      bullets: [
        "100% recyclable, biodegradable corrugated boxes and paper tapes nationwide",
        "Zero-emission delivery target with an all-electric fleet planned by 2030",
        "Solar rooftop installations across 80% of our primary fulfillment warehouses"
      ]
    }
  },
  {
    label: "Investor Relations",
    info: {
      title: "Investor Relations & Governance",
      icon: "📈",
      badge: "Financials",
      summary: "Transparent financial reports, earnings summaries, and high standards of corporate governance.",
      bullets: [
        "Quarterly financial disclosures and annual shareholder reports",
        "Strict regulatory compliance overseen by independent audit committees",
        "Long-term value creation focused on infrastructure and customer satisfaction"
      ]
    }
  }
];

const CONNECT_WITH_US_FEATURES = [
  {
    label: "Facebook",
    icon: "📘",
    externalUrl: "https://www.facebook.com",
    badge: "Community"
  },
  {
    label: "Twitter / X",
    icon: "🐦",
    externalUrl: "https://twitter.com",
    badge: "Updates"
  },
  {
    label: "Instagram",
    icon: "📸",
    externalUrl: "https://www.instagram.com",
    badge: "Deals & Reels"
  },
  {
    label: "YouTube",
    icon: "▶️",
    externalUrl: "https://www.youtube.com",
    badge: "Unboxings"
  },
  {
    label: "LinkedIn",
    icon: "💼",
    externalUrl: "https://www.linkedin.com",
    badge: "Company News"
  },
  {
    label: "Shopper Community Forum",
    icon: "💬",
    info: {
      title: "ShopKart Shopper Community",
      icon: "💬",
      badge: "Discussion",
      summary: "Engage with fellow buyers, share product reviews, ask for verified buyer opinions, and participate in exclusive giveaways.",
      bullets: [
        "Over 500,000 active community members sharing honest reviews and photos",
        "Weekly community contests with ShopKart Gift Cards up for grabs",
        "Direct Q&A with brand representatives and top-tier reviewers"
      ]
    }
  }
];

const MAKE_MONEY_WITH_US_FEATURES = [
  {
    label: "Sell on ShopKart",
    info: {
      title: "Sell on ShopKart India",
      icon: "🏷️",
      badge: "Join 100K+ Sellers",
      summary: "Reach millions of shoppers nationwide with zero upfront listing fees and low marketplace commission rates.",
      bullets: [
        "Fast 10-minute onboarding with GST number and bank account details",
        "Access to ShopKart's nationwide courier network covering 19,000+ PIN codes",
        "Weekly automated payouts directly deposited to your bank account"
      ],
      ctaText: "Register as Seller (sellers@shopkart.in)",
      mailTo: "sellers@shopkart.in"
    }
  },
  {
    label: "Sell under Brand Accelerator",
    info: {
      title: "ShopKart Brand Accelerator",
      icon: "🚀",
      badge: "D2C Growth",
      summary: "Fast-track your emerging direct-to-consumer brand with tailored marketing and priority merchandising placement.",
      bullets: [
        "Dedicated account manager to optimize catalog presentation and ad spend",
        "Prime Day & Festive Sale homepage promotional banners",
        "Detailed consumer trend analytics to forecast demand and expansion"
      ]
    }
  },
  {
    label: "Protect and Build Your Brand",
    info: {
      title: "Brand Registry & IP Protection",
      icon: "🛡️",
      badge: "Official Protection",
      summary: "Ensure authentic representation of your trademarked brand with proactive counterfeit detection and removal tools.",
      bullets: [
        "Automated trademark scanning detecting unauthorized listing duplicates",
        "A+ Rich Media product description tools with high-resolution imagery",
        "Dedicated brand escalation team resolving dispute claims within 24 hours"
      ]
    }
  },
  {
    label: "Become an Affiliate",
    info: {
      title: "ShopKart Associates & Affiliates",
      icon: "🤝",
      badge: "Up to 12% Commission",
      summary: "Monetize your website, YouTube channel, or social media by recommending your favorite products to followers.",
      bullets: [
        "Earn up to 12% in advertising fees across electronics, fashion, and lifestyle",
        "Instant link generator extension to create custom affiliate links in one click",
        "Transparent real-time analytics dashboard tracking clicks, orders, and earnings"
      ],
      ctaText: "Join Affiliate Program",
      mailTo: "affiliates@shopkart.in"
    }
  },
  {
    label: "Fulfilment by ShopKart (FBS)",
    info: {
      title: "Fulfilment by ShopKart (FBS)",
      icon: "📦",
      badge: "Prime Badge",
      summary: "Store your inventory in our state-of-the-art warehouses. We pick, pack, ship, and provide customer support on your behalf.",
      bullets: [
        "Instant Prime badge eligibility for all your listed products",
        "Reduced delivery turnaround times resulting in up to 35% higher sales conversions",
        "Automated return inspection and replacement handling with zero headache"
      ]
    }
  },
  {
    label: "Advertise Your Products",
    info: {
      title: "ShopKart Sponsored Ads",
      icon: "📢",
      badge: "Targeted CPC",
      summary: "Promote your products directly at the top of search results and product detail pages when shoppers are ready to buy.",
      bullets: [
        "Cost-per-click (CPC) bidding model: pay only when an interested buyer clicks",
        "Target precise keywords, competitor product categories, and search terms",
        "Comprehensive campaign manager reporting Return on Ad Spend (ROAS)"
      ]
    }
  }
];

const LET_US_HELP_YOU_FEATURES = [
  {
    label: "Your Account & Orders",
    action: "openOrders",
    badge: "Live Tracking",
    icon: "📦"
  },
  {
    label: "Returns Centre & Refunds",
    action: "openOrders",
    badge: "7-Day Easy",
    icon: "🔄"
  },
  {
    label: "100% Purchase Protection",
    info: {
      title: "100% Purchase Protection Guarantee",
      icon: "🛡️",
      badge: "Safe Shopping",
      summary: "Shop with total peace of mind. Every product purchased on ShopKart is shielded by our buyer protection guarantee.",
      bullets: [
        "Guaranteed genuine products direct from verified brand distributors",
        "Full monetary refund if an item is lost in transit, damaged, or defective",
        "Encrypted 256-bit bank checkout with RBI-authorized payment security"
      ],
      ctaText: "Check My Orders",
      ctaAction: "openOrders"
    }
  },
  {
    label: "COVID-19 & Safe Delivery",
    info: {
      title: "Safe & Contactless Delivery Protocols",
      icon: "🧼",
      badge: "Hygiene Assured",
      summary: "Your health and peace of mind remain our priority with strict warehouse sanitization and contactless doorstep drop-offs.",
      bullets: [
        "Contactless OTP delivery available for all prepaid debit/credit and UPI orders",
        "Daily temperature checks and health screenings for warehouse staff and riders",
        "Clean, sanitized sorting hubs and automated package processing"
      ]
    }
  },
  {
    label: "ShopKart App Download",
    info: {
      title: "Download the ShopKart App",
      icon: "📱",
      badge: "Android & iOS",
      summary: "Unlock app-only flash deals, instant order tracking notifications, and camera visual product search on your phone.",
      bullets: [
        "Real-time push notifications when your package is out for delivery",
        "Visual search: snap a photo of any outfit or gadget to find it instantly",
        "Exclusive App-only coupons and extra cashback on UPI payments"
      ],
      ctaText: "Available on Google Play & App Store"
    }
  },
  {
    label: "Help & 24/7 Customer Care",
    info: {
      title: "ShopKart 24/7 Customer Care",
      icon: "🎧",
      badge: "Always Open",
      summary: "Our dedicated support team is available round the clock to assist you with tracking, order changes, payments, and returns.",
      bullets: [
        "Toll-free 24/7 helpline: 1800-200-KART (Toll-Free India)",
        "Direct email assistance: support@shopkart.in (Average response < 15 mins)",
        "Live order cancellation, refund status tracking, and address updates"
      ],
      ctaText: "Email Support Team (support@shopkart.in)",
      mailTo: "support@shopkart.in"
    }
  }
];

function Footer({ onOpenOrders }) {
  const [selectedLanguage, setSelectedLanguage] = useState("EN");
  const [isLangModalOpen, setIsLangModalOpen] = useState(false);
  const [isCountryModalOpen, setIsCountryModalOpen] = useState(false);
  const [activeModalInfo, setActiveModalInfo] = useState(null);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleFeatureClick = (item) => {
    if (item.action === "openOrders") {
      if (onOpenOrders) onOpenOrders();
      return;
    }

    if (item.externalUrl) {
      window.open(item.externalUrl, "_blank", "noopener,noreferrer");
      return;
    }

    if (item.info) {
      setActiveModalInfo(item.info);
    }
  };

  const currentLang = LANGUAGES.find((l) => l.code === selectedLanguage) || LANGUAGES[0];

  return (
    <footer className="amazon-footer">
      {/* 1. Back to Top Button */}
      <div className="back-to-top" onClick={scrollToTop} role="button" tabIndex={0}>
        <span>Back to top ▲</span>
      </div>

      {/* 2. Main Navigation Links (Amazon Style Multi-Feature Grid) */}
      <div className="footer-links-container">
        {/* Column 1: Get to Know Us */}
        <div className="footer-column">
          <h3>Get to Know Us</h3>
          <ul>
            {GET_TO_KNOW_US_FEATURES.map((item, idx) => (
              <li key={idx}>
                <a
                  href={`#${item.label.toLowerCase().replace(/\s+/g, "-")}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleFeatureClick(item);
                  }}
                  title={item.info?.summary || item.label}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 2: Connect with Us */}
        <div className="footer-column">
          <h3>Connect with Us</h3>
          <ul>
            {CONNECT_WITH_US_FEATURES.map((item, idx) => (
              <li key={idx}>
                <a
                  href={item.externalUrl || "#connect"}
                  onClick={(e) => {
                    if (!item.externalUrl) {
                      e.preventDefault();
                    }
                    handleFeatureClick(item);
                  }}
                  target={item.externalUrl ? "_blank" : undefined}
                  rel={item.externalUrl ? "noopener noreferrer" : undefined}
                  className="footer-social-link"
                >
                  <span className="social-icon-bullet">{item.icon}</span>
                  <span>{item.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 3: Make Money with Us */}
        <div className="footer-column">
          <h3>Make Money with Us</h3>
          <ul>
            {MAKE_MONEY_WITH_US_FEATURES.map((item, idx) => (
              <li key={idx}>
                <a
                  href={`#${item.label.toLowerCase().replace(/\s+/g, "-")}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleFeatureClick(item);
                  }}
                  title={item.info?.summary || item.label}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 4: Let Us Help You */}
        <div className="footer-column">
          <h3>Let Us Help You</h3>
          <ul>
            {LET_US_HELP_YOU_FEATURES.map((item, idx) => (
              <li key={idx}>
                <a
                  href={`#${item.label.toLowerCase().replace(/\s+/g, "-")}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleFeatureClick(item);
                  }}
                  className={item.action === "openOrders" ? "highlight-action-link" : ""}
                  title={item.badge || item.label}
                >
                  {item.icon && <span className="link-icon-bullet">{item.icon}</span>}
                  <span>{item.label}</span>
                  {item.badge && <span className="footer-inline-badge">{item.badge}</span>}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* 3. Language & Country India Section */}
      <div className="footer-locale-bar">
        <div className="footer-logo" onClick={scrollToTop} role="button" tabIndex={0}>
          <span>shop</span>kart
        </div>

        <div className="footer-locale-controls">
          {/* Language Selector Button */}
          <button
            type="button"
            className="locale-btn language-btn"
            onClick={() => setIsLangModalOpen(true)}
            title="Choose a language for shopping"
          >
            <span className="locale-icon">🌐</span>
            <span className="locale-text">{currentLang.nativeName} - {currentLang.code}</span>
            <span className="locale-caret">▾</span>
          </button>

          {/* Country Selector Button - India */}
          <button
            type="button"
            className="locale-btn country-btn"
            onClick={() => setIsCountryModalOpen(true)}
            title="You are shopping on ShopKart India"
          >
            <span className="country-flag">🇮🇳</span>
            <span className="locale-text">India</span>
            <span className="locale-subtext">₹ INR</span>
          </button>
        </div>
      </div>

      {/* 4. Sub-footer with Copyright & Legal Links */}
      <div className="footer-bottom-bar">
        <div className="footer-legal-links">
          <a href="#terms">Conditions of Use & Sale</a>
          <a href="#privacy">Privacy Notice</a>
          <a href="#ads">Interest-Based Ads</a>
        </div>
        <p className="footer-copyright">
          © 1996-2026, ShopKart.com, Inc. or its affiliates • <strong>India (Bharat)</strong>
        </p>
      </div>

      {/* Feature Details Modal (For column links) */}
      {activeModalInfo && (
        <div className="locale-modal-overlay" onClick={() => setActiveModalInfo(null)}>
          <div className="locale-modal-card footer-detail-modal" onClick={(e) => e.stopPropagation()}>
            <div className="locale-modal-header">
              <div className="feature-modal-heading">
                <span className="feature-modal-icon">{activeModalInfo.icon || "ℹ️"}</span>
                <div>
                  <h3>{activeModalInfo.title}</h3>
                  {activeModalInfo.badge && <span className="feature-modal-pill">{activeModalInfo.badge}</span>}
                </div>
              </div>
              <button
                className="locale-close-btn"
                onClick={() => setActiveModalInfo(null)}
              >
                ✕
              </button>
            </div>

            <p className="feature-modal-desc">{activeModalInfo.summary}</p>

            {activeModalInfo.bullets && activeModalInfo.bullets.length > 0 && (
              <div className="feature-highlights-box">
                <h4>✨ Key Highlights:</h4>
                <ul>
                  {activeModalInfo.bullets.map((bullet, bIdx) => (
                    <li key={bIdx}>
                      <span className="bullet-check">✓</span>
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="locale-modal-footer footer-modal-buttons">
              {activeModalInfo.mailTo && (
                <a
                  href={`mailto:${activeModalInfo.mailTo}`}
                  className="footer-cta-btn primary"
                  onClick={() => setActiveModalInfo(null)}
                >
                  ✉️ {activeModalInfo.ctaText || "Send Email"}
                </a>
              )}

              {activeModalInfo.ctaAction === "openOrders" && (
                <button
                  className="footer-cta-btn primary"
                  onClick={() => {
                    setActiveModalInfo(null);
                    if (onOpenOrders) onOpenOrders();
                  }}
                >
                  📦 {activeModalInfo.ctaText || "View Orders"}
                </button>
              )}

              {activeModalInfo.ctaAction === "scrollToTop" && (
                <button
                  className="footer-cta-btn primary"
                  onClick={() => {
                    setActiveModalInfo(null);
                    scrollToTop();
                  }}
                >
                  🛍️ {activeModalInfo.ctaText || "Explore Deals"}
                </button>
              )}

              <button
                className="locale-done-btn"
                onClick={() => setActiveModalInfo(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Language Selection Modal */}
      {isLangModalOpen && (
        <div className="locale-modal-overlay" onClick={() => setIsLangModalOpen(false)}>
          <div className="locale-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="locale-modal-header">
              <h3>🌐 Language Settings</h3>
              <button
                className="locale-close-btn"
                onClick={() => setIsLangModalOpen(false)}
              >
                ✕
              </button>
            </div>
            <p className="locale-modal-desc">
              Select your preferred language for browsing, shopping, and notifications in India:
            </p>

            <div className="lang-options-grid">
              {LANGUAGES.map((lang) => (
                <label
                  key={lang.code}
                  className={`lang-option-card ${selectedLanguage === lang.code ? "selected" : ""}`}
                >
                  <input
                    type="radio"
                    name="language"
                    value={lang.code}
                    checked={selectedLanguage === lang.code}
                    onChange={() => {
                      setSelectedLanguage(lang.code);
                      setIsLangModalOpen(false);
                    }}
                  />
                  <div className="lang-info">
                    <strong>{lang.nativeName}</strong>
                    <small>{lang.name} - {lang.code}</small>
                  </div>
                </label>
              ))}
            </div>

            <div className="locale-modal-footer">
              <button
                className="locale-done-btn"
                onClick={() => setIsLangModalOpen(false)}
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Country Selection Modal (India) */}
      {isCountryModalOpen && (
        <div className="locale-modal-overlay" onClick={() => setIsCountryModalOpen(false)}>
          <div className="locale-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="locale-modal-header">
              <h3>🇮🇳 Country / Region: India</h3>
              <button
                className="locale-close-btn"
                onClick={() => setIsCountryModalOpen(false)}
              >
                ✕
              </button>
            </div>

            <div className="country-info-box">
              <div className="country-hero-badge">
                <span className="big-flag">🇮🇳</span>
                <div>
                  <h4>ShopKart India</h4>
                  <p>Serving across 28 states & 8 Union Territories</p>
                </div>
              </div>

              <div className="country-details-list">
                <div className="detail-row">
                  <span className="detail-label">Country:</span>
                  <span className="detail-value">India (IN)</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Default Currency:</span>
                  <span className="detail-value">₹ INR (Indian Rupee)</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Delivery Network:</span>
                  <span className="detail-value">Fast Prime Delivery across all PIN codes</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Supported Payments:</span>
                  <span className="detail-value">UPI, RuPay, Visa, Mastercard, Net Banking & Cash on Delivery</span>
                </div>
              </div>
            </div>

            <div className="locale-modal-footer">
              <button
                className="locale-done-btn"
                onClick={() => setIsCountryModalOpen(false)}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
}

export default Footer;
