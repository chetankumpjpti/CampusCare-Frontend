import "./globals.css";

export const metadata = {
  title: "CampusCare AI | Campus Management",
  description: "Smart Campus Management Platform",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}