
import Link from "next/link";

export default function PaymentSuccessPage() {
  return (
    <main style={styles.container}>
      <section style={styles.card}>
        <div style={styles.icon}>✓</div>
        <h1>Payment Successful!</h1>
        <p>
          Your payment has been successfully verified.
          Thank you for choosing CaterPro.
        </p>
        <Link href="/dashboard/customer/payments" style={styles.button}>
          View Payment History
        </Link>
        <Link href="/dashboard/customer/bookings" style={styles.link}>
          Back to My Bookings
        </Link>
      </section>
    </main>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#fff8ef",
    padding: "24px",
  },
  card: {
    maxWidth: "480px",
    width: "100%",
    background: "#fff",
    padding: "48px 32px",
    borderRadius: "20px",
    textAlign: "center",
    boxShadow: "0 12px 40px rgba(0,0,0,0.08)",
  },
  icon: {
    width: "72px",
    height: "72px",
    margin: "0 auto 20px",
    borderRadius: "50%",
    background: "#e6f4e9",
    color: "#287a42",
    fontSize: "42px",
    display: "grid",
    placeItems: "center",
  },
  button: {
    display: "block",
    marginTop: "28px",
    padding: "14px 20px",
    borderRadius: "10px",
    background: "#54765a",
    color: "#fff",
    textDecoration: "none",
    fontWeight: "700",
  },
  link: {
    display: "inline-block",
    marginTop: "18px",
    color: "#54765a",
    textDecoration: "none",
  },
};
