
import type { Metadata } from "next";
import "./globals.css";
import ChatbotProvider from "@/components/chatbot/ChatbotProvider";
import { Suspense } from "react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export const metadata: Metadata = {
  title: "RedHope",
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

        <ToastContainer
          position="top-right"
          autoClose={3000}
          newestOnTop
          theme="light"
        />
      </body>
    </html>
  );
}