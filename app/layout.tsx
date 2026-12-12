import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { TopBar } from "@/components/TopBar";

const jakarta = localFont({
  src: [{ path: "./fonts/jakarta-var.woff2", weight: "400 800", style: "normal" }],
  variable: "--font-jakarta",
  display: "swap",
});

const plexMono = localFont({
  src: [
    { path: "./fonts/plexmono-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/plexmono-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/plexmono-600.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  openGraph: {
    images: [
      {
        url: "https://manifest-console-bice.vercel.app/og.png",
        width: 1200,
        height: 630,
        alt: "Manifest voyage operations overview: boxes moving, demurrage at risk and live sea lanes",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: ["https://manifest-console-bice.vercel.app/og.png"],
  },
  title: "Manifest — container and voyage operations",
  description:
    "Manifest is a container and voyage operations console: live voyages, the box manifest, free-time countdowns and the exception queue in one place.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F4F6F8" },
    { media: "(prefers-color-scheme: dark)", color: "#0F1116" },
  ],
};

const themeScript = `(function(){try{var s=localStorage.getItem('manifest-theme');var d=window.matchMedia('(prefers-color-scheme: dark)').matches;var t=s||(d?'dark':'light');document.documentElement.setAttribute('data-theme',t);}catch(e){document.documentElement.setAttribute('data-theme','light');}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${jakarta.variable} ${plexMono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <TopBar />
        <main className="mx-auto w-full max-w-[1440px] px-4 pb-24 pt-6 sm:px-6 lg:px-10">{children}</main>
        <footer className="border-t border-line">
          <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-1 px-4 py-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-10">
            <span>
              Manifest · container &amp; voyage operations · demo data, real reads and writes
            </span>
            <span className="num text-[11px] uppercase tracking-[0.14em]">MNF / 2026</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
