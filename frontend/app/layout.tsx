import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ISO-GEN Pipeline",
  description: "Isometric Drawing to Automated MTO Generator",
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
