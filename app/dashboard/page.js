"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
const statusTransitions = {
  Pending: ["Confirmed", "Rejected"],
  Confirmed: ["Preparation", "Rejected"],
  Preparation: ["In Progress", "Rejected"],
  "In Progress": ["Completed"],
};

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [role, setRole] = useState("customer");
  const [bookings, setBookings] = useState([]);
  const [payments, setPayments] = useState([]);
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const token = sessionStorage.getItem("caterpro_token");
    if (!token) {
      router.replace("/login");
      return;
    }
    let saved = {};
    try {
      saved = JSON.parse(sessionStorage.getItem("caterpro_user") || "{}");
    } catch { }
    let tokenRole = "";
    try {
      tokenRole = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).role;
    } catch { }
    setUser(saved);
    setRole(tokenRole || saved.role || "customer");
    setPhone(saved.phone || "");
  }, [router]);

  async function request(path, options = {}) {
    const response = await fetch(`${API}${path}`, {
      ...options,
      headers: {
        Authorization: `Bearer ${sessionStorage.getItem("caterpro_token")}`,
        "Content-Type": "application/json",
        ...options.headers,
      },
      credentials: "include",
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || result.error?.message || "Request failed");
    return result;
  }

  async function loadDashboard() {
    setLoading(true);
    setError("");
    try {
      const path = role === "manager" ? "/api/bookings/manager"
        : role === "admin" ? "/api/bookings/admin/all"
          : "/api/bookings/my-bookings";
      const result = await request(path);
      setBookings(result.data || []);
      if (role === "customer") {
        try {
          const p = await request("/api/payments/my-payments");
          setPayments(p.data || []);
        } catch {
          setPayments([]);
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user) loadDashboard();
  }, [user, role]);

  async function cancelBooking(id) {
    if (!confirm("Cancel this booking?")) return;
    setBusy(id);
    try {
      await request(`/api/bookings/${id}/cancel`, { method: "PATCH" });
      setNotice("Booking cancelled.");
      await loadDashboard();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  }

  async function updateStatus(id, status) {
    setBusy(id);
    try {
      await request(`/api/bookings/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setNotice(`Booking status updated to ${status}.`);
      await loadDashboard();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  }

  async function payBooking(booking) {
    if (!phone.trim()) {
      setError("Enter your phone number before proceeding to payment.");
      return;
    }
    setBusy(booking._id);
    setError("");
    try {
      const result = await request("/api/payments/initiate", {
        method: "POST",
        body: JSON.stringify({
          bookingId: booking._id,
          customerName: user?.name || "CaterPro Customer",
          customerPhone: phone,
        }),
      });
      const url = result.GatewayPageURL || result.gatewayPageURL ||
        result.data?.GatewayPageURL || result.data?.gatewayPageURL || result.url;
      if (!url) throw new Error("Payment gateway URL unavailable. Check SSLCommerz configuration.");
      window.location.href = url;
    } catch (err) {
      setError(err.message);
      setBusy("");
    }
  }

  function logout() {
    sessionStorage.removeItem("caterpro_token");
    sessionStorage.removeItem("caterpro_user");
    window.dispatchEvent(new Event("caterpro-auth-change"));
    router.push("/login");
  }

  const money = (n) => `৳${Number(n || 0).toLocaleString("en-BD")}`;
  if (!user) return <main className="dashboard-loading">Loading account...</main>;

  return (
    <main className="dashboard-page">
      <aside className="dashboard-sidebar">
        <Link href="/" className="dashboard-brand">cater<span>pro.</span></Link>
        <div className="dashboard-nav-label">WORKSPACE</div>
        <Link href="/dashboard" className="dashboard-nav-active">▦ &nbsp; Overview</Link>
        <Link href="/packages" className="dashboard-nav-link">◇ &nbsp; Explore packages</Link>
        <Link href="/" className="dashboard-nav-link">⌂ &nbsp; Homepage</Link>
        <div className="dashboard-sidebar-bottom">
          <div className="dashboard-avatar">{(user.name || "U").charAt(0).toUpperCase()}</div>
          <div className="dashboard-user-info"><strong>{user.name || "User"}</strong><span>{role}</span></div>
          <button onClick={logout} className="dashboard-logout">↗</button>
        </div>
      </aside>

      <section className="dashboard-content">
        <header className="dashboard-header">
          <div>
            <span className="dashboard-eyebrow">CATERPRO WORKSPACE</span>
            <h1>{role === "manager" ? "Booking management" : role === "admin" ? "Platform overview" : "Your events, beautifully planned."}</h1>
            <p>Welcome back, {user.name || "there"}. Here's what's happening.</p>
          </div>
          <div className="dashboard-header-actions">
            <span className="dashboard-role">{role}</span>
            {role === "customer" && <Link href="/packages" className="dashboard-primary-link">Explore packages →</Link>}
          </div>
        </header>

        {error && <div className="dashboard-alert">{error}</div>}
        {notice && <div className="dashboard-notice">{notice}</div>}

        <div className="dashboard-stats">
          <div className="dashboard-stat"><span>TOTAL BOOKINGS</span><strong>{bookings.length}</strong><small>All event requests</small></div>
          <div className="dashboard-stat"><span>PENDING</span><strong>{bookings.filter(b => b.status === "Pending").length}</strong><small>Awaiting action</small></div>
          <div className="dashboard-stat"><span>COMPLETED</span><strong>{bookings.filter(b => b.status === "Completed").length}</strong><small>Finished events</small></div>
          <div className="dashboard-stat"><span>TOTAL VALUE</span><strong>{money(bookings.reduce((s, b) => s + Number(b.totalAmount || 0), 0))}</strong><small>Booking value</small></div>
        </div>

        {role === "customer" && (
          <section className="dashboard-phone">
            <div><strong>Payment contact number</strong><p>Used for SSLCommerz checkout after service completion.</p></div>
            <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="Your phone number" />
          </section>
        )}

        <section className="dashboard-bookings">
          <div className="dashboard-section-heading">
            <div><span className="dashboard-eyebrow">YOUR ACTIVITY</span><h2>{role === "manager" ? "Incoming bookings" : "Booking history"}</h2></div>
            <button onClick={loadDashboard} className="dashboard-refresh">↻ Refresh</button>
          </div>

          {loading ? <div className="dashboard-empty">Loading bookings...</div>
            : bookings.length === 0 ? (
              <div className="dashboard-empty">
                <div className="dashboard-empty-icon">✳</div>
                <h3>No bookings yet</h3>
                <p>Your next memorable event starts with the right catering.</p>
                {role === "customer" && <Link href="/packages" className="dashboard-primary-link">Browse packages →</Link>}
              </div>
            ) : (
              <div className="dashboard-booking-list">
                {bookings.map(booking => {
                  const id = booking._id;
                  const paid = payments.some(p =>
                    String(p.booking?._id || p.booking) === String(id) && p.status === "Paid"
                  );
                  return (
                    <article className="dashboard-booking-card" key={id}>
                      <div className="dashboard-booking-top">
                        <div>
                          <span className="dashboard-booking-id">BOOKING #{String(id).slice(-7).toUpperCase()}</span>
                          <h3>{booking.package?.name || booking.packageName || "Catering package"}</h3>
                          <p>{booking.eventType} · {booking.eventLocation}</p>
                        </div>
                        <span className={`booking-status status-${String(booking.status).toLowerCase().replace(/\s+/g, "-")}`}>{booking.status}</span>
                      </div>
                      <div className="dashboard-booking-details">
                        <div><span>EVENT DATE</span><strong>{booking.eventDate ? new Date(booking.eventDate).toLocaleDateString() : "—"}</strong></div>
                        <div><span>GUESTS</span><strong>{booking.guestCount}</strong></div>
                        <div><span>TOTAL AMOUNT</span><strong>{money(booking.totalAmount)}</strong></div>
                        {role !== "customer" && <div><span>CUSTOMER</span><strong>{booking.customerName || booking.customer?.name || "Customer"}</strong></div>}
                      </div>
                      {booking.specialInstructions && <p className="dashboard-instructions">Note: {booking.specialInstructions}</p>}

                      {role === "manager" && !["Completed", "Rejected", "Cancelled"].includes(booking.status) && (
                        <div className="dashboard-card-actions">
                          <label>Update status
                            <select disabled={busy === id} defaultValue="" onChange={e => e.target.value && updateStatus(id, e.target.value)}>
                              <option value="">Choose next status</option>
                              {(statusTransitions[booking.status] || []).map(s => (
                                <option key={s} value={s}>{s}</option>
                              ))}
                            </select>
                          </label>
                        </div>
                      )}
                      {role === "customer" && booking.status === "Pending" && (
                        <div className="dashboard-card-actions">
                          <button className="dashboard-cancel" disabled={busy === id} onClick={() => cancelBooking(id)}>Cancel booking</button>
                        </div>
                      )}
                      {role === "customer" && booking.status === "Completed" && (
                        <div className="dashboard-payment-action">
                          {paid ? <span className="payment-paid">✓ Payment completed</span> : <>
                            <span>Payment due: <strong>{money(booking.totalAmount)}</strong></span>
                            <button disabled={busy === id} onClick={() => payBooking(booking)}>{busy === id ? "Connecting..." : "Pay now →"}</button>
                          </>}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
        </section>

        {role === "customer" && payments.length > 0 && (
          <section className="dashboard-bookings">
            <div className="dashboard-section-heading"><div><span className="dashboard-eyebrow">TRANSACTION RECORDS</span><h2>Payment history</h2></div></div>
            <div className="dashboard-payment-list">
              {payments.map(p => (
                <div className="dashboard-payment-row" key={p._id}>
                  <div><strong>{p.transactionId || "Payment"}</strong><span>{p.createdAt ? new Date(p.createdAt).toLocaleDateString() : ""}</span></div>
                  <strong>{money(p.amount)}</strong>
                  <span className={`booking-status status-${String(p.status).toLowerCase()}`}>{p.status}</span>
                </div>
              ))}
            </div>
          </section>
        )}
      </section>
    </main>
  );
}