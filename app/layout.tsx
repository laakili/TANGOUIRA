import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ChatbotWidget from "@/components/layout/ChatbotWidget";
import PageTransition from "@/components/layout/PageTransition";
import Toaster from "@/components/ui/Toaster";
import CartDrawer from "@/components/layout/CartDrawer";
import AnnouncementBar from "@/components/layout/AnnouncementBar";
import Tracker from "@/components/layout/Tracker";
import { getSettings } from "@/lib/server/repo";
import { SITE_URL } from "@/lib/site";

// Toutes les pages lisent la base de données : rendu à chaque requête.
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const s = getSettings();
  const title = s.seoTitle || "TANGOUIRA — Explorez le Maroc Autrement";
  const description = s.seoDescription || "Visites virtuelles 360°, itinéraires IA, réservations, marketplace artisanale.";
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: `%s | ${s.siteName}` },
    description,
    keywords: s.seoKeywords,
    authors: [{ name: "Malika Tamdy & Safae Laakili" }],
    openGraph: { title, description, locale: "fr_FR", type: "website", siteName: s.siteName },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = getSettings();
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
        <main className="flex-1">
          <PageTransition>{children}</PageTransition>
        </main>
        <Footer info={{ address: settings.address, email: settings.contactEmail, phone: settings.phone, socials: settings.socials }} />
        <ChatbotWidget />
        <CartDrawer />
        <Tracker />
        {settings.announcement && <AnnouncementBar text={settings.announcement} />}
        <Toaster />
      </body>
    </html>
  );
}
