
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import DashboardSidebar from "../../components/DashboardSidebar";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export default function CustomerSectionPage() {
  const { section } = useParams();
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [items, setItems] = useState([]);
  const [payments, setPayments] = useState([]);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [paying, setPaying] = useState(false);
  const [payingBookingId, setPayingBookingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const titles = {
    bookings: "My Bookings",
    payments: "Payment History",
    profile: "My Profile",
  };

  useEffect(() => {
    async function loadPage() {
      const token = sessionStorage.getItem("caterpro_token");
      const savedUser = sessionStorage.getItem("caterpro_user");

      if (!token) {
        router.push("/login");
        return;
      }

      try {
        const currentUser = savedUser ? JSON.parse(savedUser) : {};

        setUser(currentUser);
        setName(currentUser.name || "");
        setPhone(currentUser.phone || "");

        if (section === "profile") {
          const response = await fetch(`${API}/api/profile/me`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            credentials: "include",
          });

          const result = await response.json();

          if (!response.ok) {
            throw new Error(
              result.message || "Unable to load your profile."
            );
          }

          setUser(result.data);
          setName(result.data.name || "");
          setPhone(result.data.phone || "");

          sessionStorage.setItem(
            "caterpro_user",
            JSON.stringify({
              ...currentUser,
              ...result.data,
            })
          );
        } else if (section === "bookings") {
          const [bookingResponse, paymentResponse] = await Promise.all([
            fetch(`${API}/api/bookings/my-bookings`, {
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
              bookingResult.message || "Unable to load bookings."
            );
          }

          if (!paymentResponse.ok) {
            throw new Error(
              paymentResult.message || "Unable to load payments."
            );
          }

          setItems(bookingResult.data || []);
          setPayments(paymentResult.data || []);
        } else if (section === "payments") {
          const response = await fetch(`${API}/api/payments/my-payments`, {
            headers: { Authorization: `Bearer ${token}` },
            credentials: "include",
          });

          const result = await response.json();

          if (!response.ok) {
            throw new Error(
              result.message || "Unable to load payment history."
            );
          }

          setItems(result.data || []);
        } else {
          router.replace("/dashboard/customer");
          return;
        }
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    }

    loadPage();
  }, [section, router]);

  function logout() {
    sessionStorage.removeItem("caterpro_token");
    sessionStorage.removeItem("caterpro_user");
    window.dispatchEvent(new Event("caterpro-auth-change"));
    router.push("/login");
  }

  function money(amount) {
    return `৳${Number(amount || 0).toLocaleString("en-BD")}`;
  }

  function getBookingPayment(booking) {
    return payments.find((payment) => {
      const bookingId =
        typeof payment.booking === "object"
          ? payment.booking?._id
          : payment.booking;

      return String(bookingId) === String(booking._id);
    });
  }

  async function updateProfile(e) {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!name.trim()) {
      setError("Please enter your name.");
      return;
    }

    if (name.trim().length < 2 || name.trim().length > 80) {
      setError("Name must be between 2 and 80 characters.");
      return;
    }

    try {
      setSaving(true);

      const token = sessionStorage.getItem("caterpro_token");

      const response = await fetch(`${API}/api/profile/me`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to update profile.");
      }

      const updatedUser = {
        ...user,
        ...result.data,
      };

      setUser(updatedUser);

      sessionStorage.setItem(
        "caterpro_user",
        JSON.stringify(updatedUser)
      );

      window.dispatchEvent(new Event("caterpro-auth-change"));

      setName(result.data.name || "");
      setPhone(result.data.phone || "");
      setSuccess("Your profile has been updated successfully.");
    } catch (err) {
      setError(err.message || "Unable to update profile.");
    } finally {
      setSaving(false);
    }
  }

  async function payBooking(booking) {
    if (!phone.trim()) {
      setError("Please enter your phone number before making payment.");
      return;
    }

    try {
      setPaying(true);
      setPayingBookingId(booking._id);
      setError("");

      const token = sessionStorage.getItem("caterpro_token");

      const response = await fetch(`${API}/api/payments/initiate`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          bookingId: booking._id,
          customerName: user?.name || "CaterPro Customer",
          customerPhone: phone.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Payment initiation failed.");
      }

      const checkoutUrl =
        result.data?.checkoutUrl || result.checkoutUrl;

      if (!checkoutUrl) {
        throw new Error("SSLCommerz checkout URL was not returned.");
      }

      window.location.href = checkoutUrl;
    } catch (err) {
      setError(err.message || "Unable to start payment.");
      setPaying(false);
      setPayingBookingId(null);
    }
  }

  if (!titles[section]) return null;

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
            <h1>{titles[section]}</h1>
          </div>
        </header>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {success && (
          <div className="success-message">
            {success}
          </div>
        )}

        {loading ? (
          <p>Loading...</p>
        ) : section === "profile" ? (
          <section className="dashboard-card customer-profile-card">
            <div className="customer-profile-heading">
              <div>
                <span className="booking-card-label">
                  ACCOUNT SETTINGS
                </span>
                <h2>Personal Information</h2>
                <p>
                  Manage your account information and contact details.
                </p>
              </div>

              <div className="customer-profile-avatar">
                {(name || user?.name || "C")
                  .charAt(0)
                  .toUpperCase()}
              </div>
            </div>

            <form onSubmit={updateProfile}>
              <div className="customer-profile-form">
                <div className="customer-profile-field">
                  <label htmlFor="customer-name">
                    Full Name
                  </label>

                  <input
                    id="customer-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    minLength={2}
                    maxLength={80}
                    required
                  />
                </div>

                <div className="customer-profile-field">
                  <label htmlFor="customer-email">
                    Email Address
                  </label>

                  <input
                    id="customer-email"
                    type="email"
                    value={user?.email || ""}
                    readOnly
                    disabled
                  />

                  <small>
                    Email address cannot be changed here.
                  </small>
                </div>

                <div className="customer-profile-field">
                  <label htmlFor="customer-phone">
                    Phone Number
                  </label>

                  <input
                    id="customer-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Enter your phone number"
                    maxLength={20}
                  />
                </div>

                <div className="customer-profile-field">
                  <label htmlFor="customer-role">
                    Account Role
                  </label>

                  <input
                    id="customer-role"
                    type="text"
                    value="Customer"
                    readOnly
                    disabled
                  />
                </div>
              </div>

              <div className="customer-profile-actions">
                <button
                  type="submit"
                  className="booking-pay-button"
                  disabled={saving}
                >
                  {saving ? "Saving Changes..." : "Save Changes"}
                </button>
              </div>
            </form>
          </section>
        ) : section === "bookings" ? (
          <div className="dashboard-list">
            {items.length === 0 ? (
              <div className="dashboard-card">
                <h3>No bookings yet</h3>
                <p>
                  Explore our catering packages and make your first booking.
                </p>

                <button
                  type="button"
                  className="booking-details-button"
                  onClick={() => router.push("/packages")}
                >
                  Explore Packages
                </button>
              </div>
            ) : (
              items.map((booking) => {
                const payment = getBookingPayment(booking);
                const paymentStatus = payment?.status || "Unpaid";
                const isCompleted = booking.status === "Completed";
                const isPaid = paymentStatus === "Paid";

                return (
                  <article
                    className="customer-booking-card"
                    key={booking._id}
                  >
                    <div className="customer-booking-top">
                      <div>
                        <span className="booking-card-label">
                          CATERING PACKAGE
                        </span>

                        <h3>
                          {booking.packageSnapshot?.name ||
                            booking.package?.name ||
                            "Catering Package"}
                        </h3>

                        <p>{booking.eventType || "Catering Event"}</p>
                      </div>

                      <span
                        className={`booking-status status-${(
                          booking.status || "pending"
                        )
                          .toLowerCase()
                          .replace(/\s+/g, "-")}`}
                      >
                        {booking.status || "Pending"}
                      </span>
                    </div>

                    <div className="customer-booking-details">
                      <div>
                        <span>Event Date</span>
                        <strong>
                          {booking.eventDate
                            ? new Date(
                                booking.eventDate
                              ).toLocaleDateString()
                            : "—"}
                        </strong>
                      </div>

                      <div>
                        <span>Location</span>
                        <strong>{booking.eventLocation || "—"}</strong>
                      </div>

                      <div>
                        <span>Guests</span>
                        <strong>{booking.guestCount || 0}</strong>
                      </div>

                      <div>
                        <span>Total Amount</span>
                        <strong>{money(booking.totalAmount)}</strong>
                      </div>
                    </div>

                    <div className="customer-booking-bottom">
                      <span>
                        Booking:{" "}
                        <strong>{booking.status || "Pending"}</strong>
                      </span>

                      <button
                        type="button"
                        className="booking-details-button"
                        onClick={() =>
                          router.push(
                            `/dashboard/customer/bookings/${booking._id}`
                          )
                        }
                      >
                        View Details →
                      </button>
                    </div>

                    <div className="booking-payment-area">
                      <div>
                        <span>Payment Status</span>
                        <strong>{paymentStatus}</strong>
                      </div>

                      {isPaid ? (
                        <span className="payment-success-label">
                          Payment Successful
                        </span>
                      ) : isCompleted ? (
                        <div className="booking-pay-actions">
                          <input
                            type="tel"
                            placeholder="Enter phone number"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                          />

                          <button
                            type="button"
                            className="booking-pay-button"
                            disabled={paying}
                            onClick={() => payBooking(booking)}
                          >
                            {paying && payingBookingId === booking._id
                              ? "Redirecting..."
                              : "Pay Now"}
                          </button>
                        </div>
                      ) : (
                        <span className="payment-waiting-label">
                          Payment available after service completion
                        </span>
                      )}
                    </div>
                  </article>
                );
              })
            )}
          </div>
        ) : section === "payments" ? (
          <div className="dashboard-list">
            {items.length === 0 ? (
              <div className="dashboard-card">
                <h3>No payment records found</h3>
                <p>Your payment transactions will appear here.</p>
              </div>
            ) : (
              items.map((payment) => (
                <article
                  className="dashboard-card"
                  key={payment._id}
                >
                  <h3>Payment Details</h3>

                  <p>
                    Transaction ID: {payment.transactionId || "—"}
                  </p>

                  <p>Amount: {money(payment.amount)}</p>
                  <p>Gateway: {payment.gateway || "SSLCommerz"}</p>

                  <p>
                    Status:{" "}
                    <strong>{payment.status || "—"}</strong>
                  </p>

                  <p>
                    Date:{" "}
                    {payment.createdAt
                      ? new Date(
                          payment.createdAt
                        ).toLocaleDateString()
                      : "—"}
                  </p>
                </article>
              ))
            )}
          </div>
        ) : null}
      </main>
    </div>
  );
}
