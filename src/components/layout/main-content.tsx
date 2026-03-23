"use client";

import { useSidebar } from "@/context/sidebar-context";
import { Footer } from "./footer";

export function MainContent({ children }: { children: React.ReactNode }) {
  const { isExpanded } = useSidebar();

  return (
    <main
      className="main-content"
      style={{
        marginLeft: isExpanded ? "240px" : undefined,
        transition: "margin-left 0.25s ease",
      }}
    >
      {children}
      <Footer />
    </main>
  );
}
