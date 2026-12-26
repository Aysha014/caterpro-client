"use client";

const statusTransitions = {
  Pending: ["Confirmed", "Rejected"],
  Confirmed: ["Preparation", "Rejected"],
  Preparation: ["In Progress", "Rejected"],
  "In Progress": ["Completed"],
};

export default function ManagerDashboard({
  bookings,
  loading,
  busy,
  money,
  updateStatus,
  loadDashboard,
}) {
  const stats = [
    ["TOTAL BOOKINGS", bookings.length, "Assigned event requests"],
    ["PENDING", bookings.filter(b => b.status === "Pending").length, "Awaiting action"],
    ["IN PROGRESS", bookings.filter(b => ["Preparation", "In Progress"].includes(b.status)).length, "Active events"],
    ["COMPLETED", bookings.filter(b => b.status === "Completed").length, "Finished events"],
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
            <span className="dashboard-eyebrow">MANAGEMENT WORKSPACE</span>
            <h2>Incoming bookings</h2>
          </div>
          <button onClick={loadDashboard} className="dashboard-refresh">
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="dashboard-empty">Loading bookings...</div>
        ) : bookings.length === 0 ? (
          <div className="dashboard-empty">
            <h3>No assigned bookings yet</h3>
            <p>New customer requests assigned to you will appear here.</p>
          </div>
        ) : (
          <div className="dashboard-booking-list">
            {bookings.map(booking => {
              const id = booking._id;
              const nextStatuses = statusTransitions[booking.status] || [];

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
                          onChange={e => {
                            if (e.target.value) updateStatus(id, e.target.value);
                          }}
                        >
                          <option value="">Choose next status</option>
                          {nextStatuses.map(status => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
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