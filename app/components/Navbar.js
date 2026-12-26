"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [role, setRole] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    function loadSession() {
      const token = sessionStorage.getItem("caterpro_token");
      let savedUser = {};

      try {
        savedUser = JSON.parse(sessionStorage.getItem("caterpro_user") || "{}");
      } catch {}

      let tokenRole = "";

      if (token) {
        try {
          const payload = token.split(".")[1]
            .replace(/-/g, "+")
            .replace(/_/g, "/");
          tokenRole = JSON.parse(atob(payload)).role;
        } catch {}
      }

      setUser(token ? savedUser : null);
      setRole(token ? (tokenRole || savedUser.role || "customer").toLowerCase() : "");
      setMenuOpen(false);
    }

    loadSession();
    window.addEventListener("caterpro-auth-change", loadSession);

    return () => {
      window.removeEventListener("caterpro-auth-change", loadSession);
    };
  }, [pathname]);

  function logout() {
    sessionStorage.removeItem("caterpro_token");
    sessionStorage.removeItem("caterpro_user");
    window.dispatchEvent(new Event("caterpro-auth-change"));
    setMenuOpen(false);
    router.push("/login");
  }

  const displayName = user?.name || user?.email || "User";
  const initial = displayName.charAt(0).toUpperCase();

  const roleLabel = {
    customer: "Customer account",
    manager: "Manager workspace",
    admin: "Administrator account",
  }[role] || "Account";

  return (
    <header className="global-header">
      <div className="global-nav-container">
        <Link href="/" className="global-brand">
          <span className="global-brand-icon">C</span>
          Cater<span>Pro</span>
        </Link>

        <nav className="global-nav">
          <Link href="/">Home</Link>
          <Link href="/packages">Packages</Link>
          <a href="/#how-it-works">How It Works</a>
          <a href="/#about">About</a>
        </nav>

        <div className="global-nav-actions">
          {!user ? (
            <>
              <Link href="/login" className="global-login">Login</Link>
              <Link href="/register" className="global-cta">Get Started</Link>
            </>
          ) : (
            <div className="global-account">
              <button
                type="button"
                className="global-profile-button"
                onClick={() => setMenuOpen(!menuOpen)}
                aria-label="Open account menu"
                aria-expanded={menuOpen}
              >
                <span className="global-profile-avatar">{initial}</span>
                <span className="global-profile-name">{displayName}</span>
                <span className="global-profile-chevron">{menuOpen ? "▲" : "▼"}</span>
              </button>

              {menuOpen && (
                <div className="global-profile-menu">
                  <div className="global-profile-details">
                    <strong>{displayName}</strong>
                    <span>{roleLabel}</span>
                    {user?.email && <small>{user.email}</small>}
                  </div>

                  <div className="global-profile-divider" />

                  <Link href="/dashboard" onClick={() => setMenuOpen(false)}>
                    {role === "admin"
                      ? "Admin Dashboard"
                      : role === "manager"
                        ? "Manager Dashboard"
                        : "My Dashboard"}
                  </Link>

                  {role !== "admin" && (
                    <Link href="/packages" onClick={() => setMenuOpen(false)}>
                      Browse Packages
                    </Link>
                  )}

                  <button type="button" onClick={logout}>
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}