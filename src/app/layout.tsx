import type { Metadata } from "next";
import { DM_Mono, Inter, Space_Grotesk } from "next/font/google";
import Script from "next/script";
import { Suspense } from "react";

import "./globals.css";
import { getContactMethods, getSiteSettings } from "@/lib/convex/queries/site";
import { isConfiguredContact } from "@/lib/contact/is-configured-contact";
import { getSiteOrigin } from "@/lib/site-origin";
import { serializeJsonLd } from "@/lib/json-ld";
import { getDefaultSocialImageMetadata } from "@/lib/seo/default-social-image";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], display: "swap", variable: "--font-space-grotesk" });
const dmMono = DM_Mono({ subsets: ["latin"], weight: ["300", "400", "500"], display: "swap", variable: "--font-dm-mono" });

export async function generateMetadata(): Promise<Metadata> {
  const [settings, socialImages] = await Promise.all([getSiteSettings(), getDefaultSocialImageMetadata()]);
  const origin = await getSiteOrigin(settings);
  const siteName = settings?.siteName || "Portfolio";
  return {
    metadataBase: origin ?? undefined,
    title: { default: siteName, template: `%s | ${siteName}` },
    description: settings?.siteDescription ?? settings?.shortDescription ?? "Personal portfolio, projects, and technical writing.",
    openGraph: {
      type: "website",
      siteName,
      title: siteName,
      description: settings?.siteDescription ?? settings?.shortDescription ?? "Personal portfolio, projects, and technical writing.",
      ...(origin ? { url: origin.toString() } : {}),
      ...(socialImages ? { images: socialImages } : {}),
    },
    twitter: socialImages ? { card: "summary_large_image", images: socialImages.map((image) => image.url) } : { card: "summary" },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable} ${dmMono.variable}`}>
      <head>
        <Script id="google-tag-manager" strategy="beforeInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','GTM-WDSBLXQT');`}
        </Script>
      </head>
      <body>
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-WDSBLXQT"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
            title="Google Tag Manager"
          />
        </noscript>
        <Suspense fallback={null}>
          <SiteStructuredData />
        </Suspense>
        {children}
      </body>
    </html>
  );
}

async function SiteStructuredData() {
  const [settings, origin, methods] = await Promise.all([getSiteSettings(), getSiteOrigin(), getContactMethods()]);
  const sameAs = methods.filter((method) => ["github", "linkedin", "x"].includes(method.type) && isConfiguredContact(method)).map((method) => method.url).filter((url): url is string => Boolean(url));
  const identity = settings ? {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", name: settings.siteName, ...(origin ? { url: origin.toString() } : {}) },
      { "@type": "Person", name: settings.personName, ...(origin ? { url: origin.toString() } : {}), ...(sameAs.length ? { sameAs } : {}) },
    ],
  } : null;

  return identity ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(identity) }} /> : null;
}
