"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const menuItems = [
  { href: "/lobby", label: "Alle Spiele", icon: "games" },
  { href: "/lobby?category=quick", label: "Schnelle Duelle", icon: "zap" },
  { href: "/tournaments", label: "Turniere", icon: "trophy" },
  { href: "/leaderboard", label: "Top Spieler", icon: "star" },
  { href: "/lobby?category=aim", label: "Aim Games", icon: "target" },
  { href: "/lobby?category=puzzle", label: "Puzzle Games", icon: "puzzle" },
  { href: "/lobby?category=typing", label: "Speed Games", icon: "keyboard" },
  { href: "/promotions", label: "Aktionen", icon: "gift" },
  { href: "/profile", label: "Mein Profil", icon: "user" },
  { href: "/app", label: "App herunterladen", icon: "phone" },
];

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const [activeTab, setActiveTab] = useState<"spiele" | "turniere">("spiele");

  // Prevent body scroll when sidebar is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-[200] transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={onClose}
      />

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full w-[300px] max-w-[85vw] bg-[#0b1828] z-[201] transform transition-transform duration-300 ease-out flex flex-col ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="p-4 border-b border-[rgba(255,255,255,0.08)]">
          <div className="flex items-center justify-between mb-4">
            <span className="font-barlow-condensed text-xl font-black text-white tracking-wider">
              SKILLER<span className="text-[#ff6b00]">1</span>
            </span>
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center text-[#8aa4c0] hover:text-white transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                <path d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Tab Switcher */}
          <div className="flex bg-[#132743] rounded-lg p-1">
            <button
              onClick={() => setActiveTab("spiele")}
              className={`flex-1 py-2 text-sm font-bold uppercase tracking-wide rounded transition-all ${
                activeTab === "spiele"
                  ? "bg-[#ff6b00] text-white"
                  : "text-[#8aa4c0] hover:text-white"
              }`}
            >
              Spiele
            </button>
            <button
              onClick={() => setActiveTab("turniere")}
              className={`flex-1 py-2 text-sm font-bold uppercase tracking-wide rounded transition-all ${
                activeTab === "turniere"
                  ? "bg-[#ff6b00] text-white"
                  : "text-[#8aa4c0] hover:text-white"
              }`}
            >
              Turniere
            </button>
          </div>
        </div>

        {/* Menu Items */}
        <nav className="flex-1 overflow-y-auto py-4">
          {activeTab === "spiele" ? (
            <div className="space-y-1 px-3">
              {menuItems.slice(0, 7).map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className="flex items-center gap-3 px-4 py-3 rounded-lg text-[#8aa4c0] hover:text-white hover:bg-[#132743] transition-all group"
                >
                  <MenuIcon name={item.icon} />
                  <span className="font-semibold">{item.label}</span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="space-y-1 px-3">
              <Link
                href="/tournaments"
                onClick={onClose}
                className="flex items-center gap-3 px-4 py-3 rounded-lg text-[#8aa4c0] hover:text-white hover:bg-[#132743] transition-all"
              >
                <MenuIcon name="trophy" />
                <span className="font-semibold">Alle Turniere</span>
              </Link>
              <Link
                href="/tournaments?type=daily"
                onClick={onClose}
                className="flex items-center gap-3 px-4 py-3 rounded-lg text-[#8aa4c0] hover:text-white hover:bg-[#132743] transition-all"
              >
                <MenuIcon name="zap" />
                <span className="font-semibold">Daily Tournaments</span>
              </Link>
              <Link
                href="/tournaments?type=weekly"
                onClick={onClose}
                className="flex items-center gap-3 px-4 py-3 rounded-lg text-[#8aa4c0] hover:text-white hover:bg-[#132743] transition-all"
              >
                <MenuIcon name="star" />
                <span className="font-semibold">Weekly Championships</span>
              </Link>
              <Link
                href="/tournaments?type=special"
                onClick={onClose}
                className="flex items-center gap-3 px-4 py-3 rounded-lg text-[#8aa4c0] hover:text-white hover:bg-[#132743] transition-all"
              >
                <MenuIcon name="gift" />
                <span className="font-semibold">Special Events</span>
              </Link>
            </div>
          )}

          {/* Divider */}
          <div className="my-4 mx-4 h-px bg-[rgba(255,255,255,0.08)]" />

          {/* Secondary Menu */}
          <div className="space-y-1 px-3">
            {menuItems.slice(7).map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className="flex items-center gap-3 px-4 py-3 rounded-lg text-[#8aa4c0] hover:text-white hover:bg-[#132743] transition-all"
              >
                <MenuIcon name={item.icon} />
                <span className="font-semibold">{item.label}</span>
              </Link>
            ))}
          </div>
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-[rgba(255,255,255,0.08)]">
          {/* Language Selector */}
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg text-[#8aa4c0] hover:text-white hover:bg-[#132743] transition-all w-full mb-3">
            <span className="text-lg">🇩🇪</span>
            <span className="font-semibold">Deutsch</span>
            <svg className="w-4 h-4 ml-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
              <path d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {/* Legal Links */}
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#5a7a9a]">
            <Link href="/terms" className="hover:text-white transition-colors">AGB</Link>
            <Link href="/privacy" className="hover:text-white transition-colors">Datenschutz</Link>
            <Link href="/imprint" className="hover:text-white transition-colors">Impressum</Link>
            <Link href="/responsible-gaming" className="hover:text-white transition-colors">Verantwortungsvolles Spielen</Link>
          </div>
        </div>
      </aside>
    </>
  );
}

