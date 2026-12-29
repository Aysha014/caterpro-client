"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import DashboardSidebar from "../../components/DashboardSidebar";
import useAdminApi from "../useAdminApi";

const money = (amount) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

export default function AdminTransactionsPage() {
  const { request, ready } = useAdminApi();

  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [error, setError] = useState("");

  const loadPayments = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await request("/api/payments/admin/all");
      setPayments(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setError(err.message || "Could not load transactions.");
    } finally {
      setLoading(false);
    }
  }, [request]);

  useEffect(() => {
    if (ready) loadPayments();
  }, [ready, loadPayments]);

  const filteredPayments = useMemo(() => {
    return payments.filter((payment) => {
      const term = search.toLowerCase();

      const matchesSearch =
        (payment.transactionId || "").toLowerCase().includes(term) ||
        (payment.customer?.name || payment.customerName || "")
          .toLowerCase()
          .includes(term) ||
        String(payment.booking?._id || "").toLowerCase().includes(term) ||
        (payment.booking?.package?.name || "").toLowerCase().includes(term);

      const matchesStatus =
        status === "all" ||
        (payment.status || "").toLowerCase() === status.toLowerCase();

      return matchesSearch && matchesStatus;
    });
  }, [payments, search, status]);

  const totals = useMemo(() => {
    return payments.reduce(
      (result, payment) => {
        const amount = Number(payment.amount) || 0;
        const paymentStatus = (payment.status || "").toLowerCase();

        if (paymentStatus === "paid") {
          result.paid += amount;
          result.paidCount += 1;
        } else if (paymentStatus === "pending") {
          result.pending += amount;
          result.pendingCount += 1;
        } else if (paymentStatus === "failed") {
          result.failed += amount;
          result.failedCount += 1;
        }

        return result;
      },
      {
        paid: 0,
        pending: 0,
        failed: 0,
        paidCount: 0,
        pendingCount: 0,
        failedCount: 0,
      }
    );
  }, [payments]);

  return (
    <div className="dashboard-page">
      <DashboardSidebar role="admin" />

      <main className="dashboard-content">
        <header className="dashboard-header">
          <div>
            <p className="dashboard-eyebrow">ADMINISTRATION</p>
            <h1>Transactions</h1>
            <p>Review payment records and transaction statuses.</p>
          </div>

          <button
            className="dashboard-refresh"
            onClick={loadPayments}
            disabled={loading}
          >
            {loading ? "Loading..." : "Refresh"}
          </button>
        </header>

        {error && <div className="dashboard-alert">{error}</div>}

        <section className="admin-transaction-stats">
          <article className="admin-transaction-stat">
            <p>Paid Amount</p>
            <h3>{money(totals.paid)}</h3>
            <span>{totals.paidCount} transactions</span>
          </article>

          <article className="admin-transaction-stat">
            <p>Pending Amount</p>
            <h3>{money(totals.pending)}</h3>
            <span>{totals.pendingCount} transactions</span>
          </article>

          <article className="admin-transaction-stat">
            <p>Failed Amount</p>
            <h3>{money(totals.failed)}</h3>
            <span>{totals.failedCount} transactions</span>
          </article>
        </section>

        <section className="dashboard-bookings">
          <div className="admin-page-toolbar">
            <div>
              <p className="dashboard-eyebrow">PAYMENT RECORDS</p>
              <h2>All Transactions ({filteredPayments.length})</h2>
            </div>
          </div>

          <div className="admin-page-filters">
            <input
              type="search"
              placeholder="Search transaction or booking"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              <option value="all">All statuses</option>
              <option value="paid">Paid</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>

          {loading ? (
            <div className="dashboard-empty">Loading transactions...</div>
          ) : filteredPayments.length === 0 ? (
            <div className="dashboard-empty">No transactions found.</div>
          ) : (
            <div className="admin-page-list">
              {filteredPayments.map((payment) => (
                <article className="dashboard-booking-card" key={payment._id}>
                  <div className="dashboard-manager-heading">
                    <div>
                      <h3>{money(payment.amount)}</h3>
                      <p>
                        Transaction: {payment.transactionId || "Not available"}
                      </p>
                    </div>

                    <span
                      className={`booking-status ${
                        (payment.status || "pending").toLowerCase()
                      }`}
                    >
                      {payment.status || "Pending"}
                    </span>
                  </div>

                  <div className="dashboard-manager-info">
                    <p>
                      <strong>Customer:</strong>{" "}
                      {payment.customer?.name ||
                        payment.customerName ||
                        "Customer"}
                    </p>
                    <p>
                      <strong>Gateway:</strong>{" "}
                      {payment.gateway || "SSLCommerz"}
                    </p>
                    <p>
                      <strong>Booking:</strong>{" "}
                      {payment.booking?.package?.name ||
                        payment.booking?.eventType ||
                        "Booking"}
                    </p>
                    <p>
                      <strong>Payment date:</strong>{" "}
                      {payment.paidAt
                        ? new Date(payment.paidAt).toLocaleDateString()
                        : payment.createdAt
                          ? new Date(payment.createdAt).toLocaleDateString()
                          : "—"}
                    </p>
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