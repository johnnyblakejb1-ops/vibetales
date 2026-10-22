import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "VibeTales — Stories you can't stop reading",
  description:
    "Binge-worthy drama series, cliffhanger episodes, fresh original jokes and free AI drama scripts. Read free, unlock premium with diamonds.",
  keywords: ["VibeTales", "drama series", "stories", "jokes", "AI drama", "Cameroon", "binge reading"],
  authors: [{ name: "VibeTales" }],
  openGraph: {
    title: "VibeTales — Stories you can't stop reading",
    description:
      "Binge-worthy drama series with cliffhanger endings, fresh jokes and AI drama scripts.",
    siteName: "VibeTales",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
