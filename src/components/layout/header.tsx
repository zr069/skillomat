"use client";

import { useState } from "react";
import Link from "next/link";
import { Sidebar } from "./sidebar";

export function Header() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <>
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <header className="fixed top-0 left-0 right-0 z-50">
        {/* Main Header Bar */}
        <div className="bg-[#0b1828] border-b border-[rgba(255,255,255,0.08)]">
          <div className="container">
            <div className="flex items-center justify-between h-16">
              {/* Left Side - Hamburger + Logo */}
              <div className="flex items-center gap-3">
                {/* Hamburger Button */}
                <button
                  onClick={() => setSidebarOpen(true)}
                  className="p-2 text-[#8aa4c0] hover:text-white transition-colors"
                  aria-label="Menu"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                    <path d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                </button>

                {/* Logo */}
                <Link href="/" className="flex items-center gap-3 group">
                  <div className="relative w-10 h-10 flex items-center justify-center">
                    <div className="absolute inset-0 bg-gradient-to-br from-[#ff6b00] to-[#ff8533] rounded-lg opacity-20 group-hover:opacity-40 transition-opacity" />
                    <svg viewBox="0 0 32 32" className="w-7 h-7 text-[#ff6b00] relative z-10">
                      <path fill="currentColor" d="M16 2L4 8v8c0 7.5 5.1 14.5 12 16 6.9-1.5 12-8.5 12-16V8L16 2zm0 4l8 4v6c0 5.6-3.4 10.7-8 12-4.6-1.3-8-6.4-8-12v-6l8-4z"/>
                      <path fill="currentColor" d="M16 8l-6 3v5c0 4.4 2.6 8.4 6 9.5V8z" opacity="0.5"/>
                    </svg>
                  </div>
                  <div className="flex flex-col">
                    <span className="font-barlow-condensed text-xl font-black text-white tracking-wider leading-none">
                      SKILLER<span className="text-[#ff6b00]">1</span>
                    </span>
                    <span className="text-[9px] text-[#5a7a9a] uppercase tracking-[0.15em] font-semibold hidden sm:block">Skill Gaming</span>
                  </div>
                </Link>
              </div>

              {/* Right Side */}
              <div className="flex items-center gap-3">
                {/* Balance */}
                <div className="hidden md:flex items-center gap-2 bg-[#132743] px-4 py-2 rounded-lg border border-[rgba(255,255,255,0.08)]">
                  <svg className="w-4 h-4 text-[#ffd700]" viewBox="0 0 24 24" fill="currentColor">
                    <circle cx="12" cy="12" r="10"/>
                  </svg>
                  <span className="font-semibold text-white text-sm">0.00€</span>
                  <Link href="/wallet" className="ml-1 w-5 h-5 bg-[#00b86e] rounded flex items-center justify-center hover:bg-[#00d67e] transition-colors">
                    <svg className="w-3 h-3 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M12 5v14M5 12h14"/>
                    </svg>
                  </Link>
                </div>

                {/* Login */}
                <Link
                  href="/auth/login"
                  className="hidden sm:flex px-4 py-2 text-[13px] font-semibold uppercase tracking-wide text-[#8aa4c0] hover:text-white transition-colors"
                >
                  Login
                </Link>

                {/* Register */}
                <Link
                  href="/auth/register"
                  className="btn btn-primary text-[13px] px-5 py-2.5"
                >
                  Registrieren
                </Link>
              </div>
            </div>
          </div>
        </div>
      </header>
    </>
  );
}

// Mobile Bottom Navigation Component
export function MobileBottomNav() {
  return (
    <nav className="mobile-bottom-nav md:hidden">
      <Link href="/lobby" className="mobile-bottom-nav-item active">
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
          <path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/>
        </svg>
        <span>Lobby</span>
      </Link>

      <Link href="/search" className="mobile-bottom-nav-item">
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
          <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
        </svg>
        <span>Suche</span>
      </Link>

      <Link href="/wallet" className="mobile-deposit-btn">
        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
          <path d="M12 5v14M5 12h14"/>
        </svg>
      </Link>

      <Link href="/profile" className="mobile-bottom-nav-item">
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
          <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z"/>
        </svg>
        <span>Profil</span>
      </Link>

      <Link href="/tournaments" className="mobile-bottom-nav-item">
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
          <path d="M8 21l4-4 4 4M12 3v14"/>
        </svg>
        <span>Turniere</span>
      </Link>
    </nav>
  );
}
