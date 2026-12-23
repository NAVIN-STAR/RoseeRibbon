import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { CartDrawer } from "@/components/CartDrawer";
import { CustomHamperBuilderModal } from "@/components/CustomHamperBuilderModal";
import { FloatingWhatsAppButton } from "@/components/FloatingWhatsAppButton";
import { GTM_ID, SITE_URL, getStructuredDataJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: {
    canonical: "/",
  },
  title: {
    default: "Rosee Ribbon | Handmade Soy Candles, Crochet Flowers & Gift Hampers",
    template: "%s | Rosee Ribbon",
  },
  description:
    "Shop handcrafted botanical soy candles, everlasting crochet flowers & bouquets, and custom gift hampers for birthdays, Valentine's Day, and anniversaries. Made in Bangalore by Rosee Ribbon (Rose Ribbon) with pan-India delivery.",
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/icon.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [
      { url: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  keywords: [
    "Rosee Ribbon",
    "Rose Ribbon",
    "RoseeRibbon",
    "soy candles",
    "scented soy candles India",
    "handmade candles Bangalore",
    "crochet flowers",
    "crochet flower bouquet",
    "crochet keychains",
    "handmade accessories",
    "everlasting bouquets",
    "gift hampers",
    "birthday gift",
    "birthday gift hamper",
    "valentine gift",
    "valentine gift for her",
    "anniversary gift",
    "bespoke gifting Bangalore",
  ],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: "Rosee Ribbon",
    title: "Rosee Ribbon | Handmade Soy Candles, Crochet Flowers & Gift Hampers",
    description:
      "Botanical soy candles, everlasting crochet flower bouquets, and curated gift boxes for birthdays, Valentine's Day, and special celebrations. Handcrafted in Bangalore, delivered across India.",
    images: [
      {
        url: "/images/hampers/premium-box.jpg",
        width: 1200,
        height: 900,
        alt: "Rosee Ribbon handcrafted soy candle, crochet rose bouquet, and keepsake gift hamper",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Rosee Ribbon | Soy Candles, Crochet Flowers & Gift Hampers",
    description:
      "Handcrafted soy wax candles, everlasting crochet flowers, and custom birthday & Valentine gift hampers from Bangalore.",
    images: ["/images/hampers/premium-box.jpg"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const structuredData = getStructuredDataJsonLd();

  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="shortcut icon" href="/favicon.ico" />
        <link rel="icon" href="/icon.png" type="image/png" sizes="512x512" />
        <link rel="apple-touch-icon" href="/apple-icon.png" sizes="180x180" type="image/png" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body className="min-h-screen bg-[#FAF6F0] text-[#241517] selection:bg-[#6B1D2F] selection:text-white font-sans antialiased">
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        <Script
          id="google-tag-manager"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${GTM_ID}');`,
          }}
        />
        <CartProvider>
          {children}
          <CartDrawer />
          <CustomHamperBuilderModal />
          <FloatingWhatsAppButton />
        </CartProvider>
      </body>
    </html>
  );
}
