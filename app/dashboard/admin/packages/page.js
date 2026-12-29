"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import DashboardSidebar from "../../components/DashboardSidebar";
import useAdminApi from "../useAdminApi";

const money = (amount) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

export default function AdminPackagesPage() {
  const { request, ready } = useAdminApi();

  const [packages, setPackages] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("newest");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadPackages = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [packageResult, categoryResult] = await Promise.all([
        request(
          `/api/packages/admin/all?limit=100&status=all&sort=${sort}`
        ),
        request("/api/categories/admin/all"),
      ]);

      setPackages(Array.isArray(packageResult.data) ? packageResult.data : []);
      setCategories(
        Array.isArray(categoryResult.data) ? categoryResult.data : []
      );
    } catch (err) {
      setError(err.message || "Could not load packages.");
    } finally {
      setLoading(false);
    }
  }, [request, sort]);

  useEffect(() => {
    if (ready) loadPackages();
  }, [ready, loadPackages]);

  const filteredPackages = useMemo(() => {
    return packages.filter((item) => {
      const term = search.toLowerCase();

      const matchesSearch =
        (item.name || "").toLowerCase().includes(term) ||
        (item.description || "").toLowerCase().includes(term) ||
        (item.manager?.name || "").toLowerCase().includes(term);

      const active = item.isActive !== false;
      const matchesStatus =
        status === "all" ||
        (status === "active" && active) ||
        (status === "inactive" && !active);

      const categoryId =
        item.category?._id || item.category || "";

      const matchesCategory =
        category === "all" || String(categoryId) === String(category);

      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [packages, search, status, category]);

  async function togglePackageStatus(item) {
    const nextStatus = item.isActive === false;

    if (
      !window.confirm(
        `${nextStatus ? "Activate" : "Deactivate"} package "${item.name}"?`
      )
    ) return;

    setBusyId(String(item._id));
    setError("");
    setNotice("");

    try {
      await request(`/api/packages/${item._id}/visibility`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: nextStatus }),
      });

      setPackages((current) =>
        current.map((pkg) =>
          String(pkg._id) === String(item._id)
            ? { ...pkg, isActive: nextStatus }
            : pkg
        )
      );

      setNotice(
        `Package "${item.name}" has been ${
          nextStatus ? "activated" : "deactivated"
        }.`
      );
    } catch (err) {
      setError(err.message || "Could not update package visibility.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <div className="dashboard-page">
      <DashboardSidebar role="admin" />

      <main className="dashboard-content">
        <header className="dashboard-header">
          <div>
            <p className="dashboard-eyebrow">ADMINISTRATION</p>
            <h1>All Catering Packages</h1>
            <p>Review packages published by catering managers.</p>
          </div>

          <button
            className="dashboard-refresh"
            onClick={loadPackages}
            disabled={loading}
          >
            {loading ? "Loading..." : "Refresh"}
          </button>
        </header>

        {error && <div className="dashboard-alert">{error}</div>}
        {notice && <div className="dashboard-notice">{notice}</div>}

        <section className="dashboard-bookings">
          <div className="admin-page-toolbar">
            <div>
              <p className="dashboard-eyebrow">PACKAGE MANAGEMENT</p>
              <h2>Packages ({filteredPackages.length})</h2>
            </div>
          </div>

          <div className="admin-page-filters">
            <input
              type="search"
              placeholder="Search packages or managers"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              <option value="all">All categories</option>
              {categories.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.name}
                </option>
              ))}
            </select>

            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>

            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
            >
              <option value="newest">Newest first</option>
              <option value="price-asc">Price: Low to high</option>
              <option value="price-desc">Price: High to low</option>
            </select>
          </div>

          {loading ? (
            <div className="dashboard-empty">Loading packages...</div>
          ) : filteredPackages.length === 0 ? (
            <div className="dashboard-empty">No packages found.</div>
          ) : (
            <div className="admin-page-list">
              {filteredPackages.map((item) => {
                const active = item.isActive !== false;

                return (
                  <article className="dashboard-booking-card" key={item._id}>
                    <div className="dashboard-manager-heading">
                      <div>
                        <h3>{item.name || "Unnamed Package"}</h3>
                        <p>
                          {item.category?.name ||
                            categories.find(
                              (cat) => String(cat._id) === String(item.category)
                            )?.name ||
                            "Uncategorized"}
                        </p>
                      </div>

                      <span
                        className={`dashboard-manager-status ${
                          active ? "active" : "inactive"
                        }`}
                      >
                        {active ? "Active" : "Inactive"}
                      </span>
                    </div>

                    <div className="dashboard-manager-info">
                      <p>
                        <strong>Price per person:</strong>{" "}
                        {money(item.pricePerPerson)}
                      </p>
                      <p>
                        <strong>Minimum guests:</strong>{" "}
                        {item.minGuests ?? "—"}
                      </p>
                      <p>
                        <strong>Manager:</strong>{" "}
                        {item.manager?.name ||
                          item.manager?.businessName ||
                          item.managerName ||
                          "Manager"}
                      </p>
                      <p>
                        <strong>Created:</strong>{" "}
                        {item.createdAt
                          ? new Date(item.createdAt).toLocaleDateString()
                          : "—"}
                      </p>
                    </div>

                    {item.description && (
                      <p className="admin-page-description">
                        {item.description}
                      </p>
                    )}

                    <div className="dashboard-manager-actions">
                      <button
                        className="dashboard-manager-toggle"
                        disabled={busyId === String(item._id)}
                        onClick={() => togglePackageStatus(item)}
                      >
                        {busyId === String(item._id)
                          ? "Updating..."
                          : active
                            ? "Deactivate Package"
                            : "Activate Package"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
