import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "BolBill — Kirana Voice Billing",
  description: "Voice-first Kirana billing web app built with Next.js",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="hi">
      <body>{children}</body>
    </html>
  );
}
