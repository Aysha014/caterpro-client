
"use client";

import { useCallback, useEffect, useState } from "react";
import DashboardSidebar from "../../components/DashboardSidebar";
import useAdminApi from "../useAdminApi";

export default function ManagerApplicationsPage() {
  const { request, ready } = useAdminApi();

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadApplications = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await request("/api/manager-applications/admin");
      setApplications(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setError(err.message || "Could not load applications.");
    } finally {
      setLoading(false);
    }
  }, [request]);

  useEffect(() => {
    if (ready) loadApplications();
  }, [ready, loadApplications]);

  async function updateApplication(application, status) {
    const action = status === "approved" ? "approve" : "reject";

    if (!window.confirm(`Are you sure you want to ${action} ${application.name}'s application?`)) {
      return;
    }

    const id = String(application._id);
    setBusyId(id);
    setError("");
    setNotice("");

    try {
      await request(`/api/manager-applications/admin/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });

      setApplications((current) =>
        current.filter((item) => String(item._id) !== id)
      );

      setNotice(
        `${application.name}'s application has been ${status}.`
      );
    } catch (err) {
      setError(err.message || `Could not ${action} application.`);
    } finally {
      setBusyId("");
    }
  }

  return (
    <div className="dashboard-page">
      <DashboardSidebar role="admin" />

      <main className="dashboard-content">
        <header className="dashboard-header">
          <div>
            <p className="dashboard-eyebrow">ADMINISTRATION</p>
            <h1>Manager Applications</h1>
            <p>Review and approve new catering manager applications.</p>
          </div>

          <button
            className="dashboard-refresh"
            onClick={loadApplications}
            disabled={loading}
          >
            {loading ? "Loading..." : "Refresh"}
          </button>
        </header>

        {error && <div className="dashboard-alert">{error}</div>}
        {notice && <div className="dashboard-notice">{notice}</div>}

        <section className="dashboard-bookings">
          <div className="dashboard-section-heading">
            <div>
              <p className="dashboard-eyebrow">REVIEW QUEUE</p>
              <h2>Pending Applications ({applications.length})</h2>
            </div>
          </div>

          {loading ? (
            <div className="dashboard-empty">
              Loading applications...
            </div>
          ) : applications.length === 0 ? (
            <div className="dashboard-empty">
              <h3>No pending applications</h3>
              <p>New catering manager applications will appear here.</p>
            </div>
          ) : (
            <div className="dashboard-manager-list">
              {applications.map((application) => (
                <article
                  className="dashboard-booking-card"
                  key={application._id}
                >
                  <div className="dashboard-manager-heading">
                    <div>
                      <h3>{application.name || "Unnamed Applicant"}</h3>
                      <p>{application.email}</p>
                    </div>

                    <span className="dashboard-manager-status inactive">
                      Pending
                    </span>
                  </div>

                  <div className="dashboard-manager-info">
                    <p>
                      <strong>Phone:</strong>{" "}
                      {application.phone || "Not provided"}
                    </p>
                    <p>
                      <strong>Applied:</strong>{" "}
                      {application.managerApplicationSubmittedAt
                        ? new Date(
                            application.managerApplicationSubmittedAt
                          ).toLocaleDateString()
                        : "Not available"}
                    </p>
                  </div>

                  <div className="dashboard-manager-actions">
                    <button
                      className="dashboard-manager-toggle"
                      onClick={() =>
                        updateApplication(application, "approved")
                      }
                      disabled={busyId === String(application._id)}
                    >
                      {busyId === String(application._id)
                        ? "Updating..."
                        : "Approve"}
                    </button>

                    <button
                      className="dashboard-refresh"
                      onClick={() =>
                        updateApplication(application, "rejected")
                      }
                      disabled={busyId === String(application._id)}
                    >
                      Reject
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
