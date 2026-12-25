import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Providers from "./_lib/providers";
import UmamiAnalytics from "./_lib/umami-analytics";
import SessionIdentifier from "./_lib/session-identifier";
import { Toaster } from "sonner";
import { SITE_DESCRIPTION, SITE_IMAGE, SITE_NAME, SITE_URL } from "@/lib/site";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const preview = {
  title: "Únete a Narval",
  description: SITE_DESCRIPTION,
  images: [SITE_IMAGE],
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: preview.title, template: `%s · ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: {
    ...preview,
    type: "website",
    siteName: SITE_NAME,
    url: SITE_URL,
  },
  twitter: { ...preview, card: "summary_large_image" },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "32x32" },
      { url: "/icon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/icon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    // suppressHydrationWarning is required by next-themes: it injects the
    // theme class on <html> before React hydrates, causing a mismatch that
    // is safe to ignore.
    <html lang="en" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        <UmamiAnalytics />
        <Providers>
          <SessionIdentifier />
          <Toaster position="top-center" richColors theme="system" />
          {children}
        </Providers>
      </body>
    </html>
  );
}
