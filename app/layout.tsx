import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RedHope | Blood Donation Community",
  description:
    "Find blood donors, create donation requests, and help save lives with RedHope.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}