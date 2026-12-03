// app/layout.tsx
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { ArtFilesProvider } from "@/components/ArtFiles";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { getArtFiles } from "@/lib/art-files";
import "./globals.css";

// Local font files (app/fonts), so dev and build never depend on Google Fonts being reachable.
// Both are variable fonts: one latin file per family covers every weight we use.
// Orbitron: titles, headings, timer digits (500–900). Montserrat: UI and body text (400–700).
const orbitron = localFont({
  src: [{ path: "./fonts/Orbitron-latin-variable.woff2", weight: "400 900", style: "normal" }],
  variable: "--font-orbitron",
  display: "swap",
});
const montserrat = localFont({
  src: [{ path: "./fonts/Montserrat-latin-variable.woff2", weight: "100 900", style: "normal" }],
  variable: "--font-montserrat",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Blackout at Station 9",
  description: "An escape room game built with Next.js, React and TypeScript.",
};

export const viewport: Viewport = {
  themeColor: "#0b1020", // --color-navy (metadata can't read CSS variables)
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="dark">
      <body className={`${orbitron.variable} ${montserrat.variable} antialiased`}>
        <ArtFilesProvider files={getArtFiles()}>
          <TooltipProvider delay={300}>{children}</TooltipProvider>
        </ArtFilesProvider>
        <Toaster theme="dark" position="top-center" />
      </body>
    </html>
  );
}
