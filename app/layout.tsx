import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "NOVA — Learn, Explore and Build in Web3",
    template: "%s | NOVA"
  },
  description: "Explore Solana tokens, learn Web3 skills, complete community quests and follow your NOVA Points in one connected ecosystem.",
  applicationName: "NOVA",
  keywords: ["NOVA", "Solana", "Web3", "community", "learning", "quests", "token discovery"],
  openGraph: {
    title: "NOVA — One Connected Web3 Ecosystem",
    description: "Learn, explore, participate and build with NOVA.",
    type: "website"
  },
  robots: { index: true, follow: true }
};

export const viewport: Viewport = {
  themeColor: "#080b16",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <a href="#main-content" className="skip-link">Skip to main content</a>
        {children}
      </body>
    </html>
  );
}
