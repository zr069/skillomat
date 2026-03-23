"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { usePathname, useSearchParams, useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { useSidebar } from "@/context/sidebar-context";
import { useLang, Language } from "@/context/language-context";
import { t } from "@/lib/translations";

const languages: { code: Language; flag: string; name: string }[] = [
  { code: "de", flag: "🇩🇪", name: "Deutsch" },
  { code: "en", flag: "🇬🇧", name: "English" },
  { code: "fr", flag: "🇫🇷", name: "Français" },
  { code: "it", flag: "🇮🇹", name: "Italiano" },
  { code: "es", flag: "🇪🇸", name: "Español" },
  { code: "nl", flag: "🇳🇱", name: "Nederlands" },
  { code: "pl", flag: "🇵🇱", name: "Polski" },
  { code: "sv", flag: "🇸🇪", name: "Svenska" },
];

const mainNavItems = [
  { id: "games", icon: "gamepad", labelKey: "games" as const, href: "/" },
  { id: "aim", icon: "target", labelKey: "aim" as const, href: "/aim" },
  { id: "puzzle", icon: "puzzle", labelKey: "puzzle" as const, href: "/puzzle" },
  { id: "speed", icon: "zap", labelKey: "speed" as const, href: "/speed" },
  { id: "top", icon: "star", labelKey: "topPlayers" as const, href: "/top" },
  { id: "tournaments", icon: "trophy", labelKey: "tournaments" as const, href: "/turniere" },
  { id: "chat", icon: "chat", labelKey: "chat" as const, href: "/chat" },
];

const bottomNavItems = [
  { id: "rules", icon: "clipboard", labelKey: "rules" as const, href: "/rules" },
  { id: "support", icon: "headphones", labelKey: "support" as const, href: "/support" },
  { id: "language", icon: "globe", labelKey: "language" as const, href: "#language" },
];

// Mode switcher for expanded sidebar
function SidebarModeSwitcher() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { toggleSidebar } = useSidebar();
  const currentMode = searchParams.get("mode") || "1vs1";

  const handleModeClick = (mode: "1vs1" | "turnier") => {
    if (mode === "1vs1") {
      router.push("/");
    } else {
      router.push("/?mode=turnier");
    }
    toggleSidebar();
  };

  return (
    <div
      style={{
        display: "flex",
        gap: "4px",
        background: "#070f1a",
        borderRadius: "10px",
        padding: "4px",
        margin: "12px 8px 20px",
        width: "calc(100% - 16px)",
      }}
    >
      <button
        onClick={() => handleModeClick("1vs1")}
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "8px",
          padding: "10px",
          borderRadius: "7px",
          border: "none",
          cursor: "pointer",
          background: currentMode !== "turnier" ? "#1e3a5f" : "transparent",
          color: currentMode !== "turnier" ? "#00c8ff" : "#6b8aaa",
          fontWeight: 700,
          fontSize: "13px",
        }}
      >
        ⚔️ 1 vs. 1
      </button>
      <button
        onClick={() => handleModeClick("turnier")}
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "8px",
          padding: "10px",
          borderRadius: "7px",
          border: "none",
          cursor: "pointer",
          background: currentMode === "turnier" ? "#1e3a5f" : "transparent",
          color: currentMode === "turnier" ? "#00c8ff" : "#6b8aaa",
          fontWeight: 700,
          fontSize: "13px",
        }}
      >
        🏆 Turnier
      </button>
    </div>
  );
}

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

// Tooltip component for hover state
function Tooltip({ label, top }: { label: string; top: number }) {
  return (
    <div
      style={{
        position: "fixed",
        left: "88px",
        top: `${top}px`,
        background: "#1a2f4a",
        border: "1px solid #1e3a5f",
        borderRadius: "6px",
        padding: "6px 12px",
        fontSize: "13px",
        color: "#fff",
        whiteSpace: "nowrap",
        zIndex: 9999,
        pointerEvents: "none",
      }}
    >
      {label}
    </div>
  );
}

