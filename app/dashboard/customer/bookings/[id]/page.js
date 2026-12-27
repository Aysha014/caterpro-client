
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

    if (id) loadDetails();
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

  if (loading) {
    return <div className="dashboard-page"><p>Loading booking details...</p></div>;
  }

  return (
    <div className="dashboard-page">
      <DashboardSidebar
        role="customer"
        user={user}
        onLogout={logout}
      />

      <main className="dashboard-content">
        <header className="dashboard-header">
          <div>
            <p>Customer Workspace</p>
            <h1>Booking Details</h1>
          </div>
          <Link
            href="/dashboard/customer/bookings"
            className="booking-details-button"
          >
            Back to Bookings
          </Link>
        </header>

        {error ? (
          <div className="error-message">{error}</div>
        ) : booking ? (
          <>
            <section className="dashboard-card">
              <div className="customer-booking-top">
                <div>
                  <span className="booking-card-label">BOOKING INFORMATION</span>
                  <h2>
                    {booking.packageSnapshot?.name ||
                      booking.package?.name ||
                      "Catering Package"}
                  </h2>
                  <p>{booking.eventType || "Catering Event"}</p>
                </div>

                <span className="booking-status">
                  {booking.status}
                </span>
              </div>

              <div className="customer-booking-details">
                <div>
                  <span>Event Date</span>
                  <strong>
                    {booking.eventDate
                      ? new Date(booking.eventDate).toLocaleDateString()
                      : "—"}
                  </strong>
                </div>
                <div>
                  <span>Location</span>
                  <strong>{booking.eventLocation || "—"}</strong>
                </div>
                <div>
                  <span>Guest Count</span>
                  <strong>{booking.guestCount || 0}</strong>
                </div>
                <div>
                  <span>Price Per Person</span>
                  <strong>
                    {money(
                      booking.pricePerPerson ??
                      booking.packageSnapshot?.pricePerPerson
                    )}
                  </strong>
                </div>
              </div>

              <h3>Order Summary</h3>
              <p>Package: {booking.packageSnapshot?.name || booking.package?.name || "Catering Package"}</p>
              <p>Number of Guests: {booking.guestCount}</p>
              <p>
                <strong>Total Amount: {money(booking.totalAmount)}</strong>
              </p>

              <h3>Special Instructions</h3>
              <p>{booking.specialInstructions || "No special instructions."}</p>
            </section>

            <section className="dashboard-card">
              <h2>Included Menu</h2>

              {(booking.packageSnapshot?.menuItems ||
                booking.package?.menuItems ||
                []).length === 0 ? (
                <p>Menu information is not available.</p>
              ) : (
                <div className="dashboard-list">
                  {(booking.packageSnapshot?.menuItems ||
                    booking.package?.menuItems ||
                    []).map((item, index) => (
                    <div key={item._id || index}>
                      <strong>{item.name}</strong>
                      <p>{item.foodCategory || "Menu Item"}</p>
                      <p>{item.description || ""}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="dashboard-card">
              <h2>Booking Progress</h2>
              <p>Current Status: <strong>{booking.status}</strong></p>
              <p>
                Your booking progress is updated by the catering manager.
              </p>
            </section>

            <section className="dashboard-card">
              <h2>Payment Information</h2>
              <p>
                Payment Status:{" "}
                <strong>{payment?.status || "Unpaid"}</strong>
              </p>
              <p>Amount: {money(payment?.amount || booking.totalAmount)}</p>
              <p>Gateway: {payment?.gateway || "SSLCommerz"}</p>
              <p>Transaction ID: {payment?.transactionId || "Not paid yet"}</p>

              {booking.status === "Completed" &&
                payment?.status !== "Paid" && (
                  <Link
                    href="/dashboard/customer/bookings"
                    className="booking-details-button"
                  >
                    Return to My Bookings to Pay
                  </Link>
                )}
            </section>
          </>
        ) : null}
      </main>
    </div>
  );
}
