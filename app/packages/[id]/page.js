"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export default function PackageDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState({
    eventType: "Corporate Event",
    eventDate: "",
    eventLocation: "",
    guestCount: "",
    specialInstructions: "",
  });

  useEffect(() => {
    async function load() {
      try {
        const response = await fetch(`${API_URL}/api/packages/${id}`);
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "Package not found");
        setItem(result.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    if (id) load();
  }, [id]);

  const update = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const total = item && Number(form.guestCount) >= 1
    ? Number(form.guestCount) * Number(item.pricePerPerson)
    : 0;

  async function submitBooking(event) {
    event.preventDefault();
    setError("");
    setNotice("");

    const token = sessionStorage.getItem("caterpro_token");
    const user = JSON.parse(sessionStorage.getItem("caterpro_user") || "null");

    if (!token || !user) {
      router.push("/login");
      return;
    }

    if (user.role !== "customer") {
      setError("Only customer accounts can book catering packages.");
      return;
    }

    if (Number(form.guestCount) < item.minGuests) {
      setError(`This package requires at least ${item.minGuests} guests.`);
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(`${API_URL}/api/bookings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        credentials: "include",
        body: JSON.stringify({
          packageId: item._id,
          ...form,
          guestCount: Number(form.guestCount),
        }),
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Booking could not be created");

      setNotice("Your booking request has been submitted successfully.");
      setTimeout(() => router.push("/dashboard"), 900);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <main className="detail-message">Loading package...</main>;
  if (!item) return <main className="detail-message">{error || "Package not found"}<p><Link href="/packages">← Back to packages</Link></p></main>;

  return (
    <main className="detail-page">


      <div className="detail-breadcrumb"><Link href="/packages">← All packages</Link><span>/</span>{item.category?.name || "Catering"}</div>

      <section className="detail-layout">
        <div className="detail-main">
          <div className="detail-photo" style={{ backgroundImage: item.image ? `url("${item.image}")` : "none" }}>
            {!item.image && <span>CATERPRO COLLECTION</span>}
          </div>
          <div className="detail-copy">
            <div className="catalog-category">{item.category?.name || "SPECIAL OCCASION"}</div>
            <h1>{item.name}</h1>
            <p>{item.description}</p>
            <div className="detail-stats">
              <div><strong>৳{Number(item.pricePerPerson).toLocaleString("en-BD")}</strong><span>Price per person</span></div>
              <div><strong>{item.minGuests}+</strong><span>Minimum guests</span></div>
            </div>
            {item.menuItems?.length > 0 && (
              <section className="detail-menu">
                <h2>On the menu</h2>
                <div className="detail-menu-grid">
                  {item.menuItems.map((food, index) => (
                    <div className="detail-menu-item" key={index}>
                      <span>{food.foodCategory || "MENU"}</span>
                      <h3>{food.name}</h3>
                      {food.description && <p>{food.description}</p>}
                    </div>
                  ))}
                </div>
              </section>
            )}
            {item.additionalInfo && <div className="detail-extra"><h2>Good to know</h2><p>{item.additionalInfo}</p></div>}
            {item.manager && (
              <div className="detail-manager">
                <span>YOUR CATERING PARTNER</span>
                <h3>{item.manager.businessName || item.manager.name}</h3>
                {item.manager.businessDescription && <p>{item.manager.businessDescription}</p>}
              </div>
            )}
          </div>
        </div>

        <aside className="booking-panel">
          <span className="catalog-category">MAKE IT A DATE</span>
          <h2>Plan your event.</h2>
          <p className="booking-intro">Tell us a little about your gathering. Your booking request will be sent to the catering manager.</p>

          <form onSubmit={submitBooking} className="booking-form">
            <label>Event type
              <select name="eventType" value={form.eventType} onChange={update} required>
                <option>Corporate Event</option>
                <option>Wedding</option>
                <option>Birthday</option>
                <option>Anniversary</option>
                <option>Family Gathering</option>
                <option>Other</option>
              </select>
            </label>
            <label>Event date
              <input type="datetime-local" name="eventDate" value={form.eventDate} onChange={update} min={new Date(Date.now() + 60000).toISOString().slice(0, 16)} required />
            </label>
            <label>Event location
              <input name="eventLocation" value={form.eventLocation} onChange={update} placeholder="Venue, area, city" required />
            </label>
            <label>Number of guests
              <input type="number" name="guestCount" min={item.minGuests} step="1" value={form.guestCount} onChange={update} placeholder={`Minimum ${item.minGuests}`} required />
            </label>
            <label>Special instructions <span>(optional)</span>
              <textarea name="specialInstructions" value={form.specialInstructions} onChange={update} rows="3" placeholder="Dietary needs, setup preferences..." />
            </label>

            <div className="booking-total">
              <span>Estimated total</span>
              <strong>৳{total.toLocaleString("en-BD")}</strong>
              <small>Calculated from the selected package and guest count.</small>
            </div>

            {error && <p className="booking-error">{error}</p>}
            {notice && <p className="booking-success">{notice}</p>}
            <button className="booking-submit" disabled={submitting}>
              {submitting ? "Submitting..." : "Request booking →"}
            </button>
            <small className="booking-note">No payment now. Payment is requested only after the catering service is completed.</small>
          </form>
        </aside>
      </section>
    </main>
  );
}