// Desktop Icon Sidebar (fixed left)
export function Sidebar() {
  const pathname = usePathname();
  const [activeItem, setActiveItem] = useState<string | null>(null);
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const [tooltipTop, setTooltipTop] = useState(0);
  const [showLangPicker, setShowLangPicker] = useState(false);
  const langPickerRef = useRef<HTMLDivElement>(null);
  const { isExpanded, toggleSidebar } = useSidebar();
  const { lang, setLang } = useLang();

  // Set active item based on pathname
  useEffect(() => {
    const item = mainNavItems.find(i => i.href === pathname);
    if (item) {
      setActiveItem(item.id);
    }
  }, [pathname]);

  // Close language picker when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (langPickerRef.current && !langPickerRef.current.contains(e.target as Node)) {
        setShowLangPicker(false);
      }
    };
    if (showLangPicker) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showLangPicker]);

  const handleLanguageClick = (e: React.MouseEvent) => {
    e.preventDefault();
    setShowLangPicker(!showLangPicker);
  };

  const selectLanguage = (code: Language) => {
    setLang(code);
    setShowLangPicker(false);
  };

  const handleMouseEnter = (id: string, e: React.MouseEvent) => {
    if (!isExpanded) {
      const rect = e.currentTarget.getBoundingClientRect();
      setTooltipTop(rect.top + rect.height / 2 - 12);
      setHoveredItem(id);
    }
  };

  const handleMouseLeave = () => {
    setHoveredItem(null);
  };

  // Get label for hovered item
  const getHoveredLabel = () => {
    if (!hoveredItem) return "";

    if (hoveredItem === "vip") return t[lang].vip;
    if (hoveredItem === "language") return `${t[lang].language} (${lang.toUpperCase()})`;

    const mainItem = mainNavItems.find(i => i.id === hoveredItem);
    if (mainItem) return t[lang][mainItem.labelKey];

    const bottomItem = bottomNavItems.find(i => i.id === hoveredItem);
    if (bottomItem) return t[lang][bottomItem.labelKey];

    return "";
  };

  return (
    <aside
      className="hidden md:flex fixed left-0 top-0 bottom-0 bg-[#091520] border-r border-[#1a2f4a] flex-col z-50"
      style={{
        width: isExpanded ? "240px" : "80px",
        transition: "width 0.25s ease",
        overflow: "hidden",
        paddingBottom: "16px",
      }}
    >
      {/* Hamburger Toggle */}
      <button
        onClick={toggleSidebar}
        style={{
          background: "transparent",
          border: "none",
          color: "#8aa4c0",
          fontSize: "20px",
          padding: "16px",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: isExpanded ? "flex-start" : "center",
          width: "100%",
          transition: "color 0.15s",
        }}
        onMouseEnter={(e) => (e.currentTarget.style.color = "#fff")}
        onMouseLeave={(e) => (e.currentTarget.style.color = "#8aa4c0")}
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      {/* Mode Switcher - only when expanded */}
      {isExpanded && (
        <Suspense fallback={null}>
          <SidebarModeSwitcher />
        </Suspense>
      )}

      {/* Main Navigation */}
      <nav className="flex-1 flex flex-col gap-1 w-full" style={{ paddingTop: "16px" }}>
        {mainNavItems.map((item) => {
          const isActive = activeItem === item.id;
          const label = t[lang][item.labelKey];

          return (
            <Link
              key={item.id}
              href={item.href}
              onClick={() => setActiveItem(item.id)}
              onMouseEnter={(e) => handleMouseEnter(item.id, e)}
              onMouseLeave={handleMouseLeave}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                padding: isExpanded ? "12px 20px" : "12px 0",
                justifyContent: isExpanded ? "flex-start" : "center",
                color: isActive ? "#00c8ff" : "#8aa4c0",
                background: isActive ? "rgba(0, 200, 255, 0.1)" : "transparent",
                borderRadius: "8px",
                margin: "0 8px",
                transition: "all 0.15s",
                textDecoration: "none",
              }}
            >
              <span style={{ flexShrink: 0 }}>
                <NavIcon name={item.icon} />
              </span>
              {isExpanded ? (
                <span
                  style={{
                    fontSize: "14px",
                    fontWeight: 600,
                    color: isActive ? "#00c8ff" : "#8aa4c0",
                    whiteSpace: "nowrap",
                  }}
                >
                  {label}
                </span>
              ) : null}
            </Link>
          );
        })}

        {/* Separator */}
        <div style={{ width: isExpanded ? "calc(100% - 40px)" : "32px", height: "1px", background: "#1a2f4a", margin: "12px auto" }} />

        {/* VIP Badge */}
        <Link
          href="/vip"
          onMouseEnter={(e) => handleMouseEnter("vip", e)}
          onMouseLeave={handleMouseLeave}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            padding: isExpanded ? "12px 20px" : "12px 0",
            justifyContent: isExpanded ? "flex-start" : "center",
            color: "#8aa4c0",
            borderRadius: "8px",
            margin: "0 8px",
            transition: "all 0.15s",
            textDecoration: "none",
          }}
        >
          <span className="vip-badge">VIP</span>
          {isExpanded ? (
            <span
              style={{
                fontSize: "14px",
                fontWeight: 600,
                color: "#8aa4c0",
                whiteSpace: "nowrap",
              }}
            >
              {t[lang].vip}
            </span>
          ) : null}
        </Link>

        {/* Separator */}
        <div style={{ width: isExpanded ? "calc(100% - 40px)" : "32px", height: "1px", background: "#1a2f4a", margin: "12px auto" }} />
      </nav>

      {/* Bottom Navigation */}
      <nav className="flex flex-col gap-1 pb-4 w-full">
        {bottomNavItems.map((item) => {
          const label = t[lang][item.labelKey];
          const isLanguageItem = item.id === "language";
          const displayLabel = isLanguageItem ? `${label} (${lang.toUpperCase()})` : label;

          if (isLanguageItem) {
            const currentLangData = languages.find(l => l.code === lang);
            return (
              <div key={item.id} style={{ position: "relative" }} ref={langPickerRef}>
                <button
                  onClick={handleLanguageClick}
                  onMouseEnter={(e) => handleMouseEnter(item.id, e)}
                  onMouseLeave={handleMouseLeave}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    padding: isExpanded ? "12px 20px" : "12px 0",
                    justifyContent: isExpanded ? "flex-start" : "center",
                    color: "#8aa4c0",
                    background: showLangPicker ? "rgba(0, 200, 255, 0.1)" : "transparent",
                    border: "none",
                    borderRadius: "8px",
                    margin: "0 8px",
                    transition: "all 0.15s",
                    cursor: "pointer",
                    width: isExpanded ? "calc(100% - 16px)" : "calc(100% - 16px)",
                  }}
                >
                  <span style={{ flexShrink: 0, width: "20px", height: "20px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px" }}>
                    {currentLangData?.flag}
                  </span>
                  {isExpanded ? (
                    <span
                      style={{
                        fontSize: "14px",
                        fontWeight: 600,
                        color: "#8aa4c0",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {currentLangData?.name}
                    </span>
                  ) : null}
                </button>

                {/* Language Picker Popup */}
                {showLangPicker && (
                  <div
                    style={{
                      position: "fixed",
                      left: isExpanded ? "240px" : "88px",
                      bottom: "80px",
                      background: "#0b1828",
                      border: "1px solid #1a2f4a",
                      borderRadius: "12px",
                      padding: "12px",
                      boxShadow: "0 10px 40px rgba(0,0,0,0.5)",
                      zIndex: 9999,
                      minWidth: "200px",
                    }}
                  >
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(4, 1fr)",
                        gap: "8px",
                      }}
                    >
                      {languages.map((l) => (
                        <button
                          key={l.code}
                          onClick={() => selectLanguage(l.code)}
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            gap: "4px",
                            padding: "10px 8px",
                            borderRadius: "8px",
                            background: lang === l.code ? "rgba(0, 200, 255, 0.15)" : "transparent",
                            border: lang === l.code ? "1px solid #00c8ff" : "1px solid transparent",
                            cursor: "pointer",
                            transition: "all 0.15s",
                          }}
                        >
                          <span style={{ fontSize: "24px" }}>{l.flag}</span>
                          <span
                            style={{
                              fontSize: "10px",
                              fontWeight: 600,
                              color: lang === l.code ? "#00c8ff" : "#8aa4c0",
                              textTransform: "uppercase",
                            }}
                          >
                            {l.code}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          }

          return (
            <Link
              key={item.id}
              href={item.href}
              onMouseEnter={(e) => handleMouseEnter(item.id, e)}
              onMouseLeave={handleMouseLeave}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                padding: isExpanded ? "12px 20px" : "12px 0",
                justifyContent: isExpanded ? "flex-start" : "center",
                color: "#8aa4c0",
                borderRadius: "8px",
                margin: "0 8px",
                transition: "all 0.15s",
                textDecoration: "none",
              }}
            >
              <span style={{ flexShrink: 0 }}>
                <NavIcon name={item.icon} />
              </span>
              {isExpanded ? (
                <span
                  style={{
                    fontSize: "14px",
                    fontWeight: 600,
                    color: "#8aa4c0",
                    whiteSpace: "nowrap",
                  }}
                >
                  {label}
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>

      {/* Tooltip - only shown when collapsed and hovering */}
      {hoveredItem && !isExpanded && (
        <Tooltip label={getHoveredLabel()} top={tooltipTop} />
      )}
    </aside>
  );
}

// Mode switcher for mobile sidebar
function MobileModeSwitcher({ onClose }: { onClose: () => void }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const currentMode = searchParams.get("mode") || "1vs1";

  const handleModeClick = (mode: "1vs1" | "turnier") => {
    if (mode === "1vs1") {
      router.push("/");
    } else {
      router.push("/?mode=turnier");
    }
    onClose();
  };

  return (
    <div
      style={{
        display: "flex",
        gap: "4px",
        background: "#070f1a",
        borderRadius: "10px",
        padding: "4px",
        marginBottom: "20px",
        width: "100%",
      }}
    >
      <button
        onClick={() => handleModeClick("1vs1")}
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "8px",
          padding: "12px",
          borderRadius: "7px",
          border: "none",
          cursor: "pointer",
          background: currentMode !== "turnier" ? "#1e3a5f" : "transparent",
          color: currentMode !== "turnier" ? "#00c8ff" : "#6b8aaa",
          fontWeight: 700,
          fontSize: "14px",
        }}
      >
        ⚔️ 1 vs. 1
      </button>
      <button
        onClick={() => handleModeClick("turnier")}
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "8px",
          padding: "12px",
          borderRadius: "7px",
          border: "none",
          cursor: "pointer",
          background: currentMode === "turnier" ? "#1e3a5f" : "transparent",
          color: currentMode === "turnier" ? "#00c8ff" : "#6b8aaa",
          fontWeight: 700,
          fontSize: "14px",
        }}
      >
        🏆 Turnier
      </button>
    </div>
  );
}

