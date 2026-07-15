import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FieldDesk - Ticket Management Dashboard",
  description:
    "A multi-organization ticket management platform for trekking and expedition operations.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
