import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "RPM", template: "%s, RPM" },
  description: "Turn everything on your mind into a plan for what matters.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f5f2" },
    { media: "(prefers-color-scheme: dark)", color: "#131211" },
  ],
};

/** Runs before the page is drawn, so a dark screen never flashes white. Gate keeps it in step afterwards. */
const LOOK = `try{var s=(JSON.parse(localStorage.getItem("rpm-data")||"{}").settings)||{};var d=document.documentElement;if(s.theme==="dark"||(s.theme!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches))d.classList.add("dark");if(s.motion)d.dataset.motion=s.motion}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: LOOK }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
