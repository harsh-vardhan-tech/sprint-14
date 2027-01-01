import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TaskMatrix | Walking Skeleton",
  description: "JWT authentication and protected dashboard MVP"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
