import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TireTrack Pro - Tire Sales & Affiliate Tracking",
  description: "Mobile-first tire sales platform with promoter commission tracking",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}


