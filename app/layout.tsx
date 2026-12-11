import type { Metadata } from "next";
import { Cormorant_Garamond, Jost } from "next/font/google";
import "./globals.css";
import { SITE_URL } from "@/lib/site";

// The font variables sit on <html>: the gallery tokens live on :root and read them from there.
// Jost for wall text and controls; Cormorant Garamond for titles and placards.
const jost = Jost({ variable: "--font-jost", subsets: ["latin"], display: "swap" });
const cormorant = Cormorant_Garamond({ variable: "--font-cormorant", subsets: ["latin"], weight: ["500", "600"], style: ["normal", "italic"], display: "swap" });

const description = "An AI art gallery where every work carries its provenance. No works are filed yet.";

export const metadata: Metadata = {
  title: "AI Art Gallery | Bookchaowalit",
  description,
  keywords: ["AI art gallery", "bookchaowalit", "creative technology"],
  authors: [{ name: "Bookchaowalit", url: "https://bookchaowalit.com" }],
  creator: "Bookchaowalit",
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: "/" },
  openGraph: { type: "website", locale: "en_US", url: "/", title: "AI Art Gallery | Bookchaowalit", description, siteName: "Bookchaowalit" },
  twitter: { card: "summary_large_image", title: "AI Art Gallery | Bookchaowalit", description, creator: "@bookchaowalit" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${jost.variable} ${cormorant.variable}`}>
      <body>{children}</body>
    </html>
  );
}
