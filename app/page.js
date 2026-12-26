
"use client";

import { useEffect, useState } from "react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export default function Home() {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPackages = async () => {
      try {
        const response = await fetch(`${API_URL}/api/packages`);

        if (!response.ok) {
          throw new Error("Unable to load packages");
        }

        const result = await response.json();
        setPackages(result.data || []);
      } catch {
        setError("Packages are temporarily unavailable.");
      } finally {
        setLoading(false);
      }
    };

    fetchPackages();
  }, []);

  return (
    <main>
      {/* HERO SECTION */}
      <section className="hero" id="home">
        <div className="container hero-content">
          <div className="hero-copy">
            <span className="eyebrow">
              MAKE EVERY EVENT SPECIAL
            </span>

            <h1>
              Exceptional Food.
              <br />
              <span>Unforgettable</span> Moments.
            </h1>

            <p>
              From corporate gatherings to family celebrations,
              discover catering packages designed to make every
              occasion memorable.
            </p>

            <div className="hero-actions">
              <a href="#packages" className="primary-button">
                Explore Packages <span>→</span>
              </a>

              <a
                href="#how-it-works"
                className="secondary-button"
              >
                How It Works
              </a>
            </div>

            <div className="hero-stats">
              <div>
                <strong>Quality</strong>
                <span>Fresh ingredients</span>
              </div>

              <div>
                <strong>Reliable</strong>
                <span>Professional service</span>
              </div>

              <div>
                <strong>Simple</strong>
                <span>Easy online booking</span>
              </div>
            </div>
          </div>

          {/* HERO IMAGE */}
          <div className="hero-visual">
            <div className="hero-food">
              <img
                src="https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=1200&q=85"
                alt="Delicious food prepared for catering events"
              />


              <div className="floating-card">
                <span className="floating-icon">✓</span>

                <div>
                  <strong>Easy Booking</strong>
                  <small>Plan your event with ease</small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TRUST SECTION */}
      <section className="trust-strip">
        <div className="container trust-content">
          <span>PERFECT FOR EVERY OCCASION</span>
          <div>Corporate Events</div>
          <div>Weddings</div>
          <div>Private Parties</div>
          <div>Family Celebrations</div>
        </div>
      </section>

      {/* PACKAGES SECTION */}
      <section
        className="packages-section section-padding"
        id="packages"
      >
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">
                OUR CATERING COLLECTION
              </span>

              <h2>Explore Our Packages</h2>

              <p>
                Find the perfect menu for your next event.
              </p>
            </div>

            <a href="/packages" className="text-link">
              View All Packages →
            </a>
          </div>

          {loading && (
            <div className="loading-message">
              Loading catering packages...
            </div>
          )}

          {error && (
            <div className="error-message">{error}</div>
          )}

          {!loading && !error && packages.length === 0 && (
            <div className="empty-message">
              <span>🍽️</span>
              <h3>Packages coming soon</h3>
              <p>
                Our catering collection will be available here
                shortly.
              </p>
            </div>
          )}

          {!loading && packages.length > 0 && (
            <div className="package-grid">
              {packages.slice(0, 6).map((item) => (
                <article
                  className="package-card"
                  key={item._id}
                >
                  <div className="package-image">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                      />
                    ) : (
                      <span className="package-placeholder">
                        🍴
                      </span>
                    )}

                    <span className="package-category">
                      {item.category?.name ||
                        "Catering Package"}
                    </span>
                  </div>

                  <div className="package-info">
                    <h3>{item.name}</h3>

                    <p className="package-description">
                      {item.description ||
                        item.additionalInfo ||
                        "A carefully prepared catering package for your special occasion."}
                    </p>

                    <div className="package-details">
                      <span>
                        👥 Minimum {item.minGuests || 1} guests
                      </span>

                      <span>
                        🍽️ {item.menuItems?.length || 0} menu
                        items
                      </span>
                    </div>

                    <div className="package-footer">
                      <div className="package-price">
                        <strong>
                          ৳
                          {Number(
                            item.pricePerPerson || 0
                          ).toLocaleString("en-BD")}
                        </strong>

                        <span>/ person</span>
                      </div>

                      <a
                        href="/register"
                        className="package-button"
                      >
                        Book Now →
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section
        className="how-section section-padding"
        id="how-it-works"
      >
        <div className="container">
          <div className="section-heading centered-heading">
            <div>
              <span className="eyebrow">
                SIMPLE & CONVENIENT
              </span>

              <h2>How CaterPro Works</h2>

              <p>
                Four simple steps to make your event memorable.
              </p>
            </div>
          </div>

          <div className="steps-grid">
            {[
              [
                "01",
                "Explore Packages",
                "Browse catering packages and choose your preferred menu.",
                "🔍",
              ],
              [
                "02",
                "Book Your Event",
                "Provide your event date, location and guest count.",
                "📅",
              ],
              [
                "03",
                "Enjoy Your Event",
                "Our catering manager prepares and delivers your service.",
                "🍽️",
              ],
              [
                "04",
                "Pay After Service",
                "Complete your payment after your event service is finished.",
                "💳",
              ],
            ].map(([number, title, description, icon]) => (
              <div className="step-card" key={number}>
                <div className="step-top">
                  <span className="step-number">
                    {number}
                  </span>

                  <span className="step-icon">{icon}</span>
                </div>

                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CALL TO ACTION */}
      <section className="cta-section" id="about">
        <div className="container cta-content">
          <div>
            <span className="eyebrow">
              LET&apos;S MAKE IT MEMORABLE
            </span>

            <h2>
              Your Event Deserves Something Special.
            </h2>

            <p>
              Discover a simpler way to organize your
              catering experience.
            </p>
          </div>

          <a href="/register" className="cta-button">
            Start Planning Today →
          </a>
        </div>
      </section>
    </main>
  );
}
