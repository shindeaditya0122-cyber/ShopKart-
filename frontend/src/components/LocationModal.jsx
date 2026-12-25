import { useState } from "react";

const PUNE_LOCALITIES = [
  {
    name: "Central Pune (Camp / Station)",
    pincode: "411001",
    area: "Central Pune",
    city: "Pune",
    state: "Maharashtra",
    lat: 18.5204,
    lon: 73.8567,
    speed: "⚡ Same-Day Delivery"
  },
  {
    name: "Shivaji Nagar / FC Road",
    pincode: "411005",
    area: "Shivaji Nagar",
    city: "Pune",
    state: "Maharashtra",
    lat: 18.5314,
    lon: 73.8446,
    speed: "⚡ Same-Day Delivery"
  },
  {
    name: "Hinjewadi (Infotech Park)",
    pincode: "411057",
    area: "Hinjewadi",
    city: "Pune",
    state: "Maharashtra",
    lat: 18.5913,
    lon: 73.7389,
    speed: "📦 Next-Day Prime"
  },
  {
    name: "Kothrud / Paud Road",
    pincode: "411038",
    area: "Kothrud",
    city: "Pune",
    state: "Maharashtra",
    lat: 18.5074,
    lon: 73.8077,
    speed: "⚡ Same-Day Delivery"
  },
  {
    name: "Viman Nagar / Airport",
    pincode: "411014",
    area: "Viman Nagar",
    city: "Pune",
    state: "Maharashtra",
    lat: 18.5679,
    lon: 73.9143,
    speed: "⚡ Same-Day Delivery"
  },
  {
    name: "Baner / Balewadi High St",
    pincode: "411045",
    area: "Baner",
    city: "Pune",
    state: "Maharashtra",
    lat: 18.5590,
    lon: 73.7868,
    speed: "📦 Next-Day Prime"
  },
  {
    name: "Wakad / PCMC",
    pincode: "411057",
    area: "Wakad",
    city: "Pune",
    state: "Maharashtra",
    lat: 18.5987,
    lon: 73.7635,
    speed: "📦 Next-Day Prime"
  },
  {
    name: "Hadapsar / Magarpatta City",
    pincode: "411028",
    area: "Hadapsar",
    city: "Pune",
    state: "Maharashtra",
    lat: 18.5089,
    lon: 73.9259,
    speed: "📦 Next-Day Prime"
  }
];

const KNOWN_PINCODES = {
  "411001": { city: "Pune", area: "Pune Station / Camp", lat: 18.5204, lon: 73.8567 },
  "411002": { city: "Pune", area: "Bajirao Road / Shukrawar Peth", lat: 18.5132, lon: 73.8546 },
  "411004": { city: "Pune", area: "Deccan Gymkhana", lat: 18.5167, lon: 73.8415 },
  "411005": { city: "Pune", area: "Shivaji Nagar", lat: 18.5314, lon: 73.8446 },
  "411014": { city: "Pune", area: "Viman Nagar", lat: 18.5679, lon: 73.9143 },
  "411028": { city: "Pune", area: "Hadapsar / Magarpatta", lat: 18.5089, lon: 73.9259 },
  "411038": { city: "Pune", area: "Kothrud", lat: 18.5074, lon: 73.8077 },
  "411045": { city: "Pune", area: "Baner", lat: 18.5590, lon: 73.7868 },
  "411057": { city: "Pune", area: "Hinjewadi / Wakad", lat: 18.5913, lon: 73.7389 },
  "411033": { city: "Pune", area: "Thergaon / Chinchwad", lat: 18.6186, lon: 73.7785 },
  "411006": { city: "Pune", area: "Yerawada", lat: 18.5529, lon: 73.8797 },
  "411040": { city: "Pune", area: "Fatima Nagar / Wanowrie", lat: 18.5018, lon: 73.8967 },
  "400001": { city: "Mumbai", area: "Fort / Nariman Point", lat: 18.9322, lon: 72.8347 },
  "110001": { city: "New Delhi", area: "Connaught Place", lat: 28.6304, lon: 77.2177 },
  "560001": { city: "Bengaluru", area: "MG Road / Brigade Rd", lat: 12.9716, lon: 77.5946 },
  "500001": { city: "Hyderabad", area: "Abids / Koti", lat: 17.3850, lon: 78.4867 },
  "600001": { city: "Chennai", area: "Parrys / George Town", lat: 13.0827, lon: 80.2707 }
};

