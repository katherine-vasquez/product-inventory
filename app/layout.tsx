import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Product Inventory",
  description: "Keep track of products, prices, and stock.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
