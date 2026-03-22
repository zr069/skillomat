"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";

const mainNavItems = [
  { id: "games", icon: "gamepad", label: "Spiele", href: "/" },
  { id: "aim", icon: "target", label: "Aim Games", href: "/aim" },
  { id: "puzzle", icon: "puzzle", label: "Puzzle", href: "/puzzle" },
  { id: "speed", icon: "zap", label: "Speed", href: "/speed" },
  { id: "top", icon: "star", label: "Top Spiele", href: "/top" },
  { id: "tournaments", icon: "trophy", label: "Turniere", href: "/turniere" },
  { id: "chat", icon: "chat", label: "Chat", href: "/chat" },
];

const bottomNavItems = [
  { id: "rules", icon: "clipboard", label: "Regeln", href: "/rules" },
  { id: "support", icon: "headphones", label: "Support", href: "/support" },
  { id: "language", icon: "globe", label: "Sprache", href: "#language" },
];

function NavIcon({ name }: { name: string }) {
  const icons: Record<string, React.ReactElement> = {
    gamepad: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
        <path d="M14.25 6.087c0-.355.186-.676.401-.959.221-.29.349-.634.349-1.003 0-1.036-1.007-1.875-2.25-1.875s-2.25.84-2.25 1.875c0 .369.128.713.349 1.003.215.283.401.604.401.959v0a.64.64 0 01-.657.643 48.39 48.39 0 01-4.163-.3c.186 1.613.293 3.25.315 4.907a.656.656 0 01-.658.663v0c-.355 0-.676-.186-.959-.401a1.647 1.647 0 00-1.003-.349c-1.036 0-1.875 1.007-1.875 2.25s.84 2.25 1.875 2.25c.369 0 .713-.128 1.003-.349.283-.215.604-.401.959-.401v0c.31 0 .555.26.532.57a48.039 48.039 0 01-.642 5.056c1.518.19 3.058.309 4.616.354a.64.64 0 00.657-.643v0c0-.355-.186-.676-.401-.959a1.647 1.647 0 01-.349-1.003c0-1.035 1.008-1.875 2.25-1.875 1.243 0 2.25.84 2.25 1.875 0 .369-.128.713-.349 1.003-.215.283-.4.604-.4.959v0c0 .333.277.599.61.58a48.1 48.1 0 005.427-.63 48.05 48.05 0 00.582-4.717.532.532 0 00-.533-.57v0c-.355 0-.676.186-.959.401-.29.221-.634.349-1.003.349-1.035 0-1.875-1.007-1.875-2.25s.84-2.25 1.875-2.25c.37 0 .713.128 1.003.349.283.215.604.401.96.401v0a.656.656 0 00.658-.663 48.422 48.422 0 00-.37-5.36c-1.886.342-3.81.574-5.766.689a.578.578 0 01-.61-.58v0z" />
      </svg>
    ),
    target: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="5" />
        <circle cx="12" cy="12" r="1" fill="currentColor" />
      </svg>
    ),
    puzzle: (
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
        <path d="M20 14h-3.5a2.5 2.5 0 010-5H20V4h-5v3.5a2.5 2.5 0 01-5 0V4H4v6h3.5a2.5 2.5 0 010 5H4v5h6v-3.5a2.5 2.5 0 015 0V20h5v-6z"/>
      </svg>
    ),
    zap: (
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
      </svg>
    ),
    star: (
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
      </svg>
    ),
    trophy: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
        <path d="M16.5 18h-9M12 14.25V18M8.25 2.25h7.5v4.5a3.75 3.75 0 11-7.5 0v-4.5zM4.5 2.25h3.75v3a6 6 0 006 6h0M15.75 2.25h3.75v3a3 3 0 01-3 3h0"/>
        <path d="M8.25 18h7.5v1.5a1.5 1.5 0 01-1.5 1.5h-4.5a1.5 1.5 0 01-1.5-1.5V18z"/>
      </svg>
    ),
    chat: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
        <path d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z"/>
      </svg>
    ),
    clipboard: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
        <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"/>
      </svg>
    ),
    headphones: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
        <path d="M19 14v4a2 2 0 01-2 2h-1a2 2 0 01-2-2v-2a2 2 0 012-2h3zM5 14v4a2 2 0 002 2h1a2 2 0 002-2v-2a2 2 0 00-2-2H5zM5 14V9a7 7 0 0114 0v5"/>
      </svg>
    ),
    globe: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
        <path d="M12 21a9 9 0 100-18 9 9 0 000 18zM3.6 9h16.8M3.6 15h16.8M11.5 3a17 17 0 000 18M12.5 3a17 17 0 010 18"/>
      </svg>
    ),
  };

  return icons[name] || null;
}

