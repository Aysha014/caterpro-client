
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import DashboardSidebar from "../../../components/DashboardSidebar";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export default function CustomerBookingDetailsPage() {
  const { id } = useParams();
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [booking, setBooking] = useState(null);
  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDetails() {
      const token = sessionStorage.getItem("caterpro_token");
      const savedUser = sessionStorage.getItem("caterpro_user");

      if (!token) {
        router.push("/login");
        return;
      }

      try {
        setUser(savedUser ? JSON.parse(savedUser) : {});

        const [bookingResponse, paymentResponse] = await Promise.all([
          fetch(`${API}/api/bookings/${id}`, {
            headers: { Authorization: `Bearer ${token}` },
            credentials: "include",
          }),
          fetch(`${API}/api/payments/my-payments`, {
            headers: { Authorization: `Bearer ${token}` },
            credentials: "include",
          }),
        ]);

        const bookingResult = await bookingResponse.json();
        const paymentResult = await paymentResponse.json();

        if (!bookingResponse.ok) {
          throw new Error(
            bookingResult.message || "Unable to load booking details."
          );
        }

        if (!paymentResponse.ok) {
          throw new Error(
            paymentResult.message || "Unable to load payment information."
          );
        }

        const bookingData = bookingResult.data;
        setBooking(bookingData);

        const matchedPayment = (paymentResult.data || []).find((item) => {
          const bookingId =
            typeof item.booking === "object"
              ? item.booking?._id
              : item.booking;

          return String(bookingId) === String(id);
        });

        setPayment(matchedPayment || null);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    }

    if (id) {
      loadDetails();
    }
  }, [id, router]);

  function logout() {
    sessionStorage.removeItem("caterpro_token");
    sessionStorage.removeItem("caterpro_user");
    window.dispatchEvent(new Event("caterpro-auth-change"));
    router.push("/login");
  }

  function money(amount) {
    return `৳${Number(amount || 0).toLocaleString("en-BD")}`;
  }

  const menuItems =
    booking?.packageSnapshot?.menuItems ||
    booking?.package?.menuItems ||
    [];

  const status = booking?.status || "Pending";

  const statusClass = status.toLowerCase().replace(/\s+/g, "-");

  const progressSteps = [
    "Pending",
    "Confirmed",
    "Preparation",
    "In Progress",
    "Completed",
  ];

  const currentStep = progressSteps.indexOf(status);

  if (loading) {
    return (
      <div className="dashboard-page">
        <DashboardSidebar
          role="customer"
          user={user}
          onLogout={logout}
        />

        <main className="dashboard-content">
          <p>Loading booking details...</p>
        </main>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <DashboardSidebar
        role="customer"
        user={user}
        onLogout={logout}
      />

      <main className="dashboard-content">
        <div className="booking-details-page">
          <Link
            href="/dashboard/customer/bookings"
            className="booking-details-back"
          >
            ← Back to My Bookings
          </Link>

          <header className="booking-details-heading">
            <p>Customer Workspace</p>
            <h1>Booking Details</h1>
          </header>

          {error ? (
            <div className="error-message">{error}</div>
          ) : booking ? (
            <>
              {/* Booking Information */}
              <section className="booking-detail-card">
                <div className="booking-detail-hero">
                  <div>
                    <span className="booking-detail-label">
                      BOOKING INFORMATION
                    </span>

                    <h2>
                      {booking.packageSnapshot?.name ||
                        booking.package?.name ||
                        "Catering Package"}
                    </h2>

                    <p>{booking.eventType || "Catering Event"}</p>
                  </div>

                  <span
                    className={`booking-detail-status ${statusClass}`}
                  >
                    {status}
                  </span>
                </div>

                <div className="booking-detail-info-grid">
                  <div className="booking-detail-info">
                    <span>Event Date</span>
                    <strong>
                      {booking.eventDate
                        ? new Date(
                            booking.eventDate
                          ).toLocaleDateString()
                        : "—"}
                    </strong>
                  </div>

                  <div className="booking-detail-info">
                    <span>Event Location</span>
                    <strong>{booking.eventLocation || "—"}</strong>
                  </div>

                  <div className="booking-detail-info">
                    <span>Guest Count</span>
                    <strong>{booking.guestCount || 0}</strong>
                  </div>

                  <div className="booking-detail-info">
                    <span>Price Per Person</span>
                    <strong>
                      {money(
                        booking.pricePerPerson ??
                          booking.packageSnapshot?.pricePerPerson
                      )}
                    </strong>
                  </div>
                </div>

                {/* Order Summary */}
                <div className="booking-order-summary">
                  <h3>Order Summary</h3>

                  <div className="booking-order-row">
                    <span>Package</span>
                    <strong>
                      {booking.packageSnapshot?.name ||
                        booking.package?.name ||
                        "Catering Package"}
                    </strong>
                  </div>

                  <div className="booking-order-row">
                    <span>Number of Guests</span>
                    <strong>{booking.guestCount || 0}</strong>
                  </div>

                  <div className="booking-order-row">
                    <span>Price Per Person</span>
                    <strong>
                      {money(
                        booking.pricePerPerson ??
                          booking.packageSnapshot?.pricePerPerson
                      )}
                    </strong>
                  </div>

                  <div className="booking-order-row booking-order-total">
                    <span>Total Amount</span>
                    <strong>{money(booking.totalAmount)}</strong>
                  </div>
                </div>

                {/* Special Instructions */}
                <h3>Special Instructions</h3>

                <div className="booking-instructions">
                  {booking.specialInstructions ||
                    "No special instructions provided."}
                </div>
              </section>

              {/* Included Menu */}
              <section className="booking-detail-card">
                <h2>Included Menu</h2>

                {menuItems.length === 0 ? (
                  <p>Menu information is not available.</p>
                ) : (
                  <div className="booking-menu-grid">
                    {menuItems.map((item, index) => (
                      <div
                        className="booking-menu-item"
                        key={item._id || index}
                      >
                        <strong>{item.name}</strong>

                        <span>
                          {item.foodCategory || "Menu Item"}
                        </span>

                        <p>
                          {item.description ||
                            "No description available."}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Booking Progress */}
              <section className="booking-detail-card">
                <h2>Booking Progress</h2>

                <p>
                  Current Status: <strong>{status}</strong>
                </p>

                <p>
                  Your booking progress is updated by the catering
                  manager.
                </p>

                <div className="booking-progress-track">
                  {progressSteps.map((step, index) => {
                    const isActive =
                      currentStep >= 0 && index <= currentStep;

                    return (
                      <div
                        key={step}
                        className={`booking-progress-step ${
                          isActive ? "active" : ""
                        }`}
                      >
                        {step}
                      </div>
                    );
                  })}
                </div>

                {status === "Rejected" && (
                  <p className="profile-note">
                    This booking was rejected by the catering manager.
                  </p>
                )}

                {status === "Cancelled" && (
                  <p className="profile-note">
                    This booking has been cancelled.
                  </p>
                )}
              </section>

              {/* Payment Information */}
              <section className="booking-detail-card">
                <h2>Payment Information</h2>

                <div className="booking-payment-summary">
                  <div>
                    <p>
                      Payment Status:{" "}
                      <strong>{payment?.status || "Unpaid"}</strong>
                    </p>

                    <p>
                      Amount:{" "}
                      <strong>
                        {money(payment?.amount || booking.totalAmount)}
                      </strong>
                    </p>

                    <p>
                      Gateway:{" "}
                      <strong>
                        {payment?.gateway || "SSLCommerz"}
                      </strong>
                    </p>

                    <p>
                      Transaction ID:{" "}
                      <strong>
                        {payment?.transactionId || "Not paid yet"}
                      </strong>
                    </p>
                  </div>

                  {payment?.status === "Paid" ? (
                    <span className="booking-payment-paid">
                      ✓ Payment Successful
                    </span>
                  ) : (
                    <span className="payment-waiting-label">
                      {status === "Completed"
                        ? "Payment is pending."
                        : "Payment is available after service completion."}
                    </span>
                  )}
                </div>

                {status === "Completed" &&
                  payment?.status !== "Paid" && (
                    <div style={{ marginTop: "20px" }}>
                      <Link
                        href="/dashboard/customer/bookings"
                        className="booking-detail-back-button"
                      >
                        Return to My Bookings to Pay
                      </Link>
                    </div>
                  )}
              </section>
            </>
          ) : (
            <section className="booking-detail-card">
              <h2>Booking Not Found</h2>
              <p>We could not find this booking.</p>

              <Link
                href="/dashboard/customer/bookings"
                className="booking-detail-back-button"
              >
                Back to My Bookings
              </Link>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
