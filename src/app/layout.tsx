import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { Toaster } from "@/components/ui/sonner";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "GlowMuse - Premium Cosmetics for Every Skin Tone",
  description: "Discover premium cosmetics crafted for every skin tone. GlowMuse offers skincare, makeup, fragrance and more with fast delivery in Myanmar.",
  keywords: ["cosmetics", "skincare", "makeup", "beauty", "Myanmar", "GlowMuse"],
  openGraph: {
    title: "GlowMuse - Premium Cosmetics",
    description: "Discover your natural glow with GlowMuse premium cosmetics.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full`} suppressHydrationWarning>
      <body className="min-h-full flex flex-col">
        <Providers>
          {children}
          <Toaster position="top-right" />
        </Providers>
      </body>
    </html>
  );
}
