import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ChatbotWidget from "@/components/layout/ChatbotWidget";

export const metadata: Metadata = {
  title: {
    default: "TANGOUIRA — Explorez le Maroc Autrement",
    template: "%s | TANGOUIRA",
  },
  description:
    "Plateforme digitale marocaine tout-en-un : visites virtuelles 360°, itinéraires IA, réservations, marketplace artisanale. Explorez le Maroc authentique avec TANGOUIRA.",
  keywords: ["Maroc", "tourisme", "360°", "virtuel", "artisanat", "itinéraire", "Fès", "Marrakech"],
  authors: [{ name: "Malika Tamdy & Safae Laakili" }],
  openGraph: {
    title: "TANGOUIRA — Explorez le Maroc Autrement",
    description: "Visites virtuelles 360°, IA, marketplace artisanale — le Maroc comme jamais.",
    locale: "fr_FR",
    type: "website",
    siteName: "TANGOUIRA",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700;800&family=Source+Sans+3:wght@300;400;500;600;700&family=Outfit:wght@300;400;500;600;700&family=Noto+Naskh+Arabic:wght@400;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
        <ChatbotWidget />
      </body>
    </html>
  );
}
