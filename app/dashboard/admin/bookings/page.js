"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import DashboardSidebar from "../../components/DashboardSidebar";
import useAdminApi from "../useAdminApi";

const bookingStatuses = [
  "Pending",
  "Confirmed",
  "Preparation",
  "In Progress",
  "Completed",
  "Rejected",
  "Cancelled",
];

const money = (amount) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

export default function AdminBookingsPage() {
  const { request, ready } = useAdminApi();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [error, setError] = useState("");

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await request("/api/bookings/admin/all");
      setBookings(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setError(err.message || "Could not load bookings.");
    } finally {
      setLoading(false);
    }
  }, [request]);

  useEffect(() => {
    if (ready) loadBookings();
  }, [ready, loadBookings]);

  const filteredBookings = useMemo(() => {
    return bookings.filter((booking) => {
      const term = search.toLowerCase();

      const matchesSearch =
        String(booking._id || "").toLowerCase().includes(term) ||
        (booking.package?.name || "").toLowerCase().includes(term) ||
        (booking.eventType || "").toLowerCase().includes(term) ||
        (booking.eventLocation || "").toLowerCase().includes(term) ||
        (booking.customer?.name || booking.customerName || "")
          .toLowerCase()
          .includes(term);

      const matchesStatus =
        status === "all" ||
        (booking.status || "").toLowerCase() === status.toLowerCase();

      return matchesSearch && matchesStatus;
    });
  }, [bookings, search, status]);

  return (
    <div className="dashboard-page">
      <DashboardSidebar role="admin" />

      <main className="dashboard-content">
        <header className="dashboard-header">
          <div>
            <p className="dashboard-eyebrow">ADMINISTRATION</p>
            <h1>All Bookings</h1>
            <p>Monitor catering bookings across the platform.</p>
          </div>

          <button
            className="dashboard-refresh"
            onClick={loadBookings}
            disabled={loading}
          >
            {loading ? "Loading..." : "Refresh"}
          </button>
        </header>

        {error && <div className="dashboard-alert">{error}</div>}

        <section className="dashboard-bookings">
          <div className="admin-page-toolbar">
            <div>
              <p className="dashboard-eyebrow">BOOKING DIRECTORY</p>
              <h2>Bookings ({filteredBookings.length})</h2>
            </div>
          </div>

          <div className="admin-page-filters">
            <input
              type="search"
              placeholder="Search booking, package, event or location"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              <option value="all">All statuses</option>
              {bookingStatuses.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          {loading ? (
            <div className="dashboard-empty">Loading bookings...</div>
          ) : filteredBookings.length === 0 ? (
            <div className="dashboard-empty">No bookings found.</div>
          ) : (
            <div className="admin-page-list">
              {filteredBookings.map((booking) => (
                <article className="dashboard-booking-card" key={booking._id}>
                  <div className="dashboard-manager-heading">
                    <div>
                      <h3>
                        {booking.package?.name || "Catering Booking"}
                      </h3>
                      <p>
                        Booking ID: {String(booking._id).slice(-10)}
                      </p>
                    </div>

                    <span
                      className={`booking-status ${
                        (booking.status || "pending")
                          .toLowerCase()
                          .replace(/\s+/g, "-")
                      }`}
                    >
                      {booking.status || "Pending"}
                    </span>
                  </div>

                  <div className="dashboard-manager-info">
                    <p>
                      <strong>Customer:</strong>{" "}
                      {booking.customer?.name ||
                        booking.customerName ||
                        "Customer"}
                    </p>
                    <p>
                      <strong>Event type:</strong>{" "}
                      {booking.eventType || "—"}
                    </p>
                    <p>
                      <strong>Event date:</strong>{" "}
                      {booking.eventDate
                        ? new Date(booking.eventDate).toLocaleDateString()
                        : "—"}
                    </p>
                    <p>
                      <strong>Guests:</strong> {booking.guestCount ?? "—"}
                    </p>
                    <p>
                      <strong>Location:</strong>{" "}
                      {booking.eventLocation || "—"}
                    </p>
                    <p>
                      <strong>Total amount:</strong>{" "}
                      {money(booking.totalAmount)}
                    </p>
                  </div>

                  {booking.specialInstructions && (
                    <p className="admin-page-description">
                      <strong>Special instructions:</strong>{" "}
                      {booking.specialInstructions}
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}