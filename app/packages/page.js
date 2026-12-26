"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
const PAGE_LIMIT = 9;

export default function PackagesPage() {
  const [packages, setPackages] = useState([]);
  const [categories, setCategories] = useState([]);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("newest");

  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [categoryError, setCategoryError] = useState("");

  // Load active categories
    // Load active categories
  useEffect(() => {
    const controller = new AbortController();
    let isActive = true;

    async function loadCategories() {
      try {
        const response = await fetch(`${API_URL}/api/categories`, {
          signal: controller.signal,
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Could not load categories");
        }

        if (isActive) {
          setCategories(result.data || []);
          setCategoryError("");
        }
      } catch (err) {
        if (err.name !== "AbortError" && isActive) {
          setCategoryError("Categories could not be loaded.");
        }
      }
    }

    loadCategories();

    return () => {
      isActive = false;
      controller.abort();
    };
  }, []);

  // Load filtered packages from the backend
  useEffect(() => {
    const controller = new AbortController();

    async function loadPackages() {
      if (
        minPrice !== "" &&
        maxPrice !== "" &&
        Number(minPrice) > Number(maxPrice)
      ) {
        setError("Minimum price cannot exceed maximum price.");
        setPackages([]);
        setTotal(0);
        setTotalPages(1);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams({
          search: search.trim(),
          sort,
          page: String(page),
          limit: String(PAGE_LIMIT),
        });

        if (category) params.set("category", category);
        if (minPrice !== "") params.set("minPrice", minPrice);
        if (maxPrice !== "") params.set("maxPrice", maxPrice);

        const response = await fetch(
          `${API_URL}/api/packages?${params.toString()}`,
          { signal: controller.signal }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Could not load packages");
        }

        setPackages(result.data || []);
        setTotal(result.total || 0);
        setTotalPages(Math.max(1, result.totalPages || 1));
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Could not load packages.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    const timer = setTimeout(loadPackages, 250);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, category, minPrice, maxPrice, sort, page]);

  function clearFilters() {
    setSearch("");
    setCategory("");
    setMinPrice("");
    setMaxPrice("");
    setSort("newest");
    setPage(1);
  }

  const hasFilters =
    search !== "" ||
    category !== "" ||
    minPrice !== "" ||
    maxPrice !== "" ||
    sort !== "newest";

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
              {total} PACKAGES TO EXPLORE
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
            <span className="catalog-section-label">
              OUR MENU COLLECTION
            </span>
            <h2>Find your perfect spread</h2>
            <p>
              Explore catering options for every occasion and gathering.
            </p>
          </div>

          <span className="catalog-result-count">
            {total} {total === 1 ? "PACKAGE" : "PACKAGES"}
          </span>
        </div>

        <div className="catalog-toolbar">
          <label className="catalog-search">
            <span aria-hidden="true">{"\u2315"}</span>
            <input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search by package name..."
              aria-label="Search packages"
            />

            {search && (
              <button
                type="button"
                className="catalog-clear"
                onClick={() => {
                  setSearch("");
                  setPage(1);
                }}
                aria-label="Clear search"
              >
                {"\u00D7"}
              </button>
            )}
          </label>

          <label className="catalog-sort">
            <span>Category</span>
            <select
              value={category}
              onChange={(event) => {
                setCategory(event.target.value);
                setPage(1);
              }}
              aria-label="Filter by category"
            >
              <option value="">All categories</option>
              {categories.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>

          <label className="catalog-sort">
            <span>Min price (৳)</span>
            <input
              type="number"
              min="0"
              value={minPrice}
              onChange={(event) => {
                setMinPrice(event.target.value);
                setPage(1);
              }}
              placeholder="Minimum"
              aria-label="Minimum price"
            />
          </label>

          <label className="catalog-sort">
            <span>Max price (৳)</span>
            <input
              type="number"
              min="0"
              value={maxPrice}
              onChange={(event) => {
                setMaxPrice(event.target.value);
                setPage(1);
              }}
              placeholder="Maximum"
              aria-label="Maximum price"
            />
          </label>

          <label className="catalog-sort">
            <span>Sort by</span>
            <select
              value={sort}
              onChange={(event) => {
                setSort(event.target.value);
                setPage(1);
              }}
              aria-label="Sort packages"
            >
              <option value="newest">Recently added</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
            </select>
          </label>

          {hasFilters && (
            <button
              type="button"
              className="catalog-reset"
              onClick={clearFilters}
            >
              Clear filters
            </button>
          )}
        </div>

        {categoryError && (
          <p className="catalog-filter-error">{categoryError}</p>
        )}

        {loading ? (
          <div className="catalog-message">
            <span className="catalog-spinner" />
            <p>Preparing our collection...</p>
          </div>
        ) : error ? (
          <div className="catalog-message catalog-error">
            <strong>Something went wrong</strong>
            <p>{error}. Please check your filters and try again.</p>
          </div>
        ) : packages.length === 0 ? (
          <div className="catalog-message">
            <span className="catalog-empty-icon">{"\u2315"}</span>
            <strong>No packages found</strong>
            <p>
              Try changing your search or filters to explore our collection.
            </p>
            {hasFilters && (
              <button
                type="button"
                className="catalog-reset"
                onClick={clearFilters}
              >
                Clear all filters
              </button>
            )}
          </div>
        ) : (
          <>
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
                        {String((page - 1) * PAGE_LIMIT + index + 1).padStart(2, "0")}
                      </span>

                      <span className="catalog-view">
                        EXPLORE PACKAGE
                      </span>
                    </div>
                  </Link>

                  <div className="catalog-card-body">
                    <div className="catalog-category">
                      {item.category?.name || "SPECIAL OCCASION"}
                    </div>

                    <h3>{item.name}</h3>

                    <p className="catalog-description">
                      {item.description ||
                        "A thoughtfully prepared catering package for your special occasion."}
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

            {totalPages > 1 && (
              <nav className="catalog-pagination" aria-label="Package pages">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => {
                    setPage((current) => Math.max(1, current - 1));
                    window.scrollTo({ top: 450, behavior: "smooth" });
                  }}
                >
                  {"\u2190"} Previous
                </button>

                <span>
                  Page <strong>{page}</strong> of <strong>{totalPages}</strong>
                </span>

                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => {
                    setPage((current) =>
                      Math.min(totalPages, current + 1)
                    );
                    window.scrollTo({ top: 450, behavior: "smooth" });
                  }}
                >
                  Next {"\u2192"}
                </button>
              </nav>
            )}
          </>
        )}
      </section>
    </main>
  );
}
