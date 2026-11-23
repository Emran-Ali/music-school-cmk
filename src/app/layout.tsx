import type { Metadata } from "next";
import { Cabin, Lato } from "next/font/google";
import "./globals.css";

const cabin = Cabin({ variable: "--font-cabin", subsets: ["latin"] });
const lato = Lato({ variable: "--font-lato", subsets: ["latin"], weight: ["300", "400", "700", "900"] });

export const metadata: Metadata = {
  title: "Melody Land Music School",
  description: "Book lessons, manage make-ups and keep up with practice at Melody Land Music School. Demo app with made-up data.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-AU" className={`${cabin.variable} ${lato.variable}`}>
      <body>{children}</body>
    </html>
  );
}
