import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { PwaRegister } from "@/components/vibetales/pwa";
import { PushNotifications } from "@/components/vibetales/push-invite";
import { AuthDialog } from "@/components/vibetales/auth";
import { Aurora } from "@/components/vibetales/fx";
import { VibeAds } from "@/components/vibetales/vibe-ads";

// ------------------------------------------------------------------
// All four families are SELF-HOSTED (src/fonts) — the build never
// touches Google Fonts, so deploys cannot fail on a font fetch.
// ------------------------------------------------------------------
const geistSans = localFont({
  src: "../fonts/Geist-Variable.woff2",
  variable: "--font-geist-sans",
  display: "swap",
});

const geistMono = localFont({
  src: "../fonts/GeistMono-Variable.woff2",
  variable: "--font-geist-mono",
  display: "swap",
});

const spaceGrotesk = localFont({
  src: [
    { path: "../fonts/space-grotesk-latin-wght-normal.woff2", weight: "100 900", style: "normal" },
  ],
  variable: "--font-space-grotesk",
  display: "swap",
});

// The 2050 display voice — wide, engineered, unmistakably future.
const unbounded = localFont({
  src: [
    { path: "../fonts/unbounded-latin-wght-normal.woff2", weight: "200 900", style: "normal" },
  ],
  variable: "--font-unbounded",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://vibetales-vibe-tales.vercel.app"),
  title: "VibeTales — Stories you can't stop reading",
  description:
    "The global entertainment nexus — binge-worthy drama series, cliffhanger episodes, fresh original jokes and stories from new writers worldwide. Read free, unlock premium.",
  keywords: ["VibeTales", "drama series", "stories", "jokes", "swipe stories", "global entertainment", "binge reading"],
  authors: [{ name: "VibeTales" }],
  applicationName: "VibeTales",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    title: "VibeTales",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    title: "VibeTales — Stories you can't stop reading",
    description:
      "Binge-worthy drama series with cliffhanger endings, fresh jokes and stories from writers like you.",
    url: "https://vibetales-vibe-tales.vercel.app",
    siteName: "VibeTales",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "VibeTales — Stories you can't stop reading",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "VibeTales — Stories you can't stop reading",
    description: "Binge-worthy drama series, fresh jokes and community stories.",
    images: ["/og-image.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0a18",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${spaceGrotesk.variable} ${unbounded.variable} antialiased bg-background text-foreground`}
      >
        <Aurora />
        {children}
        <Toaster />
        <PwaRegister />
        <PushNotifications />
        <AuthDialog />
        <VibeAds />
      </body>
    </html>
  );
}
