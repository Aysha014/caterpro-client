
"use client";

const statusTransitions = {
  Pending: ["Confirmed", "Rejected"],
  Confirmed: ["Preparation"],
  Preparation: ["In Progress"],
  "In Progress": ["Completed"],
};

export default function ManagerDashboard({
  bookings = [],
  packages = [],
  payments = [],
  loading,
  busy,
  money,
  updateStatus,
  loadDashboard,
}) {
  const completedBookings = bookings.filter(
    (booking) => booking.status === "Completed"
  );

  const confirmedBookings = bookings.filter(
    (booking) => booking.status === "Confirmed"
  );

  const paidPayments = payments.filter(
    (payment) => payment.status === "Paid"
  );

  const paidBookingIds = new Set(
    paidPayments
      .map((payment) => {
        const booking = payment.booking;
        return typeof booking === "object" ? booking?._id : booking;
      })
      .filter(Boolean)
      .map(String)
  );

  const awaitingPaymentBookings = completedBookings.filter(
    (booking) => !paidBookingIds.has(String(booking._id))
  );

  const totalRevenue = completedBookings.reduce(
    (total, booking) => total + Number(booking.totalAmount || 0),
    0
  );

  const revenueReceived = paidPayments.reduce(
    (total, payment) => total + Number(payment.amount || 0),
    0
  );

  const activePackages = packages.filter(
    (pkg) => pkg.isActive !== false
  );

  const stats = [
    {
      label: "TOTAL CATERING PACKAGES",
      value: activePackages.length,
      description: "Currently active packages",
    },
    {
      label: "TOTAL BOOKING REQUESTS",
      value: bookings.length,
      description: "All assigned booking requests",
    },
    {
      label: "CONFIRMED BOOKINGS",
      value: confirmedBookings.length,
      description: "Confirmed events",
    },
    {
      label: "COMPLETED EVENTS",
      value: completedBookings.length,
      description: "Successfully delivered events",
    },
    {
      label: "TOTAL REVENUE",
      value: money(totalRevenue),
      description: "Value of completed events",
    },
    {
      label: "AWAITING PAYMENT",
      value: awaitingPaymentBookings.length,
      description: "Completed events awaiting customer payment",
    },
  ];

  return (
    <>
      <section className="dashboard-stats">
        {stats.map((stat) => (
          <div className="dashboard-stat" key={stat.label}>
            <span>{stat.label}</span>
            <strong>{stat.value}</strong>
            <small>{stat.description}</small>
          </div>
        ))}
      </section>

      <section className="dashboard-bookings">
        <div className="dashboard-section-heading">
          <div>
            <span className="dashboard-eyebrow">
              FINANCIAL SUMMARY
            </span>
            <h2>Payment &amp; Revenue Overview</h2>
          </div>

          <button
            onClick={loadDashboard}
            className="dashboard-refresh"
            disabled={loading}
          >
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        <div className="dashboard-stats">
          <div className="dashboard-stat">
            <span>TOTAL REVENUE RECEIVED</span>
            <strong>{money(revenueReceived)}</strong>
            <small>Successfully received payments</small>
          </div>

          <div className="dashboard-stat">
            <span>SUCCESSFUL TRANSACTIONS</span>
            <strong>{paidPayments.length}</strong>
            <small>Payments with Paid status</small>
          </div>
        </div>
      </section>

      <section className="dashboard-bookings">
        <div className="dashboard-section-heading">
          <div>
            <span className="dashboard-eyebrow">
              MANAGEMENT WORKSPACE
            </span>
            <h2>Booking Requests &amp; Events</h2>
          </div>
        </div>

        {loading ? (
          <div className="dashboard-empty">
            Loading dashboard data...
          </div>
        ) : bookings.length === 0 ? (
          <div className="dashboard-empty">
            <h3>No assigned bookings yet</h3>
            <p>
              New customer requests assigned to you will appear here.
            </p>
          </div>
        ) : (
          <div className="dashboard-booking-list">
            {bookings.map((booking) => {
              const id = booking._id;
              const nextStatuses =
                statusTransitions[booking.status] || [];

              return (
                <article
                  className="dashboard-booking-card"
                  key={id}
                >
                  <div className="dashboard-booking-top">
                    <div>
                      <span className="dashboard-booking-id">
                        BOOKING #{String(id).slice(-7).toUpperCase()}
                      </span>

                      <h3>
                        {booking.packageSnapshot?.name ||
                          booking.package?.name ||
                          "Catering package"}
                      </h3>

                      <p>
                        {booking.eventType} · {booking.eventLocation}
                      </p>
                    </div>

                    <span
                      className={`booking-status status-${String(
                        booking.status
                      ).toLowerCase().replace(/\s+/g, "-")}`}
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
                        {booking.customerName || "Customer"}
                      </strong>
                    </div>
                  </div>

                  <div className="dashboard-booking-details">
                    <div>
                      <span>CUSTOMER EMAIL</span>
                      <strong>
                        {booking.customerEmail || "Not available"}
                      </strong>
                    </div>

                    <div>
                      <span>CUSTOMER PHONE</span>
                      <strong>
                        {booking.customerPhone || "Not available"}
                      </strong>
                    </div>
                  </div>

                  {booking.specialInstructions && (
                    <p className="dashboard-instructions">
                      Note: {booking.specialInstructions}
                    </p>
                  )}

                  {nextStatuses.length > 0 && (
                    <div className="dashboard-card-actions">
                      <label>
                        Update status
                        <select
                          disabled={busy === id}
                          defaultValue=""
                          onChange={(event) => {
                            const status = event.target.value;

                            if (status) {
                              updateStatus(id, status);
                              event.target.value = "";
                            }
                          }}
                        >
                          <option value="">
                            Choose next status
                          </option>

                          {nextStatuses.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                  )}

                  {booking.status === "Completed" && (
                    <p className="dashboard-instructions">
                      {paidBookingIds.has(String(id))
                        ? "Payment received."
                        : "Service completed. Awaiting customer payment."}
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}