function MenuIcon({ name }: { name: string }) {
  const icons: Record<string, JSX.Element> = {
    games: (
      <svg className="w-5 h-5 text-[#ff6b00]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
        <path d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
      </svg>
    ),
    zap: (
      <svg className="w-5 h-5 text-[#00c8ff]" viewBox="0 0 24 24" fill="currentColor">
        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
      </svg>
    ),
    trophy: (
      <svg className="w-5 h-5 text-[#ffd700]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
        <path d="M8 21l4-4 4 4M12 3v14M6 9H4a2 2 0 01-2-2V5a2 2 0 012-2h2m12 4h2a2 2 0 002-2V5a2 2 0 00-2-2h-2" />
      </svg>
    ),
    star: (
      <svg className="w-5 h-5 text-[#ffd700]" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
      </svg>
    ),
    target: (
      <svg className="w-5 h-5 text-[#ff416c]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10" />
        <circle cx="12" cy="12" r="6" />
        <circle cx="12" cy="12" r="2" fill="currentColor" />
      </svg>
    ),
    puzzle: (
      <svg className="w-5 h-5 text-[#8e54e9]" viewBox="0 0 24 24" fill="currentColor">
        <path d="M20 14h-3.5a2.5 2.5 0 010-5H20V4h-5v3.5a2.5 2.5 0 01-5 0V4H4v6h3.5a2.5 2.5 0 010 5H4v5h6v-3.5a2.5 2.5 0 015 0V20h5v-6z" />
      </svg>
    ),
    keyboard: (
      <svg className="w-5 h-5 text-[#38ef7d]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="2" y="4" width="20" height="16" rx="2" />
        <path d="M6 8h.01M10 8h.01M14 8h.01M18 8h.01M8 12h.01M12 12h.01M16 12h.01M7 16h10" />
      </svg>
    ),
    gift: (
      <svg className="w-5 h-5 text-[#e0125a]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
        <path d="M20 12v10H4V12M2 7h20v5H2zM12 22V7M12 7H7.5a2.5 2.5 0 110-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 100-5C13 2 12 7 12 7z" />
      </svg>
    ),
    user: (
      <svg className="w-5 h-5 text-[#00c8ff]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
        <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z" />
      </svg>
    ),
    phone: (
      <svg className="w-5 h-5 text-[#00b86e]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
        <rect x="5" y="2" width="14" height="20" rx="2" />
        <path d="M12 18h.01" />
      </svg>
    ),
  };

  return icons[name] || null;
}
