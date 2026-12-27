
import Link from "next/link";

export default function PaymentFailedPage() {
  return (
    <main style={styles.container}>
      <section style={styles.card}>
        <div style={styles.icon}>!</div>
        <h1>Payment Unsuccessful</h1>
        <p>
          Your payment could not be completed.
          You can return to your bookings and try again.
        </p>
        <Link href="/dashboard/customer/bookings" style={styles.button}>
          Return to My Bookings
        </Link>
        <Link href="/dashboard/customer/payments" style={styles.link}>
          View Payment History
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
    background: "#fde9e5",
    color: "#d94b35",
    fontSize: "42px",
    fontWeight: "700",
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
