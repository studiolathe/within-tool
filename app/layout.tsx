import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Within — Composition Tool",
  description: "Generative animation tool for the Within brand identity.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