// Mobile Sidebar (overlay)
export function MobileSidebar({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const pathname = usePathname();
  const [activeItem, setActiveItem] = useState<string | null>(null);
  const [showLangPicker, setShowLangPicker] = useState(false);
  const { lang, setLang } = useLang();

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

  // Reset language picker when sidebar closes
  useEffect(() => {
    if (!isOpen) {
      setShowLangPicker(false);
    }
  }, [isOpen]);

  const handleItemClick = (itemId: string) => {
    setActiveItem(itemId);
    onClose();
  };

  const handleLanguageClick = () => {
    setShowLangPicker(!showLangPicker);
  };

  const selectLanguage = (code: Language) => {
    setLang(code);
    setShowLangPicker(false);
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
          style={{
            position: "absolute",
            top: "20px",
            right: "20px",
            width: "36px",
            height: "36px",
            borderRadius: "10px",
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.08)",
            color: "#888",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
          }}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
            <path d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Logo */}
        <div style={{ marginBottom: "16px" }}>
          <span className="font-barlow-condensed" style={{ fontSize: "22px", fontWeight: 900, color: "#fff", letterSpacing: "2px" }}>
            SKILLOMAT
          </span>
        </div>

        {/* Mode Switcher */}
        <Suspense fallback={null}>
          <MobileModeSwitcher onClose={onClose} />
        </Suspense>

        {/* Navigation */}
        <nav style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
          {mainNavItems.map((item) => {
            const isActive = activeItem === item.id;
            const label = t[lang][item.labelKey];
            return (
              <Link
                key={item.id}
                href={item.href}
                onClick={() => handleItemClick(item.id)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "14px",
                  padding: "14px 16px",
                  borderRadius: "12px",
                  transition: "all 0.15s",
                  background: isActive ? "rgba(0,200,255,0.12)" : "transparent",
                  color: isActive ? "#00c8ff" : "#888",
                  textDecoration: "none",
                }}
              >
                <NavIcon name={item.icon} />
                <span style={{ fontWeight: 600, fontSize: "15px" }}>{label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Separator */}
        <div style={{ height: "1px", background: "#1a2f4a", margin: "20px 0" }} />

        {/* VIP */}
        <Link
          href="/vip"
          onClick={onClose}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "14px",
            padding: "14px 16px",
            borderRadius: "12px",
            color: "#888",
            textDecoration: "none",
          }}
        >
          <span className="vip-badge">VIP</span>
          <span style={{ fontWeight: 600, fontSize: "15px" }}>{t[lang].vip}</span>
        </Link>

        {/* Separator */}
        <div style={{ height: "1px", background: "#1a2f4a", margin: "20px 0" }} />

        {/* Bottom Links */}
        <nav style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
          {bottomNavItems.map((item) => {
            const label = t[lang][item.labelKey];
            const isLanguageItem = item.id === "language";

            if (isLanguageItem) {
              const currentLangData = languages.find(l => l.code === lang);
              return (
                <button
                  key={item.id}
                  onClick={handleLanguageClick}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "14px",
                    padding: "14px 16px",
                    borderRadius: "12px",
                    color: showLangPicker ? "#00c8ff" : "#888",
                    background: showLangPicker ? "rgba(0, 200, 255, 0.1)" : "transparent",
                    border: "none",
                    cursor: "pointer",
                    textAlign: "left",
                    width: "100%",
                  }}
                >
                  <span style={{ fontSize: "20px" }}>{currentLangData?.flag}</span>
                  <span style={{ fontWeight: 600, fontSize: "15px" }}>{currentLangData?.name}</span>
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    strokeWidth="2"
                    style={{ marginLeft: "auto" }}
                  >
                    <path d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              );
            }

            return (
              <Link
                key={item.id}
                href={item.href}
                onClick={onClose}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "14px",
                  padding: "14px 16px",
                  borderRadius: "12px",
                  color: "#888",
                  textDecoration: "none",
                }}
              >
                <NavIcon name={item.icon} />
                <span style={{ fontWeight: 600, fontSize: "15px" }}>{label}</span>
              </Link>
            );
          })}
        </nav>

      </aside>

      {/* Language Picker Overlay - opens upward above bottom nav */}
      {showLangPicker && (
        <>
          {/* Backdrop */}
          <div
            onClick={() => setShowLangPicker(false)}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 9998,
              background: "rgba(0,0,0,0.5)",
            }}
          />
          {/* Language Grid */}
          <div
            style={{
              position: "fixed",
              bottom: "80px",
              left: "16px",
              right: "16px",
              background: "#0b1828",
              border: "1px solid #1e3a5f",
              borderRadius: "16px",
              padding: "16px",
              zIndex: 9999,
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gap: "8px",
              boxShadow: "0 -8px 32px rgba(0,0,0,0.5)",
            }}
          >
            {languages.map((l) => (
              <button
                key={l.code}
                onClick={() => selectLanguage(l.code)}
                style={{
                  padding: "12px 8px",
                  borderRadius: "8px",
                  border: lang === l.code ? "1px solid #00c8ff" : "1px solid #1e3a5f",
                  background: lang === l.code ? "rgba(0, 200, 255, 0.1)" : "transparent",
                  color: lang === l.code ? "#00c8ff" : "#888",
                  fontSize: "13px",
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "4px",
                }}
              >
                <span style={{ fontSize: "24px" }}>{l.flag}</span>
                <span style={{ fontWeight: 600 }}>{l.code.toUpperCase()}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </>
  );
}
