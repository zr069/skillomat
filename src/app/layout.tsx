import type { Metadata } from "next";
import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { BottomNav } from "@/components/layout/bottom-nav";
import { AuthModalProvider } from "@/context/auth-modal-context";
import { AuthProvider } from "@/context/auth-context";
import { AuthModal } from "@/components/auth/auth-modal";
import "./globals.css";

export const metadata: Metadata = {
  title: "Skillomat - Skill Gaming Platform",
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
        <AuthProvider>
          <AuthModalProvider>
            <Header />
            <Sidebar />
            <main className="main-content">
              {children}
            </main>
            <BottomNav />
            <AuthModal />
          </AuthModalProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
