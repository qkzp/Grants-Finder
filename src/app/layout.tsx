import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";
import "../styles/header.css";
import "../styles/results.css";
import "../styles/detail.css";
import "../styles/shortlist.css";
import "../styles/submit.css";

const ui = Figtree({ subsets: ["latin"], variable: "--font-ui" });
const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display" });

export const metadata: Metadata = {
  title: "FIRST Grant Finder — Grants & Sponsorships for FIRST Robotics Teams",
  description:
    "Match your FLL, FTC, or FRC team profile to eligible grants and sponsorships, avoid the FIRST registration payment trap, and export deadlines to your calendar.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#ffffff" };

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className={`${ui.variable} ${display.variable}`}>
      <body>{children}</body>
    </html>
  );
}
