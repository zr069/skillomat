import type { Metadata } from "next";
import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { BottomNav } from "@/components/layout/bottom-nav";
import { MainContent } from "@/components/layout/main-content";
import { AuthModalProvider } from "@/context/auth-modal-context";
import { AuthProvider } from "@/context/auth-context";
import { SidebarProvider } from "@/context/sidebar-context";
import { LanguageProvider } from "@/context/language-context";
import { AuthModal } from "@/components/auth/auth-modal";
import { UsernamePrompt } from "@/components/auth/username-prompt";
import { ProgressBar } from "@/components/layout/progress-bar";
import { Suspense } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Skillomat - Skill Gaming Platform",
  description: "Skill-Gaming Plattform für echte Wettkämpfe. Spiele 1 vs. 1 gegen echte Gegner, der Bessere gewinnt.",
  keywords: ["skill gaming", "1 vs 1", "esports", "competitive gaming", "Geschicklichkeitsspiele"],
  icons: {
    icon: "/favicon.png",
    apple: "/favicon.png",
  },
  other: {
    "theme-color": "#091520",
    "apple-mobile-web-app-status-bar-style": "black-translucent",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="de">
      <head>
        <meta name="theme-color" content="#091520" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
      </head>
      <body className="min-h-screen bg-[#0e1e35] overflow-x-hidden">
        <LanguageProvider>
          <SidebarProvider>
            <AuthProvider>
              <AuthModalProvider>
                <Header />
                <Sidebar />
                <MainContent>
                  {children}
                </MainContent>
                <BottomNav />
                <AuthModal />
                <UsernamePrompt />
                <Suspense fallback={null}><ProgressBar /></Suspense>
              </AuthModalProvider>
            </AuthProvider>
          </SidebarProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
