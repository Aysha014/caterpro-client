"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import DashboardSidebar from "../../components/DashboardSidebar";
import useAdminApi from "../useAdminApi";

export default function AdminCustomersPage() {
  const { request, ready } = useAdminApi();

  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await request("/api/admin/customers");
      setCustomers(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setError(err.message || "Could not load customers.");
    } finally {
      setLoading(false);
    }
  }, [request]);

  useEffect(() => {
    if (ready) loadCustomers();
  }, [ready, loadCustomers]);

  const filteredCustomers = useMemo(() => {
    return customers.filter((customer) => {
      const term = search.toLowerCase();

      const matchesSearch =
        (customer.name || "").toLowerCase().includes(term) ||
        (customer.email || "").toLowerCase().includes(term) ||
        (customer.phone || "").toLowerCase().includes(term);

      const active = customer.isActive !== false;
      const matchesStatus =
        status === "all" ||
        (status === "active" && active) ||
        (status === "inactive" && !active);

      return matchesSearch && matchesStatus;
    });
  }, [customers, search, status]);

  async function toggleCustomerStatus(customer) {
    const nextStatus = customer.isActive === false;

    if (
      !window.confirm(
        `${nextStatus ? "Activate" : "Deactivate"} ${customer.name || "this customer"}?`
      )
    ) return;

    setBusyId(String(customer._id));
    setError("");
    setNotice("");

    try {
      await request(`/api/admin/customers/${customer._id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: nextStatus }),
      });

      setCustomers((current) =>
        current.map((item) =>
          String(item._id) === String(customer._id)
            ? { ...item, isActive: nextStatus }
            : item
        )
      );

      setNotice(
        `${customer.name || "Customer"} has been ${
          nextStatus ? "activated" : "deactivated"
        }.`
      );
    } catch (err) {
      setError(err.message || "Could not update customer.");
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
            <h1>Manage Customers</h1>
            <p>Review registered customers and manage account access.</p>
          </div>

          <button
            className="dashboard-refresh"
            onClick={loadCustomers}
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
              <p className="dashboard-eyebrow">CUSTOMER ACCOUNTS</p>
              <h2>All Customers ({filteredCustomers.length})</h2>
            </div>

            <div className="admin-page-filters">
              <input
                type="search"
                placeholder="Search name, email or phone"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />

              <select
                value={status}
                onChange={(event) => setStatus(event.target.value)}
              >
                <option value="all">All accounts</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="dashboard-empty">Loading customers...</div>
          ) : filteredCustomers.length === 0 ? (
            <div className="dashboard-empty">No customers found.</div>
          ) : (
            <div className="admin-page-list">
              {filteredCustomers.map((customer) => {
                const active = customer.isActive !== false;

                return (
                  <article className="dashboard-booking-card" key={customer._id}>
                    <div className="dashboard-manager-heading">
                      <div>
                        <h3>{customer.name || "Unnamed Customer"}</h3>
                        <p>{customer.email || "Email not provided"}</p>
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
                      <p><strong>Phone:</strong> {customer.phone || "—"}</p>
                      <p>
                        <strong>Joined:</strong>{" "}
                        {customer.createdAt
                          ? new Date(customer.createdAt).toLocaleDateString()
                          : "—"}
                      </p>
                    </div>

                    <div className="dashboard-manager-actions">
                      <button
                        className="dashboard-manager-toggle"
                        disabled={busyId === String(customer._id)}
                        onClick={() => toggleCustomerStatus(customer)}
                      >
                        {busyId === String(customer._id)
                          ? "Updating..."
                          : active
                            ? "Deactivate Customer"
                            : "Activate Customer"}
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