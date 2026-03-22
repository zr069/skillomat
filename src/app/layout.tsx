import type { Metadata } from "next";
import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { AuthModalProvider } from "@/context/auth-modal-context";
import { AuthModal } from "@/components/auth/auth-modal";
import "./globals.css";

export const metadata: Metadata = {
  title: "Skiller1 - Skill Gaming Platform",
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
      <body className="min-h-screen bg-[#0e1e35] overflow-x-hidden">
        <AuthModalProvider>
          <Header />
          <Sidebar />
          <main style={{marginLeft:"160px", paddingTop:"64px", paddingLeft:"24px", paddingRight:"24px"}}>
            {children}
          </main>
          <AuthModal />
        </AuthModalProvider>
      </body>
    </html>
  );
}
