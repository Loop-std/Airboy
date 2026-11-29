import type { Metadata, Viewport } from "next";
import {
  Cormorant_Garamond,
  IBM_Plex_Mono,
  Inter,
  Manrope,
  Noto_Sans_Devanagari,
  Noto_Sans_Telugu,
  Poppins,
} from "next/font/google";
import { LanguageProvider } from "@/components/providers/LanguageProvider";
import { dictionaries } from "@/data/dictionary";
import { site } from "@/data/site";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const plex = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex",
  display: "swap",
});

const devanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-devanagari",
  display: "swap",
});

const telugu = Noto_Sans_Telugu({
  subsets: ["telugu"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-telugu",
  display: "swap",
});

const footerDisplay = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-footer-display",
  display: "swap",
});

const footerUi = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-footer-ui",
  display: "swap",
});

const description = dictionaries.en.meta.description;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: dictionaries.en.meta.title,
  description,
  applicationName: site.name,
  openGraph: {
    title: dictionaries.en.meta.title,
    description,
    url: site.url,
    siteName: site.name,
    locale: "en_IN",
    type: "website",
    images: [{ url: "/brand/mrairboy-og.png", alt: "MrAirboy" }],
  },
  twitter: {
    card: "summary_large_image",
    title: dictionaries.en.meta.title,
    description,
    images: ["/brand/mrairboy-og.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#F5F2EA",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${inter.variable} ${plex.variable} ${devanagari.variable} ${telugu.variable} ${footerDisplay.variable} ${footerUi.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-ivory text-navy">
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
