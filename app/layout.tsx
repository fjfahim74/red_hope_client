
import type { Metadata } from "next";
import "./globals.css";
import ChatbotProvider from "@/components/chatbot/ChatbotProvider";
import { Suspense } from "react";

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
      <body className="min-h-screen antialiased">
        <Suspense fallback={null}>
          <ChatbotProvider>
            {children}
          </ChatbotProvider>
        </Suspense>
      </body>
    </html>
  );
}
