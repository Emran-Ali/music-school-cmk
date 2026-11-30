import type { Metadata } from "next";
import { DM_Sans, League_Gothic } from "next/font/google";
import "./globals.css";

const leagueGothic = League_Gothic({ variable: "--font-league-gothic", subsets: ["latin"] });
const dmSans = DM_Sans({ variable: "--font-dm-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "CMK Music School",
  description: "Find the right music teacher, book lessons online or in person, manage make-ups and keep up with practice at CMK Music School. Demo app with made-up data.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-AU" className={`${leagueGothic.variable} ${dmSans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
