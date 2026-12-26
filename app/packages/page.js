"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export default function PackagesPage() {
  const [packages, setPackages] = useState([]);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadPackages() {
      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams({ search, sort, limit: "50" });
        const response = await fetch(`${API_URL}/api/packages?${params}`, {
          signal: controller.signal,
        });
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Could not load packages");
        }

        setPackages(result.data || []);
      } catch (err) {
        if (err.name !== "AbortError") setError(err.message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    const timer = setTimeout(loadPackages, 250);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, sort]);

  return (
    <main className="catalog-page">
      <section className="catalog-hero">
        <div className="catalog-hero-inner">
          <div className="catalog-eyebrow">
            <span />
            THE CATERING COLLECTION
          </div>

          <h1>
            Good food.
            <br />
            <em>Great gatherings.</em>
          </h1>

          <p>
            Thoughtfully prepared menus for the moments that matter.
            Find the right spread for your next event.
          </p>

          <div className="catalog-hero-bottom">
            <span className="catalog-count">
              {packages.length} PACKAGES TO EXPLORE
            </span>
            <span className="catalog-hero-note">
              Made for memorable moments
            </span>
          </div>
        </div>
        <div className="catalog-hero-decoration" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
      </section>

      <section className="catalog-content">
        <div className="catalog-section-heading">
          <div>
            <span className="catalog-section-label">OUR MENU COLLECTION</span>
            <h2>Find your perfect spread</h2>
            <p>Explore catering options for every occasion and gathering.</p>
          </div>
          <span className="catalog-result-count">
            {packages.length} {packages.length === 1 ? "PACKAGE" : "PACKAGES"}
          </span>
        </div>

        <div className="catalog-toolbar">
          <label className="catalog-search">
            <span aria-hidden="true">{"\u2315"}</span>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by package name..."
              aria-label="Search packages"
            />
            {search && (
              <button
                type="button"
                className="catalog-clear"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                {"\u00D7"}
              </button>
            )}
          </label>

          <label className="catalog-sort">
            <span>Sort by</span>
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              aria-label="Sort packages"
            >
              <option value="newest">Recently added</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
            </select>
          </label>
        </div>

        {loading ? (
          <div className="catalog-message">
            <span className="catalog-spinner" />
            <p>Preparing our collection...</p>
          </div>
        ) : error ? (
          <div className="catalog-message catalog-error">
            <strong>Something went wrong</strong>
            <p>{error}. Please make sure the server is running.</p>
          </div>
        ) : packages.length === 0 ? (
          <div className="catalog-message">
            <span className="catalog-empty-icon">{"\u2315"}</span>
            <strong>No packages found</strong>
            <p>Try a different search to explore our collection.</p>
            {search && (
              <button
                type="button"
                className="catalog-reset"
                onClick={() => setSearch("")}
              >
                Clear search
              </button>
            )}
          </div>
        ) : (
          <div className="catalog-grid">
            {packages.map((item, index) => (
              <article className="catalog-card" key={item._id}>
                <Link
                  href={`/packages/${item._id}`}
                  className="catalog-image-link"
                  aria-label={`Explore ${item.name}`}
                >
                  <div
                    className="catalog-image"
                    style={{
                      backgroundImage: item.image
                        ? `url("${item.image}")`
                        : "none",
                    }}
                  >
                    {!item.image && (
                      <span className="catalog-image-placeholder">
                        CATERPRO
                      </span>
                    )}
                    <span className="catalog-card-number">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="catalog-view">EXPLORE PACKAGE</span>
                  </div>
                </Link>

                <div className="catalog-card-body">
                  <div className="catalog-category">
                    {item.category?.name || "SPECIAL OCCASION"}
                  </div>

                  <h3>{item.name}</h3>

                  <p className="catalog-description">
                    {item.description || "A thoughtfully prepared catering package for your special occasion."}
                  </p>

                  <div className="catalog-card-bottom">
                    <div className="catalog-price">
                      <strong>
                        {"\u09F3"}
                        {Number(item.pricePerPerson).toLocaleString("en-BD")}
                      </strong>
                      <span>per person</span>
                    </div>
                    <span className="catalog-min">
                      MIN. {item.minGuests} GUESTS
                    </span>
                  </div>

                  <Link
                    href={`/packages/${item._id}`}
                    className="catalog-details"
                  >
                    View package <span>{"\u2197"}</span>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}