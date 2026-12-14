import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: "SGQ ISO 9001 · Percorso di certificazione",
  description: "Percorso guidato di implementazione del Sistema di Gestione per la Qualità ISO 9001:2015.",
};

export const viewport: Viewport = { themeColor: "#12403c" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it">
      <body>{children}</body>
    </html>
  );
}