function LocationModal({ isOpen, onClose, currentLocation, onSelectLocation }) {
  const [pincodeInput, setPincodeInput] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isDetecting, setIsDetecting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  if (!isOpen) return null;

  const handleApplyPincode = (e) => {
    e.preventDefault();
    const cleanPin = pincodeInput.trim();

    if (!cleanPin || cleanPin.length !== 6 || !/^\d{6}$/.test(cleanPin)) {
      setErrorMsg("Please enter a valid 6-digit Indian PIN code (e.g. 411001).");
      setSuccessMsg("");
      return;
    }

    setErrorMsg("");
    let matched = KNOWN_PINCODES[cleanPin];

    if (!matched) {
      if (cleanPin.startsWith("411")) {
        matched = {
          city: "Pune",
          area: `Pune Zone (${cleanPin})`,
          lat: 18.5204 + (Math.random() - 0.5) * 0.05,
          lon: 73.8567 + (Math.random() - 0.5) * 0.05
        };
      } else {
        matched = {
          city: "India",
          area: `PIN ${cleanPin}`,
          lat: 18.5204,
          lon: 73.8567
        };
      }
    }

    const updated = {
      city: matched.city,
      area: matched.area,
      pincode: cleanPin,
      state: matched.city === "Pune" || cleanPin.startsWith("411") ? "Maharashtra" : "India",
      lat: matched.lat,
      lon: matched.lon
    };

    onSelectLocation(updated);
    setSuccessMsg(`Delivery location updated to ${updated.city} (${cleanPin})!`);
    setTimeout(() => {
      onClose();
    }, 600);
  };

  const handleSelectLocality = (locality) => {
    setErrorMsg("");
    const updated = {
      city: locality.city,
      area: locality.area,
      pincode: locality.pincode,
      state: locality.state,
      lat: locality.lat,
      lon: locality.lon
    };
    onSelectLocation(updated);
    setSuccessMsg(`Delivery location set to ${locality.name}!`);
    setTimeout(() => {
      onClose();
    }, 600);
  };

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      setErrorMsg("Geolocation is not supported by your browser.");
      return;
    }

    setIsDetecting(true);
    setErrorMsg("");

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsDetecting(false);
        const { latitude, longitude } = pos.coords;
        const updated = {
          city: "Pune",
          area: "Current Detected Location",
          pincode: "411001",
          state: "Maharashtra",
          lat: latitude,
          lon: longitude
        };
        onSelectLocation(updated);
        setSuccessMsg("Location detected successfully!");
        setTimeout(() => {
          onClose();
        }, 600);
      },
      (err) => {
        setIsDetecting(false);
        // Fallback to Pune default gracefully
        const fallback = PUNE_LOCALITIES[0];
        handleSelectLocality(fallback);
      },
      { timeout: 7000 }
    );
  };

  const mapLat = currentLocation?.lat || 18.5204;
  const mapLon = currentLocation?.lon || 73.8567;
  const bbox = `${(mapLon - 0.035).toFixed(4)}%2C${(mapLat - 0.025).toFixed(4)}%2C${(mapLon + 0.035).toFixed(4)}%2C${(mapLat + 0.025).toFixed(4)}`;
  const marker = `${mapLat.toFixed(4)}%2C${mapLon.toFixed(4)}`;

  return (
    <div className="location-modal-overlay" onClick={onClose}>
      <div className="location-modal-card" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="location-modal-header">
          <div className="location-modal-title">
            <span className="location-header-icon">📍</span>
            <div>
              <h3>Choose your delivery location</h3>
              <p>Delivery options and speeds vary based on your location in Pune</p>
            </div>
          </div>
          <button className="location-close-btn" onClick={onClose} title="Close">
            ✕
          </button>
        </div>

        {/* Current Location Badge */}
        <div className="current-location-status">
          <div className="status-pin-icon">📍</div>
          <div className="status-text-block">
            <span className="status-label">Currently delivering to:</span>
            <strong className="status-location-name">
              {currentLocation?.area || "Pune Central"}, {currentLocation?.city || "Pune"} - {currentLocation?.pincode || "411001"}
            </strong>
            <span className="status-badge-fast">⚡ Fast Delivery Available</span>
          </div>
        </div>

        {/* Map Preview Section */}
        <div className="location-map-section">
          <div className="map-header-row">
            <span className="map-label">🗺️ Live Map: {currentLocation?.city || "Pune"}, Maharashtra</span>
            <a
              href={`https://www.openstreetmap.org/?mlat=${mapLat}&mlon=${mapLon}#map=14/${mapLat}/${mapLon}`}
              target="_blank"
              rel="noopener noreferrer"
              className="map-open-link"
            >
              Open Full Map ↗
            </a>
          </div>

          <div className="map-iframe-wrapper">
            <iframe
              title="Pune Delivery Map"
              src={`https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${marker}`}
              className="location-map-frame"
              loading="lazy"
            />
            <div className="map-pin-overlay">
              <span>📍 Delivering Here</span>
            </div>
          </div>
        </div>

        {/* PIN Code Input Form */}
        <form className="pincode-form" onSubmit={handleApplyPincode}>
          <label htmlFor="pincode-input">Enter a Pune or Indian PIN Code</label>
          <div className="pincode-input-row">
            <input
              id="pincode-input"
              type="text"
              maxLength="6"
              placeholder="e.g. 411001 or 411057"
              value={pincodeInput}
              onChange={(e) => {
                setPincodeInput(e.target.value);
                setErrorMsg("");
              }}
            />
            <button type="submit" className="pincode-apply-btn">
              Apply
            </button>
          </div>
        </form>

        {errorMsg && <p className="location-error-msg">⚠️ {errorMsg}</p>}
        {successMsg && <p className="location-success-msg">✅ {successMsg}</p>}

        {/* Quick Detect GPS Button */}
        <button
          type="button"
          className="location-detect-btn"
          onClick={handleDetectLocation}
          disabled={isDetecting}
        >
          {isDetecting ? "⏳ Detecting GPS location..." : "🎯 Use my current location"}
        </button>

        {/* Popular Localities in Pune */}
        <div className="localities-section">
          <h4>Popular Delivery Hubs in Pune:</h4>
          <div className="localities-grid">
            {PUNE_LOCALITIES.map((loc) => {
              const isSelected =
                currentLocation?.pincode === loc.pincode &&
                currentLocation?.area === loc.area;
              return (
                <button
                  key={`${loc.area}-${loc.pincode}`}
                  type="button"
                  className={`locality-chip ${isSelected ? "active" : ""}`}
                  onClick={() => handleSelectLocality(loc)}
                >
                  <span className="loc-name">{loc.name}</span>
                  <span className="loc-pin">PIN {loc.pincode}</span>
                  <span className="loc-speed">{loc.speed}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="location-modal-footer">
          <button type="button" className="location-done-btn" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

export default LocationModal;
