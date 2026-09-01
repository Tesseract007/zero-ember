import type { Metadata, Viewport } from "next";
import "@fontsource-variable/manrope";
import { site } from "@/lib/site";
import { resolveSiteOrigin } from "@/lib/site-origin";
import "./globals.css";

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
        width: 1731,
        height: 909,
        alt: "Zero Ember — Recover the opportunities you've already paid for.",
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

export const viewport: Viewport = { themeColor: "#0d0f0f" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body>
        <script
          dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }}
        />
        {children}
      </body>
    </html>
  );
}
