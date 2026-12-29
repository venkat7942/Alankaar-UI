import type { Metadata, Viewport } from "next";
import "@fontsource/tiro-telugu/400.css";
import "@fontsource-variable/anek-telugu";
import "@fontsource/amita/400.css";
import "@fontsource/great-vibes/400.css";
import "@fontsource/marcellus/400.css";
import "./globals.css";
export const metadata: Metadata = {
  title: { default: "Alankaar", template: "%s | Alankaar" },
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: "#480508" };
export const dynamic = "force-dynamic";
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
