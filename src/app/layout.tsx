import type { Metadata } from "next";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import "./globals.css";

export const metadata: Metadata = {
  title: "Skiller1 - Nur Können zählt",
  description: "Skill-Gaming Plattform für echte Wettkämpfe. Spiele 1v1 gegen echte Gegner, der Bessere gewinnt.",
  keywords: ["skill gaming", "1v1", "esports", "competitive gaming", "Geschicklichkeitsspiele"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="de">
      <body className="min-h-screen flex flex-col overflow-x-hidden">
        <Header />
        <main className="flex-1 pt-16">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
