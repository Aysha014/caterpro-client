
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authRequest, getAuthToken, API_URL } from "@/lib/auth";

export default function RegisterPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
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
      await authRequest("sign-up/email", {
        name: form.name,
        email: form.email,
        password: form.password,
        phone: form.phone,
      });

      if (form.accountType === "manager") {
        const token = await getAuthToken();

        const response = await fetch(
          `${API_URL}/api/manager-applications`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
            credentials: "include",
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Manager application failed.");
        }

        await authRequest("sign-out", {});
        router.push("/login?managerApplication=pending");
        return;
      }

      router.push("/login?registered=true");
    } catch (err) {
      setError(err.message || "Registration failed. Please try again.");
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
          <span className="eyebrow">JOIN OUR COMMUNITY</span>
          <h1>Let's make something <span>delicious.</span></h1>
          <p>Create your CaterPro account and get started.</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <label htmlFor="accountType">I want to register as</label>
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

          <label htmlFor="name">Full name</label>
          <input
            id="name"
            type="text"
            placeholder="Your full name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />

          <label htmlFor="email">Email address</label>
          <input
            id="email"
            type="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />

          <label htmlFor="phone">Phone number</label>
          <input
            id="phone"
            type="tel"
            placeholder="Your contact number"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            placeholder="At least 8 characters"
            minLength={8}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />

          {form.accountType === "manager" && (
            <p className="auth-notice">
              Manager accounts require administrator approval before you can
              access manager features.
            </p>
          )}

          {error && <p className="auth-error">{error}</p>}

          <button className="auth-submit" type="submit" disabled={loading}>
            {loading
              ? "Creating account..."
              : form.accountType === "manager"
                ? "Apply as Catering Manager"
                : "Create Customer Account"}
            <span>→</span>
          </button>
        </form>

        <p className="auth-switch">
          Already registered? <Link href="/login">Sign in</Link>
        </p>

        <Link href="/" className="auth-back">← Back to homepage</Link>
      </section>

      <aside className="auth-side">
        <div className="auth-side-content">
          <span className="auth-side-tag">YOUR EVENT, YOUR WAY</span>
          <h2>Great moments deserve <em>great food.</em></h2>
          <p>
            Explore curated menus, book catering packages, and enjoy a
            seamless event experience.
          </p>
          <div className="auth-side-bottom">
            One place for all your catering needs.
          </div>
        </div>
      </aside>
    </main>
  );
}
