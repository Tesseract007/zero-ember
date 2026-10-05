import type { Metadata, Viewport } from "next";
import "@fontsource-variable/manrope";
import { site } from "@/lib/site";
import { resolveSiteOrigin } from "@/lib/site-origin";
import "./globals.css";
import "./cinematic.css";

const origin = resolveSiteOrigin();

export const metadata: Metadata = {
  metadataBase: new URL(origin.url),
  title: site.title,
  description: site.description,
  alternates: { canonical: "/" },
  robots: { index: origin.indexable, follow: origin.indexable },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: site.name,
    title: site.title,
    description: site.description,
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "Zero Ember. Managed recovery for unsold home improvement estimates.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: site.title,
    description: site.description,
    images: ["/og.png"],
  },
};

export const viewport: Viewport = { themeColor: "#10241d" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <script
          dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }}
        />
        {children}
      </body>
    </html>
  );
}
