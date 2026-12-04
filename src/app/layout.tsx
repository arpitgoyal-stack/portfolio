import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { SmoothScroll } from "@/components/smooth-scroll";
import "./globals.css";

// One variable family does both jobs: condensed heavy caps for headlines
// (via the wdth axis) and regular width for everything else.
const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], axes: ["wdth"] });

export const metadata: Metadata = {
  title: "Arpit Goyal — Software Developer",
  description:
    "Software developer at HomeLane. React, Next.js and the unglamorous work that makes pages fast and forms convert.",
  openGraph: {
    title: "Arpit Goyal — Software Developer",
    description: "Fast pages, forms people finish, and the numbers to prove it.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${archivo.variable}`}>
      <body>
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}
