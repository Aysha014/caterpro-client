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

        if (!response.ok) throw new Error(result.message || "Could not load packages");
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
        <div className="catalog-eyebrow"><span /> THE CATERING COLLECTION</div>
        <h1>Good food.<br /><em>Great gatherings.</em></h1>
        <p>Thoughtfully prepared menus for the moments that matter. Find the right spread for your next event.</p>
        <div className="catalog-count">{packages.length} PACKAGES TO EXPLORE</div>
      </section>

      <section className="catalog-content">
        <div className="catalog-toolbar">
          <div className="catalog-search">
            <span>⌕</span>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search catering packages..."
              aria-label="Search packages"
            />
          </div>
          <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort packages">
            <option value="newest">Recently added</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
          </select>
        </div>

        {loading ? (
          <div className="catalog-message">Preparing the collection...</div>
        ) : error ? (
          <div className="catalog-message catalog-error">{error}. Please make sure the server is running.</div>
        ) : packages.length === 0 ? (
          <div className="catalog-message">No packages found. Try another search.</div>
        ) : (
          <div className="catalog-grid">
            {packages.map((item, index) => (
              <article className="catalog-card" key={item._id}>
                <Link href={`/packages/${item._id}`} className="catalog-image-link">
                  <div className="catalog-image" style={{ backgroundImage: item.image ? `url("${item.image}")` : "none" }}>
                    {!item.image && <span className="catalog-image-placeholder">CATERPRO</span>}
                    <span className="catalog-card-number">0{index + 1}</span>
                    <span className="catalog-view">EXPLORE PACKAGE ↗</span>
                  </div>
                </Link>
                <div className="catalog-card-body">
                  <div className="catalog-category">{item.category?.name || "SPECIAL OCCASION"}</div>
                  <h2>{item.name}</h2>
                  <p>{item.description}</p>
                  <div className="catalog-card-bottom">
                    <div>
                      <strong>৳{Number(item.pricePerPerson).toLocaleString("en-BD")}</strong>
                      <span> / person</span>
                    </div>
                    <span className="catalog-min">MIN. {item.minGuests} GUESTS</span>
                  </div>
                  <Link href={`/packages/${item._id}`} className="catalog-details">View package <span>↗</span></Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      
    </main>
  );
}
