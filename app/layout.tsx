import type { Metadata, Viewport } from "next";
import { DM_Sans, Fraunces } from "next/font/google";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["SOFT", "opsz"],
});

export const metadata: Metadata = {
  title: {
    default: "Mynu — Table ordering",
    template: "%s · Mynu",
  },
  description:
    "Scan, explore and order from your table. Browse the menu, see dishes in 3D and AR, customise and order — no app required.",
};

export const viewport: Viewport = {
  themeColor: "#F6F0E8",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${dmSans.variable} ${fraunces.variable} bg-background antialiased`}
    >
      <body className="min-h-dvh font-sans text-foreground">{children}</body>
    </html>
  );
}
