import type { Metadata, Viewport } from "next";
import { Figtree } from "next/font/google";
import { ServiceWorker } from "@/components/ServiceWorker";
import { themeScript } from "@/lib/theme-script";
import "./globals.css";

const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree" });

export const metadata: Metadata = {
  title: "Omnia",
  description: "My personal records and goals",
  robots: { index: false, follow: false },
  appleWebApp: { capable: true, title: "Omnia", statusBarStyle: "default" },
};

// "cover" lets the bottom menu sit correctly above the home indicator on phones.
export const viewport: Viewport = { themeColor: "#f4f4f5", viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // The theme script sets data-theme before React loads.
    <html lang="en" className={figtree.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        {children}
        <ServiceWorker />
      </body>
    </html>
  );
}
