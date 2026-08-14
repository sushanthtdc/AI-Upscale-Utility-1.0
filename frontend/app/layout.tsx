import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Image Upscale Studio",
  description: "Multi-file image upscaling with AI-API and local Python engines.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
