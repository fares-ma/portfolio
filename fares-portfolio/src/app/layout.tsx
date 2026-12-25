import type { Metadata } from "next";
import { Aref_Ruqaa, Inter, JetBrains_Mono, Playfair_Display, Space_Grotesk } from "next/font/google";
import "./globals.css";
import ClientLayoutWrapper from "@/components/layout/ClientLayoutWrapper";
import { SITE_URL } from "@/lib/site";

const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-space-grotesk" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const jetBrainsMono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains-mono" });
const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-playfair-display",
  preload: false,
});
// Lettering on the graduation cap
const arefRuqaa = Aref_Ruqaa({ subsets: ["arabic"], weight: "700", variable: "--font-aref-ruqaa", preload: false });

const fontVariables = [spaceGrotesk, inter, jetBrainsMono, playfairDisplay, arefRuqaa]
  .map((font) => font.variable)
  .join(" ");

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: '/' },
  title: 'Fares Mohamed Elsayed | Backend .NET Developer',
  description: 'Backend .NET Developer from Cairo, Egypt with 1+ year of experience in ASP.NET Core, Clean Architecture, Distributed Microservices, CQRS, and RESTful APIs.',
  openGraph: {
    title: 'Fares Mohamed Elsayed | Backend .NET Developer',
    description: 'Building scalable RESTful APIs and distributed microservices using ASP.NET Core, Clean Architecture, CQRS, Redis, and Docker.',
    url: SITE_URL,
    type: 'website',
    images: [{ url: '/images/og.jpg', width: 1200, height: 630, alt: 'Fares Mohamed, Backend .NET Developer, in a graduation gown, reading from a book' }],
  },
  twitter: { card: 'summary_large_image' },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={fontVariables}>
      <body className="min-h-full flex flex-col bg-bg text-cream font-body antialiased selection:bg-accent selection:text-bg">
        <ClientLayoutWrapper>
          {children}
        </ClientLayoutWrapper>
      </body>
    </html>
  );
}