// Desktop Icon Sidebar (fixed left)
export function Sidebar() {
  const pathname = usePathname();
  const [activeItem, setActiveItem] = useState<string | null>(null);

  // Set active item based on pathname
  useEffect(() => {
    const item = mainNavItems.find(i => i.href === pathname);
    if (item) {
      setActiveItem(item.id);
    }
  }, [pathname]);

  return (
    <aside className="hidden md:flex fixed left-0 top-0 bottom-0 w-[80px] bg-[#091520] border-r border-[#1a2f4a] flex-col items-center z-50" style={{paddingTop:"24px", paddingBottom:"16px"}}>
      {/* Main Navigation */}
      <nav className="flex-1 flex flex-col items-center gap-1 w-full" style={{paddingTop:"56px"}}>
        {mainNavItems.map((item) => {
          const isActive = activeItem === item.id;

          return (
            <Link
              key={item.id}
              href={item.href}
              onClick={() => setActiveItem(item.id)}
              className={`sidebar-icon ${isActive ? "active" : ""}`}
            >
              <NavIcon name={item.icon} />
              <span className="tooltip">{item.label}</span>
            </Link>
          );
        })}

        {/* Separator */}
        <div className="w-8 h-px bg-[#1a2f4a] my-3" />

        {/* VIP Badge */}
        <Link href="/vip" className="sidebar-icon">
          <span className="vip-badge">VIP</span>
          <span className="tooltip">VIP Programm</span>
        </Link>

        {/* Separator */}
        <div className="w-8 h-px bg-[#1a2f4a] my-3" />
      </nav>

      {/* Bottom Navigation */}
      <nav className="flex flex-col items-center gap-1 pb-4 w-full">
        {bottomNavItems.map((item) => (
          <Link
            key={item.id}
            href={item.href}
            className="sidebar-icon"
          >
            <NavIcon name={item.icon} />
            <span className="tooltip">{item.label}</span>
          </Link>
        ))}
      </nav>
    </aside>
  );
}

// Mobile Sidebar (overlay)
export function MobileSidebar({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const pathname = usePathname();
  const [activeItem, setActiveItem] = useState<string | null>(null);

  // Set active item based on pathname
  useEffect(() => {
    const item = mainNavItems.find(i => i.href === pathname);
    if (item) {
      setActiveItem(item.id);
    }
  }, [pathname]);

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

  const handleItemClick = (itemId: string) => {
    setActiveItem(itemId);
    onClose();
  };

  return (
    <>
      {/* Overlay */}
      <div
        className={`mobile-overlay ${isOpen ? "active" : ""}`}
        onClick={onClose}
      />

      {/* Sidebar */}
      <aside className={`mobile-sidebar ${isOpen ? "active" : ""}`}>
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center text-[#888] hover:text-white"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
            <path d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Logo */}
        <div className="mb-8">
          <span className="font-barlow-condensed text-xl font-black text-white tracking-wider">
            SKILLOMAT
          </span>
        </div>

        {/* Navigation */}
        <nav className="space-y-1">
          {mainNavItems.map((item) => {
            const isActive = activeItem === item.id;
            return (
              <Link
                key={item.id}
                href={item.href}
                onClick={() => handleItemClick(item.id)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                  isActive
                    ? "bg-[rgba(0,200,255,0.15)] text-[#00c8ff]"
                    : "text-[#888] hover:text-white hover:bg-white/5"
                }`}
              >
                <NavIcon name={item.icon} />
                <span className="font-semibold">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Separator */}
        <div className="h-px bg-[#1a2f4a] my-6" />

        {/* VIP */}
        <Link
          href="/vip"
          onClick={onClose}
          className="flex items-center gap-3 px-3 py-2.5 text-[#888] hover:text-white"
        >
          <span className="vip-badge">VIP</span>
          <span className="font-semibold">VIP Programm</span>
        </Link>

        {/* Separator */}
        <div className="h-px bg-[#1a2f4a] my-6" />

        {/* Bottom Links */}
        <nav className="space-y-1">
          {bottomNavItems.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              onClick={onClose}
              className="flex items-center gap-3 px-3 py-2.5 text-[#888] hover:text-white"
            >
              <NavIcon name={item.icon} />
              <span className="font-semibold">{item.label}</span>
            </Link>
          ))}
        </nav>

        {/* Footer */}
        <div className="absolute bottom-4 left-5 right-5">
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#555]">
            <Link href="/terms" className="hover:text-white">AGB</Link>
            <Link href="/privacy" className="hover:text-white">Datenschutz</Link>
            <Link href="/imprint" className="hover:text-white">Impressum</Link>
          </div>
        </div>
      </aside>
    </>
  );
}
