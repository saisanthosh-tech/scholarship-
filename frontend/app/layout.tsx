'use client';

import { Navbar } from "@/components/Navbar";
import "@/styles/globals.css";
import { Toaster } from "react-hot-toast";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-gray-50">
        <Navbar />
        <Toaster position="top-right" />
        {children}
      </body>
    </html>
  );
}
