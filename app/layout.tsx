import type { Metadata } from "next";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";
import SiteMotion from "@/components/SiteMotion";

export const metadata: Metadata = {
  title: "Harshit Rajput · Product, Enterprise SaaS & AI",
  description:
    "Product Specialist at Taqtics working across enterprise SaaS, automation and AI. Client setup from ~2 days to under 2 hours, ~30% lower frontline attrition, and a marketplace launch.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Hide the homepage and case-page heroes until their load sequence starts (motion only; CSS reveals it after 3s regardless). */}
        <script
          dangerouslySetInnerHTML={{
            __html: `if (matchMedia("(prefers-reduced-motion: no-preference)").matches && (location.pathname === "/" || location.pathname.startsWith("/case/"))) document.documentElement.classList.add("motion");`,
          }}
        />
        <link rel="preconnect" href="https://miro.com" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,800&family=Schibsted+Grotesk:wght@400;500;700&family=Space+Mono:wght@700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        {children}
        <SmoothScroll />
        <SiteMotion />
      </body>
    </html>
  );
}
