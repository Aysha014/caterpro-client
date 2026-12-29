
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import DashboardSidebar from "../../components/DashboardSidebar";

const API =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export default function AdminManagersPage() {
  const router = useRouter();

  const [managers, setManagers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [selectedManager, setSelectedManager] = useState(null);
  const [detailsType, setDetailsType] = useState("");
  const [details, setDetails] = useState([]);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const request = useCallback(async (path, options = {}) => {
    const token = sessionStorage.getItem("caterpro_token");

    if (!token) {
      router.replace("/login");
      throw new Error("Your session has expired. Please log in again.");
    }

    const response = await fetch(`${API}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...options.headers,
      },
      credentials: "include",
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Something went wrong.");
    }

    return result;
  }, [router]);

  const loadManagers = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await request("/api/admin/managers");
      setManagers(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setError(err.message || "Could not load managers.");
    } finally {
      setLoading(false);
    }
  }, [request]);

  useEffect(() => {
    const token = sessionStorage.getItem("caterpro_token");
    const savedUser = sessionStorage.getItem("caterpro_user");

    if (!token || !savedUser) {
      router.replace("/login");
      return;
    }

    try {
      const user = JSON.parse(savedUser);

      if (user.role !== "admin") {
        router.replace("/dashboard");
        return;
      }

      loadManagers();
    } catch {
      router.replace("/login");
    }
  }, [router, loadManagers]);

  async function toggleManagerStatus(manager) {
    const nextStatus = manager.isActive === false;

    const confirmed = window.confirm(
      `${nextStatus ? "Activate" : "Deactivate"} ${manager.name || "this manager"}?`
    );

    if (!confirmed) return;

    setBusyId(String(manager._id));
    setError("");
    setNotice("");

    try {
      await request(`/api/admin/managers/${manager._id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: nextStatus }),
      });

      setManagers((current) =>
        current.map((item) =>
          String(item._id) === String(manager._id)
            ? { ...item, isActive: nextStatus }
            : item
        )
      );

      setNotice(
        `${manager.name || "Manager"} has been ${
          nextStatus ? "activated" : "deactivated"
        }.`
      );
    } catch (err) {
      setError(err.message || "Could not update manager status.");
    } finally {
      setBusyId("");
    }
  }

  async function showDetails(manager, type) {
    setSelectedManager(manager);
    setDetailsType(type);
    setDetails([]);
    setDetailsLoading(true);
    setError("");

    try {
      const result = await request(
        `/api/admin/managers/${manager._id}/${type}`
      );

      setDetails(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setError(err.message || `Could not load manager ${type}.`);
    } finally {
      setDetailsLoading(false);
    }
  }

  function closeDetails() {
    setSelectedManager(null);
    setDetailsType("");
    setDetails([]);
  }

  return (
    <div className="dashboard-page">
      <DashboardSidebar role="admin" />

      <main className="dashboard-content">
        <header className="dashboard-header">
          <div>
            <p className="dashboard-eyebrow">ADMINISTRATION</p>
            <h1>Manage Catering Managers</h1>
            <p>Review manager accounts and manage their access.</p>
          </div>

          <div className="dashboard-header-actions">
            <button
              className="dashboard-refresh"
              onClick={loadManagers}
              disabled={loading}
            >
              {loading ? "Loading..." : "Refresh"}
            </button>
          </div>
        </header>

        {error && <div className="dashboard-alert">{error}</div>}
        {notice && <div className="dashboard-notice">{notice}</div>}

        <section className="dashboard-bookings">
          <div className="dashboard-section-heading">
            <div>
              <p className="dashboard-eyebrow">MANAGER ACCOUNTS</p>
              <h2>All Managers ({managers.length})</h2>
            </div>
          </div>

          {loading ? (
            <div className="dashboard-empty">Loading managers...</div>
          ) : managers.length === 0 ? (
            <div className="dashboard-empty">
              <div className="dashboard-empty-icon">♙</div>
              <h3>No managers found</h3>
              <p>Authorized catering managers will appear here.</p>
            </div>
          ) : (
            <div className="dashboard-manager-list">
              {managers.map((manager) => (
                <article
                  className="dashboard-booking-card"
                  key={manager._id}
                >
                  <div className="dashboard-manager-heading">
                    <div>
                      <h3>{manager.businessName || manager.name || "Unnamed Manager"}</h3>
                      <p>{manager.name || "Name not provided"}</p>
                    </div>

                    <span
                      className={`dashboard-manager-status ${
                        manager.isActive === false ? "inactive" : "active"
                      }`}
                    >
                      {manager.isActive === false ? "Inactive" : "Active"}
                    </span>
                  </div>

                  <div className="dashboard-manager-info">
                    <p><strong>Email:</strong> {manager.email || "—"}</p>
                    <p><strong>Phone:</strong> {manager.businessPhone || manager.phone || "—"}</p>
                    <p><strong>Business address:</strong> {manager.businessAddress || "—"}</p>
                    <p><strong>Joined:</strong> {manager.createdAt ? new Date(manager.createdAt).toLocaleDateString() : "—"}</p>
                  </div>

                  <div className="dashboard-manager-actions">
                    <button
                      className="dashboard-refresh"
                      onClick={() => showDetails(manager, "packages")}
                    >
                      View Packages
                    </button>

                    <button
                      className="dashboard-refresh"
                      onClick={() => showDetails(manager, "bookings")}
                    >
                      View Bookings
                    </button>

                    <button
                      className="dashboard-manager-toggle"
                      onClick={() => toggleManagerStatus(manager)}
                      disabled={busyId === String(manager._id)}
                    >
                      {busyId === String(manager._id)
                        ? "Updating..."
                        : manager.isActive === false
                          ? "Activate Manager"
                          : "Deactivate Manager"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {selectedManager && (
          <section className="dashboard-bookings dashboard-manager-details">
            <div className="dashboard-section-heading">
              <div>
                <p className="dashboard-eyebrow">MANAGER DETAILS</p>
                <h2>
                  {detailsType === "packages" ? "Packages" : "Bookings"} —{" "}
                  {selectedManager.businessName || selectedManager.name}
                </h2>
              </div>

              <button className="dashboard-refresh" onClick={closeDetails}>
                Close
              </button>
            </div>

            {detailsLoading ? (
              <div className="dashboard-empty">Loading details...</div>
            ) : details.length === 0 ? (
              <div className="dashboard-empty">
                No {detailsType} found for this manager.
              </div>
            ) : (
              <div className="dashboard-manager-detail-list">
                {details.map((item) => (
                  <article
                    className="dashboard-booking-card"
                    key={item._id}
                  >
                    <h3>
                      {detailsType === "packages"
                        ? item.name || "Unnamed package"
                        : item.package?.name || "Booking"}
                    </h3>

                    {detailsType === "packages" ? (
                      <>
                        <p>Price per person: {item.pricePerPerson ?? "—"}</p>
                        <p>Minimum guests: {item.minGuests ?? "—"}</p>
                        <p>Status: {item.isActive === false ? "Inactive" : "Active"}</p>
                      </>
                    ) : (
                      <>
                        <p>Event date: {item.eventDate ? new Date(item.eventDate).toLocaleDateString() : "—"}</p>
                        <p>Guest count: {item.guestCount ?? "—"}</p>
                        <p>Total amount: {item.totalAmount ?? "—"}</p>
                        <p>Status: {item.status || "—"}</p>
                      </>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
