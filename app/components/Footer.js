import Link from "next/link";

export default function Footer() {
  return (
    <footer className="global-footer">
      <div className="global-footer-container">
        <div>
          <Link href="/" className="global-brand global-footer-brand">
            <span className="global-brand-icon">C</span>
            Cater<span>Pro</span>
          </Link>
          <p>Making every occasion deliciously memorable.</p>
        </div>

        <div className="global-footer-links">
          <Link href="/">Home</Link>
          <Link href="/packages">Packages</Link>
          <Link href="/login">Login</Link>
          <Link href="/register">Get Started</Link>
        </div>

        <div className="global-footer-bottom">
          © {new Date().getFullYear()} CaterPro. All rights reserved.
        </div>
      </div>
    </footer>
  );
}