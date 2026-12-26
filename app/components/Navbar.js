import Link from "next/link";

export default function Navbar() {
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
          <Link href="/login" className="global-login">Login</Link>
          <Link href="/register" className="global-cta">Get Started</Link>
        </div>
      </div>
    </header>
  );
}