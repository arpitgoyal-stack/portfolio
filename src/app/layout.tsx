import type { Metadata, Viewport } from "next";
import { Kalam } from "next/font/google";
import { SmoothScroll } from "@/components/smooth-scroll";
import "./globals.css";

// Handwriting for the paper UI (header notes, loader). The 3D boards load their own font files.
const kalam = Kalam({ variable: "--font-hand", subsets: ["latin"], weight: ["400", "700"] });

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
  themeColor: "#efe6d6",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={kalam.variable}>
      <body>
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}
