
"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { authRequest, getAuthToken, API_URL } from "@/lib/auth";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [form, setForm] = useState({
    email: "",
    password: "",
    accountType: "customer",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await authRequest("sign-in/email", {
        email: form.email,
        password: form.password,
      });

      const user = result.user;

      if (!user) {
        throw new Error("Unable to retrieve account information.");
      }

      // Admin accounts retain access regardless of selected account type.
      if (user.role !== "admin" && user.role !== form.accountType) {
        await authRequest("sign-out", {});

        throw new Error(
          `This account is not registered as a ${
            form.accountType === "manager"
              ? "Catering Manager"
              : "Customer"
          }. Please select the correct account type.`
        );
      }

      // Check manager application status before granting dashboard access.
      if (user.role === "customer" && form.accountType === "manager") {
        const token = await getAuthToken();

        const response = await fetch(
          `${API_URL}/api/manager-applications/status`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            credentials: "include",
          }
        );

        const application = await response.json();

        await authRequest("sign-out", {});

        if (application.status === "pending") {
          throw new Error(
            "Your Catering Manager application is pending administrator approval."
          );
        }

        if (application.status === "rejected") {
          throw new Error(
            "Your manager application was rejected. Please contact the administrator."
          );
        }

        throw new Error(
          "No manager application found for this account. Please register as a Catering Manager first."
        );
      }

      const token = await getAuthToken();

      sessionStorage.setItem("caterpro_token", token);
      sessionStorage.setItem("caterpro_user", JSON.stringify(user));

      window.dispatchEvent(new Event("caterpro-auth-change"));

      router.push("/dashboard");
    } catch (err) {
      setError(err.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-decoration auth-decoration-one" />
      <div className="auth-decoration auth-decoration-two" />

      <section className="auth-card">
        <Link href="/" className="auth-brand">
          <span className="auth-brand-icon">C</span>
          CaterPro
        </Link>

        <div className="auth-heading">
          <span className="eyebrow">WELCOME BACK</span>
          <h1>
            Good food starts with <span>good company.</span>
          </h1>
          <p>
            Sign in to manage your events and catering experiences.
          </p>
        </div>

        {searchParams.get("registered") === "true" && (
          <p className="auth-notice">
            Your customer account has been created. Please sign in.
          </p>
        )}

        {searchParams.get("managerApplication") === "pending" && (
          <p className="auth-notice">
            Your manager application has been submitted. You can sign in
            after administrator approval.
          </p>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <label htmlFor="accountType">Sign in as</label>

          <select
            id="accountType"
            value={form.accountType}
            onChange={(e) =>
              setForm({ ...form, accountType: e.target.value })
            }
          >
            <option value="customer">Customer</option>
            <option value="manager">Catering Manager</option>
          </select>

          <label htmlFor="email">Email address</label>

          <input
            id="email"
            type="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={(e) =>
              setForm({ ...form, email: e.target.value })
            }
            required
          />

          <label htmlFor="password">Password</label>

          <input
            id="password"
            type="password"
            placeholder="Enter your password"
            value={form.password}
            onChange={(e) =>
              setForm({ ...form, password: e.target.value })
            }
            required
          />

          {error && <p className="auth-error">{error}</p>}

          <button
            className="auth-submit"
            type="submit"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign in to CaterPro"}
            <span>→</span>
          </button>
        </form>

        <p className="auth-switch">
          New to CaterPro?{" "}
          <Link href="/register">Create an account</Link>
        </p>

        <Link href="/" className="auth-back">
          ← Back to home
        </Link>
      </section>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="auth-page">
          <section className="auth-card">
            <p>Loading login page...</p>
          </section>
        </main>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
