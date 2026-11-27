import type { Metadata } from "next";
import { IBM_Plex_Sans, JetBrains_Mono } from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

// next/font downloads the fonts at build time and serves them from our own
// domain, so there is no request to Google when someone visits the site.
const plexSans = IBM_Plex_Sans({
  variable: "--font-plex-sans",
  subsets: ["latin", "greek"], // greek: Ω, τ, µ
  weight: ["400", "500", "600"],
});

// Monospace for every number and result. JetBrains Mono includes Greek (Ω, τ),
// which many monospace fonts don't.
const mono = JetBrains_Mono({
  variable: "--font-mono-face",
  subsets: ["latin", "greek"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: { default: "Ohmkit: electronics calculators", template: "%s · Ohmkit" },
  description:
    "Fast electronics calculators for students and hobbyists: Ohm's law, resistor colour code, voltage divider, LED resistor, RC, 555 timer and more.",
};

/**
 * Runs before the page is painted: picks the saved theme, or the system one.
 * Doing this in React (after load) would flash the wrong colours first.
 */
const themeScript = `(function(){try{var t=localStorage.getItem("ohmkit-theme");if(t!=="light"&&t!=="dark"){t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: the script above changes data-theme before React
    // loads, and that difference is expected.
    <html
      lang="en"
      data-theme="light"
      suppressHydrationWarning
      className={`${plexSans.variable} ${mono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-dvh flex-col bg-bg font-sans text-fg antialiased">
        <SiteHeader />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
