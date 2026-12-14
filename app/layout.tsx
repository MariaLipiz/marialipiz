import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Script from "next/script";
import { Suspense } from "react";
import Header from "../Components/Header";
import Analytics from "../Components/Analytics";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

// Analytics is enabled for production builds unless explicitly disabled. This
// keeps a missing Vercel variable from silently removing GTM from the live site
// while still keeping local development and opt-out deployments disabled.
const analyticsEnabled =
  process.env.NODE_ENV === "production" && process.env.NEXT_PUBLIC_ANALYTICS_ENABLED !== "false";

export const metadata: Metadata = {
  title: "María Lipiz · Recursos gratis para profes particulares",
  description: "Recursos para vivir muy bien de tus clases particulares sin tener que dar cada vez más.",
  icons: {
    icon: [{ url: "/icon.svg?v=2", type: "image/svg+xml" }],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {analyticsEnabled ? (
          <>
            <Script
              id="google-consent-mode-default"
              strategy="beforeInteractive"
              dangerouslySetInnerHTML={{
                __html: `
                  window.dataLayer = window.dataLayer || [];
                  function gtag(){dataLayer.push(arguments);}
                  gtag('consent', 'default', {
                    analytics_storage: 'denied',
                    ad_storage: 'denied',
                    ad_user_data: 'denied',
                    ad_personalization: 'denied',
                    wait_for_update: 500
                  });
                `,
              }}
            />
            <Script
              id="google-tag-manager"
              strategy="afterInteractive"
              src="https://www.googletagmanager.com/gtm.js?id=GTM-57BPSZD4"
            />
            <noscript>
              <iframe
                src="https://www.googletagmanager.com/ns.html?id=GTM-57BPSZD4"
                height="0"
                width="0"
                style={{ display: "none", visibility: "hidden" }}
                title="Google Tag Manager"
              />
            </noscript>
          </>
        ) : null}
        <Header />
        <Suspense fallback={null}>
          <Analytics />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
