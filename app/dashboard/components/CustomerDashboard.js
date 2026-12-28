"use client";

import Link from "next/link";

export default function CustomerDashboard({
    bookings,
    payments,
    phone,
    setPhone,
    loading,
    busy,
    money,
    cancelBooking,
    payBooking,
    loadDashboard,
}) {
    return (
        <>
            <div className="dashboard-stats">
                <div className="dashboard-stat">
                    <span>TOTAL BOOKINGS</span>
                    <strong>{bookings.length}</strong>
                    <small>All your event requests</small>
                </div>
                <div className="dashboard-stat">
                    <span>PENDING</span>
                    <strong>{bookings.filter(b => b.status === "Pending").length}</strong>
                    <small>Awaiting confirmation</small>
                </div>
                <div className="dashboard-stat">
                    <span>COMPLETED</span>
                    <strong>{bookings.filter(b => b.status === "Completed").length}</strong>
                    <small>Finished events</small>
                </div>
                <div className="dashboard-stat">
                    <span>TOTAL VALUE</span>
                    <strong>{money(bookings.reduce((s, b) => s + Number(b.totalAmount || 0), 0))}</strong>
                    <small>Booking value</small>
                </div>
            </div>

            <section className="dashboard-phone">
                <div>
                    <strong>Payment contact number</strong>
                    <p>Used for SSLCommerz checkout after service completion.</p>
                </div>
                <input
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    placeholder="Your phone number"
                />
            </section>

            <section className="dashboard-bookings">
                <div className="dashboard-section-heading">
                    <div>
                        <span className="dashboard-eyebrow">YOUR ACTIVITY</span>
                        <h2>My bookings</h2>
                    </div>
                    <button onClick={loadDashboard} className="dashboard-refresh">
                        Refresh
                    </button>
                </div>

                {loading ? (
                    <div className="dashboard-empty">Loading bookings...</div>
                ) : bookings.length === 0 ? (
                    <div className="dashboard-empty">
                        <h3>No bookings yet</h3>
                        <p>Your next memorable event starts with the right catering.</p>
                        <Link href="/packages" className="dashboard-primary-link">
                            Browse packages
                        </Link>
                    </div>
                ) : (
                    <div className="dashboard-booking-list">
                        {bookings.map(booking => {
                            const id = booking._id;
                            const paid = payments.some(p =>
                                String(p.booking?._id || p.booking) === String(id) &&
                                p.status === "Paid"
                            );

                            return (
                                <article className="dashboard-booking-card" key={id}>
                                    <div className="dashboard-booking-top">
                                        <div>
                                            <span className="dashboard-booking-id">
                                                BOOKING #{String(id).slice(-7).toUpperCase()}
                                            </span>
                                            <h3>{booking.package?.name || "Catering package"}</h3>
                                            <p>{booking.eventType} · {booking.eventLocation}</p>
                                        </div>
                                        <span className={`booking-status status-${String(booking.status).toLowerCase().replace(/\s+/g, "-")}`}>
                                            {booking.status}
                                        </span>
                                    </div>

                                    <div className="dashboard-booking-details">
                                        <div><span>EVENT DATE</span><strong>{booking.eventDate ? new Date(booking.eventDate).toLocaleDateString() : "—"}</strong></div>
                                        <div><span>GUESTS</span><strong>{booking.guestCount}</strong></div>
                                        <div><span>TOTAL AMOUNT</span><strong>{money(booking.totalAmount)}</strong></div>
                                    </div>

                                    {booking.specialInstructions && (
                                        <p className="dashboard-instructions">
                                            Note: {booking.specialInstructions}
                                        </p>
                                    )}

                                    {booking.status === "Pending" && (
                                        <div className="dashboard-card-actions">
                                            <button
                                                className="dashboard-cancel"
                                                disabled={busy === id}
                                                onClick={() => cancelBooking(id)}
                                            >
                                                Cancel booking
                                            </button>
                                        </div>
                                    )}

                                    {(paid ||
                                        (process.env.NEXT_PUBLIC_PAYMENT_MODE === "sandbox"
                                            ? booking.status === "Confirmed"
                                            : booking.status === "Completed")) && (
                                            <div className="dashboard-payment-action">
                                                {paid ? (
                                                    <span className="payment-paid">Payment completed</span>
                                                ) : (
                                                    <>
                                                        <span>Payment due: <strong>{money(booking.totalAmount)}</strong></span>
                                                        <button
                                                            disabled={busy === id}
                                                            onClick={() => payBooking(booking)}
                                                        >
                                                            {busy === id ? "Connecting..." : "Pay now"}
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        )}
                                </article>
                            );
                        })}
                    </div>
                )}
            </section>

            {payments.length > 0 && (
                <section className="dashboard-bookings">
                    <div className="dashboard-section-heading">
                        <div>
                            <span className="dashboard-eyebrow">TRANSACTION RECORDS</span>
                            <h2>Payment history</h2>
                        </div>
                    </div>

                    <div className="dashboard-payment-list">
                        {payments.map(p => (
                            <div className="dashboard-payment-row" key={p._id}>
                                <div>
                                    <strong>{p.transactionId || "Payment"}</strong>
                                    <span>{p.createdAt ? new Date(p.createdAt).toLocaleDateString() : ""}</span>
                                </div>
                                <strong>{money(p.amount)}</strong>
                                <span className={`booking-status status-${String(p.status).toLowerCase()}`}>
                                    {p.status}
                                </span>
                            </div>
                        ))}
                    </div>
                </section>
            )}
        </>
    );
}