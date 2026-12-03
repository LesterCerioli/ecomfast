import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "EcomFast — Achados do TikTok Shop",
    template: "%s · EcomFast",
  },
  description:
    "Descubra promoções selecionadas do TikTok Shop. Ofertas virais, preços baixos e curadoria diária no EcomFast.",
  applicationName: "EcomFast",
  keywords: ["TikTok Shop", "promoções", "ofertas", "ecommerce", "achados"],
  openGraph: {
    title: "EcomFast — Achados do TikTok Shop",
    description:
      "Promoções selecionadas do TikTok Shop com curadoria diária. Descubra os achados virais antes de todo mundo.",
    type: "website",
    locale: "pt_BR",
  },
};

export const viewport: Viewport = {
  themeColor: "#07070a",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="pt-BR"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} h-full`}
    >
      <body className="min-h-full bg-ink text-white antialiased">{children}</body>
    </html>
  );
}
