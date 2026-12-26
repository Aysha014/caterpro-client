import "./globals.css";
import SiteChrome from "./components/SiteChrome";

export const metadata = {
  title: "CaterPro | Exceptional Catering, Made Simple",
  description:
    "Discover premium catering packages for corporate events, weddings, celebrations, and special occasions with CaterPro.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  );
}