"use client";

import { useState } from "react";
import Link from "next/link";
import { MobileSidebar } from "./sidebar";
import { useAuthModal } from "@/context/auth-modal-context";

export function Header() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { openModal } = useAuthModal();

  return (
    <>
      <MobileSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <header className="fixed top-0 left-0 right-0 z-50 h-16 bg-[#0e1e35] border-b border-[#1a2f4a] md:left-[80px]">
        <div className="h-full px-4 md:pl-6 md:pr-6 flex items-center justify-between">
          {/* Left Side - Hamburger + Logo */}
          <div className="flex items-center gap-4">
            {/* Hamburger Button (mobile only) */}
            <button
              onClick={() => setSidebarOpen(true)}
              className="md:hidden p-2 -ml-2 text-[#888] hover:text-white transition-colors"
              aria-label="Menu"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                <path d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            {/* Logo */}
            <Link href="/" className="flex items-center gap-2">
              <span className="font-barlow-condensed text-xl font-black text-white tracking-wider">
                SKILLER<span className="text-[#00c8ff]">1</span>
              </span>
            </Link>
          </div>

          {/* Right Side - Auth Buttons */}
          <div className="flex items-center gap-2">
            {/* Login (Ghost) */}
            <button
              onClick={() => openModal("login")}
              className="btn-ghost text-[13px] font-semibold uppercase tracking-wide"
            >
              Anmelden
            </button>

            {/* Register (Blue filled) */}
            <button
              onClick={() => openModal("register")}
              className="btn btn-primary text-[13px] px-4 py-2"
            >
              Registrieren
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
