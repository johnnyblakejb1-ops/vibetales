import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Space_Grotesk, Unbounded } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { PwaRegister } from "@/components/vibetales/pwa";
import { PushNotifications } from "@/components/vibetales/push-invite";
import { AuthDialog } from "@/components/vibetales/auth";
import { Aurora } from "@/components/vibetales/fx";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

// The 2050 display voice — wide, engineered, unmistakably future.
const unbounded = Unbounded({
  variable: "--font-unbounded",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://vibetales.vercel.app"),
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
    url: "https://vibetales.vercel.app",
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
      </body>
    </html>
  );
}
