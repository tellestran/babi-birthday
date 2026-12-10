import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./typewriter.css";

export const metadata: Metadata = {
  title: "Audacity — Portraits of my friends",
  description: "Audacity. The Art of never losing faith in Womanhood.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
