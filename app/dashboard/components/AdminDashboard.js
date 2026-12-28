
"use client";

export default function AdminDashboard({
  bookings,
  overview,
  loading,
  money,
  loadDashboard,
}) {
  const stats = [
    {
      label: "REGISTERED CUSTOMERS",
      value: overview.totalCustomers,
      description: "Total customer accounts",
    },
    {
      label: "CATERING MANAGERS",
      value: overview.totalManagers,
      description: "Registered business managers",
    },
    {
      label: "CATERING PACKAGES",
      value: overview.totalPackages,
      description: "Packages on the platform",
    },
    {
      label: "TOTAL BOOKINGS",
      value: overview.totalBookings,
      description: "All platform bookings",
    },
    {
      label: "COMPLETED EVENTS",
      value: overview.totalCompletedEvents,
      description: "Successfully completed events",
    },
    {
      label: "REVENUE RECEIVED",
      value: money(overview.totalRevenueReceived),
      description: "Payments successfully received",
    },
  ];

  return (
    <>
      <section className="dashboard-stats admin-overview-stats">
        {stats.map((stat) => (
          <article className="dashboard-stat" key={stat.label}>
            <span>{stat.label}</span>
            <strong>
              {loading ? "..." : stat.value}
            </strong>
            <small>{stat.description}</small>
          </article>
        ))}
      </section>

      <section className="dashboard-bookings">
        <div className="dashboard-section-heading">
          <div>
            <span className="dashboard-eyebrow">
              PLATFORM MANAGEMENT
            </span>
            <h2>All bookings</h2>
            <p>Monitor customer bookings across CaterPro.</p>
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
            Loading platform data...
          </div>
        ) : bookings.length === 0 ? (
          <div className="dashboard-empty">
            <h3>No bookings found</h3>
            <p>Customer booking activity will appear here.</p>
          </div>
        ) : (
          <div className="dashboard-booking-list">
            {bookings.map((booking) => (
              <article
                className="dashboard-booking-card"
                key={booking._id}
              >
                <div className="dashboard-booking-top">
                  <div>
                    <span className="dashboard-booking-id">
                      BOOKING #
                      {String(booking._id).slice(-7).toUpperCase()}
                    </span>

                    <h3>
                      {booking.package?.name ||
                        booking.packageSnapshot?.name ||
                        "Catering package"}
                    </h3>

                    <p>
                      {booking.eventType} · {booking.eventLocation}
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
                    <strong>{booking.guestCount}</strong>
                  </div>

                  <div>
                    <span>TOTAL AMOUNT</span>
                    <strong>{money(booking.totalAmount)}</strong>
                  </div>

                  <div>
                    <span>CUSTOMER</span>
                    <strong>
                      {booking.customerName ||
                        booking.customer?.name ||
                        "Customer"}
                    </strong>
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
