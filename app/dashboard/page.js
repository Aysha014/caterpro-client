
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import DashboardSidebar from "./components/DashboardSidebar";

import CustomerDashboard from "./components/CustomerDashboard";
import ManagerDashboard from "./components/ManagerDashboard";
import AdminDashboard from "./components/AdminDashboard";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const emptyAdminOverview = {
  totalCustomers: 0,
  totalManagers: 0,
  totalPackages: 0,
  totalBookings: 0,
  totalCompletedEvents: 0,
  totalRevenueReceived: 0,
};

export default function DashboardPage() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [role, setRole] = useState("customer");
  const [bookings, setBookings] = useState([]);
  const [payments, setPayments] = useState([]);
  const [managerPackages, setManagerPackages] = useState([]);
  const [adminOverview, setAdminOverview] = useState(emptyAdminOverview);
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const token = sessionStorage.getItem("caterpro_token");

    if (!token) {
      router.replace("/login");
      return;
    }

    let saved = {};

    try {
      saved = JSON.parse(
        sessionStorage.getItem("caterpro_user") || "{}"
      );
    } catch {}

    let tokenRole = "";

    try {
      tokenRole = JSON.parse(
        atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))
      ).role;
    } catch {}

    setUser(saved);
    setRole(tokenRole || saved.role || "customer");
    setPhone(saved.phone || "");
  }, [router]);

  async function request(path, options = {}) {
    const response = await fetch(`${API}${path}`, {
      ...options,
      headers: {
        Authorization: `Bearer ${sessionStorage.getItem("caterpro_token")}`,
        "Content-Type": "application/json",
        ...options.headers,
      },
      credentials: "include",
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.message || result.error?.message || "Request failed"
      );
    }

    return result;
  }

  async function loadDashboard() {
    setLoading(true);
    setError("");

    try {
      if (role === "manager") {
        const [bookingResult, packageResult, paymentResult] =
          await Promise.all([
            request("/api/bookings/manager"),
            request("/api/packages/my-packages"),
            request("/api/payments/manager"),
          ]);

        setBookings(bookingResult.data || []);
        setManagerPackages(packageResult.data || []);
        setPayments(paymentResult.data || []);
      } else if (role === "admin") {
        const [bookingResult, overviewResult] = await Promise.all([
          request("/api/bookings/admin/all"),
          request("/api/admin/overview"),
        ]);

        setBookings(bookingResult.data || []);
        setAdminOverview({
          ...emptyAdminOverview,
          ...overviewResult.data,
        });
        setManagerPackages([]);
        setPayments([]);
      } else {
        const result = await request("/api/bookings/my-bookings");

        setBookings(result.data || []);
        setManagerPackages([]);

        try {
          const paymentResult = await request(
            "/api/payments/my-payments"
          );

          setPayments(paymentResult.data || []);
        } catch {
          setPayments([]);
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user) loadDashboard();
  }, [user, role]);

  async function cancelBooking(id) {
    if (!confirm("Cancel this booking?")) return;

    setBusy(id);

    try {
      await request(`/api/bookings/${id}/cancel`, {
        method: "PATCH",
      });

      setNotice("Booking cancelled.");
      await loadDashboard();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  }

  async function updateStatus(id, status) {
    setBusy(id);

    try {
      await request(`/api/bookings/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });

      setNotice(`Booking status updated to ${status}.`);
      await loadDashboard();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  }

  async function payBooking(booking) {
    if (!phone.trim()) {
      setError("Enter your phone number before proceeding to payment.");
      return;
    }

    setBusy(booking._id);
    setError("");
    setNotice("");

    try {
      const result = await request("/api/payments/initiate", {
        method: "POST",
        body: JSON.stringify({
          bookingId: booking._id,
          customerName: user?.name || "CaterPro Customer",
          customerPhone: phone.trim(),
        }),
      });

      const checkoutUrl =
        result.data?.checkoutUrl || result.checkoutUrl;

      if (!checkoutUrl) {
        throw new Error(
          "Payment gateway URL unavailable. Check SSLCommerz configuration."
        );
      }

      window.location.href = checkoutUrl;
    } catch (err) {
      setError(err.message);
      setBusy("");
    }
  }

  function logout() {
    sessionStorage.removeItem("caterpro_token");
    sessionStorage.removeItem("caterpro_user");

    window.dispatchEvent(new Event("caterpro-auth-change"));
    router.push("/login");
  }

  const money = (amount) =>
    `\u09F3${Number(amount || 0).toLocaleString("en-BD")}`;

  if (!user) {
    return <main className="dashboard-loading">Loading account...</main>;
  }

  const dashboardTitle =
    role === "manager"
      ? "Booking management"
      : role === "admin"
        ? "Platform overview"
        : "Your events, beautifully planned.";

  return (
    <main className="dashboard-page">
      <DashboardSidebar
        role={role}
        user={user}
        onLogout={logout}
      />

      <section className="dashboard-content">
        <header className="dashboard-header">
          <div>
            <span className="dashboard-eyebrow">
              CATERPRO WORKSPACE
            </span>

            <h1>{dashboardTitle}</h1>

            <p>
              Welcome back, {user.name || "there"}. Here's what's happening.
            </p>
          </div>

          <div className="dashboard-header-actions">
            <span className="dashboard-role">{role}</span>

            {role === "customer" && (
              <Link
                href="/packages"
                className="dashboard-primary-link"
              >
                Explore packages
              </Link>
            )}
          </div>
        </header>

        {error && (
          <div className="dashboard-alert">{error}</div>
        )}

        {notice && (
          <div className="dashboard-notice">{notice}</div>
        )}

        {role === "customer" && (
          <CustomerDashboard
            bookings={bookings}
            payments={payments}
            phone={phone}
            setPhone={setPhone}
            loading={loading}
            busy={busy}
            money={money}
            cancelBooking={cancelBooking}
            payBooking={payBooking}
            loadDashboard={loadDashboard}
          />
        )}

        {role === "manager" && (
          <ManagerDashboard
            bookings={bookings}
            packages={managerPackages}
            payments={payments}
            loading={loading}
            busy={busy}
            money={money}
            updateStatus={updateStatus}
            loadDashboard={loadDashboard}
          />
        )}

        {role === "admin" && (
          <AdminDashboard
            bookings={bookings}
            overview={adminOverview}
            loading={loading}
            money={money}
            loadDashboard={loadDashboard}
          />
        )}
      </section>
    </main>
  );
}
