import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { getSiteUrl } from "@/lib/siteUrl";
import "./globals.css";

const bricolage = localFont({
  src: "../node_modules/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2",
  weight: "200 800",
  variable: "--font-bricolage",
  display: "swap",
});

const jetbrainsMono = localFont({
  src: "../node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2",
  weight: "100 800",
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Delulu Wall — Post Your Most Delulu Goals",
    template: "%s · Delulu Wall",
  },
  description:
    "A midnight sticker wall where people post their most delulu goals, vote on how delulu they are, and slam the Reality Check Passed stamp when they pull it off.",
  openGraph: {
    title: "Delulu Wall — What's your most delulu goal?",
    description:
      "Post your wildest goal, get a shareable sticker card, and let the internet measure your Delulu Level.",
    type: "website",
    images: [
      {
        url: "/api/og",
        width: 1200,
        height: 630,
        alt: "Delulu Wall — midnight carnival sticker board",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Delulu Wall — What's your most delulu goal?",
    description:
      "Post your wildest goal, get a shareable sticker card, and let the internet measure your Delulu Level.",
    images: ["/api/og"],
  },
};

export const viewport: Viewport = {
  themeColor: "#07060f",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${jetbrainsMono.variable} dark h-full`}
    >
      <body className="min-h-full bg-[#07060f] text-[#fff3d6] antialiased selection:bg-[#ff7ab0] selection:text-[#07060f]">
        {children}
      </body>
    </html>
  );
}
