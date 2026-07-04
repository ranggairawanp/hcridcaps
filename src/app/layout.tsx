import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CAPS Online — HCR.ID",
  description: "C.A.P.S. Personal Style Inventory. Asesmen gaya komunikasi.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>
        <div className="brandline" />
        {children}
      </body>
    </html>
  );
}
