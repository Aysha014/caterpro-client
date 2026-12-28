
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
            {/* Dashboard Statistics */}
            <div className="dashboard-stats">
                <div className="dashboard-stat">
                    <span>TOTAL BOOKINGS</span>
                    <strong>{bookings.length}</strong>
                    <small>All your event requests</small>
                </div>

                <div className="dashboard-stat">
                    <span>PENDING</span>
                    <strong>
                        {bookings.filter(
                            (booking) => booking.status === "Pending"
                        ).length}
                    </strong>
                    <small>Awaiting confirmation</small>
                </div>

                <div className="dashboard-stat">
                    <span>COMPLETED</span>
                    <strong>
                        {bookings.filter(
                            (booking) => booking.status === "Completed"
                        ).length}
                    </strong>
                    <small>Finished events</small>
                </div>

                <div className="dashboard-stat">
                    <span>TOTAL VALUE</span>
                    <strong>
                        {money(
                            bookings.reduce(
                                (total, booking) =>
                                    total + Number(booking.totalAmount || 0),
                                0
                            )
                        )}
                    </strong>
                    <small>Booking value</small>
                </div>
            </div>

            {/* Payment Contact */}
            <section className="dashboard-phone">
                <div>
                    <strong>Payment contact number</strong>
                    <p>
                        Used for SSLCommerz checkout after service completion.
                    </p>
                </div>

                <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Your phone number"
                />
            </section>

            {/* My Bookings */}
            <section className="dashboard-bookings">
                <div className="dashboard-section-heading">
                    <div>
                        <span className="dashboard-eyebrow">
                            YOUR ACTIVITY
                        </span>
                        <h2>My bookings</h2>
                    </div>

                    <button
                        onClick={loadDashboard}
                        className="dashboard-refresh"
                        disabled={loading}
                    >
                        {loading ? "Refreshing..." : "Refresh"}
                    </button>
                </div>

                {loading ? (
                    <div className="dashboard-empty">
                        Loading bookings...
                    </div>
                ) : bookings.length === 0 ? (
                    <div className="dashboard-empty">
                        <h3>No bookings yet</h3>

                        <p>
                            Your next memorable event starts with the right
                            catering.
                        </p>

                        <Link
                            href="/packages"
                            className="dashboard-primary-link"
                        >
                            Browse packages
                        </Link>
                    </div>
                ) : (
                    <div className="dashboard-booking-list">
                        {bookings.map((booking) => {
                            const id = booking._id;

                            const paid = payments.some((payment) => {
                                const paymentBookingId =
                                    payment.booking?._id || payment.booking;

                                return (
                                    String(paymentBookingId) === String(id) &&
                                    payment.status === "Paid"
                                );
                            });

                            return (
                                <article
                                    className="dashboard-booking-card"
                                    key={id}
                                >
                                    <div className="dashboard-booking-top">
                                        <div>
                                            <span className="dashboard-booking-id">
                                                BOOKING #
                                                {String(id)
                                                    .slice(-7)
                                                    .toUpperCase()}
                                            </span>

                                            <h3>
                                                {booking.package?.name ||
                                                    booking.packageSnapshot?.name ||
                                                    "Catering package"}
                                            </h3>

                                            <p>
                                                {booking.eventType} ·{" "}
                                                {booking.eventLocation}
                                            </p>
                                        </div>

                                        <span
                                            className={`booking-status status-${String(
                                                booking.status
                                            )
                                                .toLowerCase()
                                                .replace(/\s+/g, "-")}`}
                                        >
                                            {booking.status}
                                        </span>
                                    </div>

                                    {/* Booking Details */}
                                    <div className="dashboard-booking-details">
                                        <div>
                                            <span>EVENT DATE</span>
                                            <strong>
                                                {booking.eventDate
                                                    ? new Date(
                                                          booking.eventDate
                                                      ).toLocaleDateString()
                                                    : "—"}
                                            </strong>
                                        </div>

                                        <div>
                                            <span>GUESTS</span>
                                            <strong>
                                                {booking.guestCount}
                                            </strong>
                                        </div>

                                        <div>
                                            <span>TOTAL AMOUNT</span>
                                            <strong>
                                                {money(booking.totalAmount)}
                                            </strong>
                                        </div>
                                    </div>

                                    {/* Special Instructions */}
                                    {booking.specialInstructions && (
                                        <p className="dashboard-instructions">
                                            Note: {booking.specialInstructions}
                                        </p>
                                    )}

                                    {/* Cancel Booking */}
                                    {booking.status === "Pending" && (
                                        <div className="dashboard-card-actions">
                                            <button
                                                className="dashboard-cancel"
                                                disabled={busy === id}
                                                onClick={() =>
                                                    cancelBooking(id)
                                                }
                                            >
                                                {busy === id
                                                    ? "Processing..."
                                                    : "Cancel booking"}
                                            </button>
                                        </div>
                                    )}

                                    {/* Payment Action */}
                                    {(paid ||
                                        booking.status === "Completed") && (
                                        <div className="dashboard-payment-action">
                                            {paid ? (
                                                <span className="payment-paid">
                                                    Payment completed
                                                </span>
                                            ) : (
                                                <>
                                                    <span>
                                                        Payment due:{" "}
                                                        <strong>
                                                            {money(
                                                                booking.totalAmount
                                                            )}
                                                        </strong>
                                                    </span>

                                                    <button
                                                        disabled={
                                                            busy === id
                                                        }
                                                        onClick={() =>
                                                            payBooking(booking)
                                                        }
                                                    >
                                                        {busy === id
                                                            ? "Connecting..."
                                                            : "Pay now"}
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

            {/* Payment History */}
            {payments.length > 0 && (
                <section className="dashboard-bookings">
                    <div className="dashboard-section-heading">
                        <div>
                            <span className="dashboard-eyebrow">
                                TRANSACTION RECORDS
                            </span>

                            <h2>Payment history</h2>
                        </div>
                    </div>

                    <div className="dashboard-payment-list">
                        {payments.map((payment) => (
                            <div
                                className="dashboard-payment-row"
                                key={payment._id}
                            >
                                <div>
                                    <strong>
                                        {payment.transactionId || "Payment"}
                                    </strong>

                                    <span>
                                        {payment.createdAt
                                            ? new Date(
                                                  payment.createdAt
                                              ).toLocaleDateString()
                                            : ""}
                                    </span>
                                </div>

                                <strong>
                                    {money(payment.amount)}
                                </strong>

                                <span
                                    className={`booking-status status-${String(
                                        payment.status
                                    ).toLowerCase()}`}
                                >
                                    {payment.status}
                                </span>
                            </div>
                        ))}
                    </div>
                </section>
            )}
        </>
    );
}
