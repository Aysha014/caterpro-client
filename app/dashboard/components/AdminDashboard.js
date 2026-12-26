"use client";

export default function AdminDashboard({
  bookings,
  loading,
  money,
  loadDashboard,
}) {
  const stats = [
    ["TOTAL BOOKINGS", bookings.length, "Platform-wide bookings"],
    ["PENDING", bookings.filter(b => b.status === "Pending").length, "Awaiting confirmation"],
    ["COMPLETED", bookings.filter(b => b.status === "Completed").length, "Finished events"],
    [
      "TOTAL VALUE",
      money(bookings.reduce((sum, b) => sum + Number(b.totalAmount || 0), 0)),
      "Total booking value",
    ],
  ];

  return (
    <>
      <div className="dashboard-stats">
        {stats.map(([label, value, description]) => (
          <div className="dashboard-stat" key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
            <small>{description}</small>
          </div>
        ))}
      </div>

      <section className="dashboard-bookings">
        <div className="dashboard-section-heading">
          <div>
            <span className="dashboard-eyebrow">PLATFORM MANAGEMENT</span>
            <h2>All bookings</h2>
          </div>
          <button onClick={loadDashboard} className="dashboard-refresh">
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="dashboard-empty">Loading bookings...</div>
        ) : bookings.length === 0 ? (
          <div className="dashboard-empty">
            <h3>No bookings found</h3>
            <p>Customer booking activity will appear here.</p>
          </div>
        ) : (
          <div className="dashboard-booking-list">
            {bookings.map(booking => (
              <article className="dashboard-booking-card" key={booking._id}>
                <div className="dashboard-booking-top">
                  <div>
                    <span className="dashboard-booking-id">
                      BOOKING #{String(booking._id).slice(-7).toUpperCase()}
                    </span>
                    <h3>{booking.package?.name || "Catering package"}</h3>
                    <p>{booking.eventType} · {booking.eventLocation}</p>
                  </div>
                  <span className={`booking-status status-${String(booking.status).toLowerCase().replace(/\s+/g, "-")}`}>
                    {booking.status}
                  </span>
                </div>

                <div className="dashboard-booking-details">
                  <div>
                    <span>EVENT DATE</span>
                    <strong>{booking.eventDate ? new Date(booking.eventDate).toLocaleDateString() : "—"}</strong>
                  </div>
                  <div>
                    <span>GUESTS</span>
                    <strong>{booking.guestCount}</strong>
                  </div>
                  <div>
                    <span>TOTAL AMOUNT</span>
                    <strong>{money(booking.totalAmount)}</strong>
                  </div>
                  <div>
                    <span>CUSTOMER</span>
                    <strong>{booking.customerName || booking.customer?.name || "Customer"}</strong>
                  </div>
                  <div>
                    <span>MANAGER ID</span>
                    <strong>{booking.manager || "—"}</strong>
                  </div>
                </div>

                {booking.specialInstructions && (
                  <p className="dashboard-instructions">
                    Note: {booking.specialInstructions}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}