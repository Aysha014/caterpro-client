"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authRequest, getAuthToken } from "@/lib/auth";

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await authRequest("sign-in/email", form);
      const token = await getAuthToken();

      sessionStorage.setItem("caterpro_token", token);
      sessionStorage.setItem("caterpro_user", JSON.stringify(result.user));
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
          <h1>Good food starts with <span>good company.</span></h1>
          <p>Sign in to manage your events and catering experiences.</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <label htmlFor="email">Email address</label>
          <input
            id="email"
            type="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            placeholder="Enter your password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />

          {error && <p className="auth-error">{error}</p>}

          <button className="auth-submit" type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Sign in to CaterPro"}
            <span>→</span>
          </button>
        </form>

        <p className="auth-switch">
          New to CaterPro? <Link href="/register">Create an account</Link>
        </p>

        <Link href="/" className="auth-back">← Back to homepage</Link>
      </section>

      <aside className="auth-side">
        <div className="auth-side-content">
          <span className="auth-side-tag">CELEBRATE BETTER</span>
          <h2>Make every gathering <em>memorable.</em></h2>
          <p>Discover exceptional catering, connect with trusted managers, and make your next event effortless.</p>
          <div className="auth-side-bottom">Thoughtfully prepared. Beautifully served.</div>
        </div>
      </aside>
    </main>
  );
}
