import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import type { ReactNode } from "react";

import "@/app/globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: {
    default: "Artisans Connect",
    template: "%s | Artisans Connect",
  },
  description:
    "Plateforme de mise en relation entre clients et artisans pour obtenir des devis par photo ou video, comparer et planifier sans appels inutiles.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <body className={`${manrope.variable} bg-background font-sans text-foreground antialiased`}>{children}</body>
    </html>
  );
}
