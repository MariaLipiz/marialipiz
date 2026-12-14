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
// keeps a missing Vercel variable from silently removing GA4 from the live site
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
                  window.gtag = function(){window.dataLayer.push(arguments);};
                  window.gtag('consent', 'default', {
                    analytics_storage: 'granted',
                    ad_storage: 'denied',
                    ad_user_data: 'denied',
                    ad_personalization: 'denied',
                    wait_for_update: 500
                  });
                  window.gtag('js', new Date());
                  window.gtag('config', 'G-T2WN0WPLZ5', { send_page_view: false });
                `,
              }}
            />
            <Script
              id="google-analytics"
              strategy="afterInteractive"
              src="https://www.googletagmanager.com/gtag/js?id=G-T2WN0WPLZ5"
            />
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
