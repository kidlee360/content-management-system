import type { Metadata } from "next";
import { Bodoni_Moda, Newsreader } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";
import { SITE_NAME, SITE_TAGLINE, siteUrl } from "@/lib/site";

const bodoni = Bodoni_Moda({ subsets: ["latin"], variable: "--font-bodoni", display: "swap" });
const newsreader = Newsreader({ subsets: ["latin"], variable: "--font-newsreader", display: "swap", style: ["normal", "italic"] });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  description: SITE_TAGLINE,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${bodoni.variable} ${newsreader.variable}`}>
      <body className="antialiased">
        {children}
        <Toaster position="bottom-right" toastOptions={{ style: { background: "#F8F0E3", color: "#2B1D14", border: "1px solid #CDB89A", fontFamily: "var(--font-newsreader), Georgia, serif" } }} />
      </body>
    </html>
  );
}
