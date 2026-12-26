import "./globals.css";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import AIAssistant from "./components/AIAssistant";

export const metadata = {
  title: "CaterPro | Exceptional Catering, Made Simple",
  description:
    "Discover premium catering packages for corporate events, weddings, celebrations, and special occasions with CaterPro.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        {children}
        <Footer />
        <AIAssistant />
      </body>
    </html>
  );
}
