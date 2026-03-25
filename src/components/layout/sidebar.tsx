"use client";

import React, { Suspense } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { useSidebar } from "@/context/sidebar-context";
import { useLang, Language } from "@/context/language-context";
import { t } from "@/lib/translations";

// Language options (no flag emojis - using text labels)
const languages: { code: Language | "be"; label: string; name: string }[] = [
  { code: "de", label: "DE", name: "Deutsch" },
  { code: "en", label: "EN", name: "English" },
  { code: "fr", label: "FR", name: "Français" },
  { code: "it", label: "IT", name: "Italiano" },
  { code: "es", label: "ES", name: "Español" },
  { code: "nl", label: "NL", name: "Nederlands" },
  { code: "pl", label: "PL", name: "Polski" },
  { code: "sv", label: "SV", name: "Svenska" },
  { code: "be", label: "BE", name: "België" },
];

// 1vs1 Mode Navigation Items (label keys reference translations)
const navItems1vs1Base = [
  { id: "spiele", icon: "spiele", labelKey: "allGamesNav" as const, href: "/" },
  { id: "aim", icon: "aim", labelKey: "aimGamesNav" as const, href: "/aim" },
  { id: "puzzle", icon: "puzzle", labelKey: "puzzleNav" as const, href: "/puzzle" },
  { id: "speed", icon: "speed", labelKey: "speedNav" as const, href: "/speed" },
  { id: "top", icon: "top", labelKey: "topPlayersNav" as const, href: "/top" },
  { id: "chat", icon: "chat", labelKey: "chatNav" as const, href: "/chat" },
];

// Tournament Mode Navigation Items
const navItemsTurnierBase = [
  { id: "alle", icon: "trophy", labelKey: "allTournamentsNav" as const, href: "/turniere" },
  { id: "live", icon: "live", labelKey: "liveTournamentsNav" as const, href: "/turniere?filter=live" },
  { id: "open", icon: "clipboard", labelKey: "openTournamentsNav" as const, href: "/turniere?filter=open" },
  { id: "upcoming", icon: "clock", labelKey: "upcomingTournamentsNav" as const, href: "/turniere?filter=upcoming" },
  { id: "meine", icon: "person", labelKey: "myTournamentsNav" as const, href: "/turniere?filter=mine" },
  { id: "rangliste", icon: "rangliste", labelKey: "rankingsNav" as const, href: "/turniere?filter=ranking" },
];

// Bottom Navigation Items (shared)
const bottomNavItemsBase = [
  { id: "regeln", icon: "regeln", labelKey: "rulesNav" as const, href: "/regeln" },
  { id: "support", icon: "support", labelKey: "supportNav" as const, href: "/support" },
];

// Helper to resolve label from translations
function resolveNavItems(items: readonly { id: string; icon: string; labelKey: keyof (typeof t)[keyof typeof t]; href: string }[], text: (typeof t)[keyof typeof t]) {
  return items.map(item => ({ ...item, label: text[item.labelKey] as string }));
}

// SVG Icons Component
function NavIcon({ name }: { name: string }) {
  const icons: Record<string, React.ReactElement> = {
    spiele: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="2" y="3" width="20" height="14" rx="2"/>
        <path d="M8 21h8M12 17v4"/>
      </svg>
    ),
    aim: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10"/>
        <circle cx="12" cy="12" r="6"/>
        <circle cx="12" cy="12" r="2"/>
      </svg>
    ),
    puzzle: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M14.25 6.087c0-.355.186-.676.401-.959.221-.29.349-.634.349-1.003 0-1.036-1.007-1.875-2.25-1.875s-2.25.84-2.25 1.875c0 .369.128.713.349 1.003.215.283.401.604.401.959v0a.64.64 0 01-.657.643 48.39 48.39 0 01-4.163-.3c.186 1.613.293 3.25.315 4.907a.656.656 0 01-.658.663v0c-.355 0-.676-.186-.959-.401a1.647 1.647 0 00-1.003-.349c-1.036 0-1.875 1.007-1.875 2.25s.84 2.25 1.875 2.25c.369 0 .713-.128 1.003-.349.283-.215.604-.401.959-.401v0c.31 0 .555.26.532.57a48.039 48.039 0 01-.642 5.056c1.518.19 3.058.309 4.616.354a.64.64 0 00.657-.643v0c0-.355-.186-.676-.401-.959a1.647 1.647 0 01-.349-1.003c0-1.035 1.008-1.875 2.25-1.875 1.243 0 2.25.84 2.25 1.875 0 .369-.128.713-.349 1.003-.215.283-.4.604-.4.959v0c0 .333.277.599.61.58a48.1 48.1 0 005.427-.63 48.05 48.05 0 00.582-4.717.532.532 0 00-.533-.57v0c-.355 0-.676.186-.959.401-.29.221-.634.349-1.003.349-1.035 0-1.875-1.007-1.875-2.25s.84-2.25 1.875-2.25c.37 0 .713.128 1.003.349.283.215.604.401.96.401v0a.656.656 0 00.658-.663 48.422 48.422 0 00-.37-5.36c-1.886.342-3.81.574-5.766.689a.578.578 0 01-.61-.58v0z" />
      </svg>
    ),
    speed: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
      </svg>
    ),
    top: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
      </svg>
    ),
    trophy: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M6 9H4.5a2.5 2.5 0 010-5H6"/>
        <path d="M18 9h1.5a2.5 2.5 0 000-5H18"/>
        <path d="M4 22h16"/>
        <path d="M18 2H6v7a6 6 0 0012 0V2z"/>
      </svg>
    ),
    chat: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
      </svg>
    ),
    regeln: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
        <polyline points="14 2 14 8 20 8"/>
        <line x1="16" y1="13" x2="8" y2="13"/>
        <line x1="16" y1="17" x2="8" y2="17"/>
      </svg>
    ),
    support: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M3 18v-6a9 9 0 0118 0v6"/>
        <path d="M21 19a2 2 0 01-2 2h-1a2 2 0 01-2-2v-3a2 2 0 012-2h3zM3 19a2 2 0 002 2h1a2 2 0 002-2v-3a2 2 0 00-2-2H3z"/>
      </svg>
    ),
    globe: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10"/>
        <line x1="2" y1="12" x2="22" y2="12"/>
        <path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/>
      </svg>
    ),
    rangliste: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <line x1="18" y1="20" x2="18" y2="10"/>
        <line x1="12" y1="20" x2="12" y2="4"/>
        <line x1="6" y1="20" x2="6" y2="14"/>
      </svg>
    ),
    live: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10"/>
        <polygon points="10 8 16 12 10 16 10 8"/>
      </svg>
    ),
    clock: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10"/>
        <polyline points="12 6 12 12 16 14"/>
      </svg>
    ),
    person: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/>
        <circle cx="12" cy="7" r="4"/>
      </svg>
    ),
    clipboard: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M16 4h2a2 2 0 012 2v14a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2h2"/>
        <rect x="8" y="2" width="8" height="4" rx="1" ry="1"/>
      </svg>
    ),
    swords: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M14.5 17.5L3 6V3h3l11.5 11.5"/>
        <path d="M13 19l6-6"/>
        <path d="M16 16l4 4"/>
        <path d="M19 21l2-2"/>
        <path d="M9.5 6.5L21 18v3h-3L6.5 9.5"/>
        <path d="M5 8l6 6"/>
        <path d="M8 8L4 4"/>
        <path d="M3 5l2 2"/>
      </svg>
    ),
  };

  return icons[name] || null;
}

// Mode Switcher Component
function SidebarModeSwitcher() {
  const pathname = usePathname();
  const router = useRouter();
  const { lang } = useLang();
  const { isExpanded, toggleSidebar } = useSidebar();
  const isTurnierMode = pathname === "/turniere" || pathname.startsWith("/turniere/") || pathname.startsWith("/turniere?");
  const [hoveredMode, setHoveredMode] = useState<string | null>(null);

  const handleModeClick = (mode: "1vs1" | "turnier") => {
    if (mode === "1vs1") {
      router.push("/");
    } else {
      router.push("/turniere");
    }
    if (isExpanded) toggleSidebar();
  };

  const getButtonStyle = (mode: "1vs1" | "turnier") => {
    const isActive = mode === "turnier" ? isTurnierMode : !isTurnierMode;
    const isHovered = hoveredMode === mode;

    return {
      flex: 1,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "8px",
      padding: "10px",
      borderRadius: "7px",
      border: "none",
      cursor: "pointer",
      background: isActive ? "#1e3a5f" : isHovered ? "rgba(255,255,255,0.1)" : "transparent",
      color: isActive ? "#fff" : isHovered ? "#fff" : "#6b8aaa",
      fontWeight: 700,
      fontSize: "13px",
      transition: "background 0.15s ease, color 0.15s ease",
      whiteSpace: "nowrap" as const,
    };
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
        whiteSpace: "nowrap",
        overflow: "hidden",
      }}
    >
      <button
        onClick={() => handleModeClick("1vs1")}
        onMouseEnter={() => setHoveredMode("1vs1")}
        onMouseLeave={() => setHoveredMode(null)}
        style={getButtonStyle("1vs1")}
      >
        <NavIcon name="swords" />
        1 vs. 1
      </button>
      <button
        onClick={() => handleModeClick("turnier")}
        onMouseEnter={() => setHoveredMode("turnier")}
        onMouseLeave={() => setHoveredMode(null)}
        style={getButtonStyle("turnier")}
      >
        <NavIcon name="trophy" />
        {t[lang].tournament}
      </button>
    </div>
  );
}

// Desktop Sidebar Navigation Content (mode-aware)
function DesktopNavContent({
  isExpanded,
  showContent,
  toggleSidebar,
  onHover,
  onLeave,
}: {
  isExpanded: boolean;
  showContent: boolean;
  toggleSidebar: () => void;
  onHover: (id: string, e: React.MouseEvent) => void;
  onLeave: () => void;
}) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { lang } = useLang();
  const text = t[lang];
  const isTurnierMode = pathname === "/turniere" || pathname.startsWith("/turniere/") || pathname.startsWith("/turniere?");
  const filter = searchParams.get("filter");
  const activeNavItems = isTurnierMode ? resolveNavItems(navItemsTurnierBase, text) : resolveNavItems(navItems1vs1Base, text);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  // Active state based on pathname and searchParams
  const isActive = (item: typeof activeNavItems[0]) => {
    // For turnier mode items (all use /turniere path)
    if (isTurnierMode) {
      const filterMap: Record<string, string | null> = {
        alle: null,
        live: "live",
        open: "open",
        upcoming: "upcoming",
        meine: "mine",
        rangliste: "ranking",
      };
      if (item.id in filterMap) {
        return filter === filterMap[item.id];
      }
    }

    // For regular path-based items (regeln, support, chat, etc.)
    if (item.href === "/") return pathname === "/" && !isTurnierMode;
    if (!item.href.includes("?")) {
      return pathname === item.href || pathname.startsWith(item.href + "/");
    }

    return false;
  };

  const handleNavClick = (item: typeof activeNavItems[0]) => {
    router.push(item.href);
    if (isExpanded) {
      toggleSidebar();
    }
  };

  const handleMouseEnter = (item: typeof activeNavItems[0], e: React.MouseEvent) => {
    setHoveredId(item.id);
    onHover(item.id, e);
  };

  const handleMouseLeave = () => {
    setHoveredId(null);
    onLeave();
  };

  return (
    <>
      {activeNavItems.map((item) => {
        const active = isActive(item);
        const isHovered = hoveredId === item.id;

        return (
          <button
            key={item.id}
            onClick={() => handleNavClick(item)}
            onMouseEnter={(e) => handleMouseEnter(item, e)}
            onMouseLeave={handleMouseLeave}
            style={{
              position: "relative",
              display: "flex",
              alignItems: "center",
              gap: "12px",
              padding: isExpanded ? "10px 12px" : "0",
              justifyContent: isExpanded ? "flex-start" : "center",
              background: active ? "rgba(255,255,255,0.08)" : isHovered ? "rgba(255,255,255,0.04)" : "transparent",
              color: active
                ? "#fff"
                : isHovered
                ? "#ccd6e0"
                : "rgba(255,255,255,0.28)",
              transition: "color 0.18s ease, background 0.18s ease",
              borderRadius: "0",
              margin: "0",
              border: "none",
              cursor: "pointer",
              textAlign: "left",
              width: "100%",
              height: isExpanded ? "auto" : "44px",
            }}
          >
            <span style={{ flexShrink: 0 }}>
              <NavIcon name={item.icon} />
            </span>
            {isExpanded && (
              <span
                style={{
                  fontSize: "14px",
                  fontWeight: 600,
                  whiteSpace: "nowrap",
                  opacity: showContent ? 1 : 0,
                  transition: "opacity 0.25s ease",
                }}
              >
                {item.label}
              </span>
            )}
          </button>
        );
      })}
    </>
  );
}

// Tooltip component for hover state
function Tooltip({ label, top }: { label: string; top: number }) {
  return (
    <div
      style={{
        position: "fixed",
        left: "88px",
        top: `${top}px`,
        background: "#0d1f3c",
        border: "1px solid #1e3a5f",
        borderRadius: "6px",
        padding: "6px 12px",
        fontSize: "13px",
        fontWeight: 600,
        color: "#fff",
        whiteSpace: "nowrap",
        zIndex: 9999,
        pointerEvents: "none",
        boxShadow: "0 4px 16px rgba(0,0,0,0.4)",
      }}
    >
      {label}
    </div>
  );
}

// Desktop Icon Sidebar (fixed left)
export function Sidebar() {
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const [tooltipTop, setTooltipTop] = useState(0);
  const [showLangPicker, setShowLangPicker] = useState(false);
  const [hoveredLang, setHoveredLang] = useState<string | null>(null);
  const [showContent, setShowContent] = useState(false);
  const langPickerRef = useRef<HTMLDivElement>(null);
  const { isExpanded, toggleSidebar } = useSidebar();
  const { lang, changeLang } = useLang();
  const router = useRouter();

  // Fade content in after expand, fade out before collapse
  useEffect(() => {
    if (isExpanded) {
      const timer = setTimeout(() => {
        setShowContent(true);
      }, 150);
      return () => clearTimeout(timer);
    } else {
      setShowContent(false);
    }
  }, [isExpanded]);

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

  const selectLanguage = (code: Language | "be") => {
    setShowLangPicker(false);
    requestAnimationFrame(() => {
      setTimeout(() => {
        changeLang(code === "be" ? "fr" : code);
      }, 50);
    });
  };

  const handleMouseEnterTooltip = (id: string, e: React.MouseEvent) => {
    if (!isExpanded) {
      const rect = e.currentTarget.getBoundingClientRect();
      setTooltipTop(rect.top + 12);
      setHoveredItem(id);
    }
  };

  const handleMouseLeaveTooltip = () => {
    setHoveredItem(null);
  };

  const text = t[lang];
  const navItems1vs1 = resolveNavItems(navItems1vs1Base, text);
  const navItemsTurnier = resolveNavItems(navItemsTurnierBase, text);
  const bottomNavItems = resolveNavItems(bottomNavItemsBase, text);

  // Get label for hovered item
  const getHoveredLabel = () => {
    if (!hoveredItem) return "";

    if (hoveredItem === "language") return `${text.language} (${lang.toUpperCase()})`;

    const item1vs1 = navItems1vs1.find(i => i.id === hoveredItem);
    if (item1vs1) return item1vs1.label;

    const itemTurnier = navItemsTurnier.find(i => i.id === hoveredItem);
    if (itemTurnier) return itemTurnier.label;

    const bottomItem = bottomNavItems.find(i => i.id === hoveredItem);
    if (bottomItem) return bottomItem.label;

    return "";
  };

  const currentLangData = languages.find(l => l.code === lang);

  const handleBottomNavClick = (href: string) => {
    router.push(href);
    if (isExpanded) {
      toggleSidebar();
    }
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
      {/* Toggle Button - X when expanded, Hamburger when collapsed */}
      <div style={{ display: "flex", justifyContent: isExpanded ? "flex-start" : "center", padding: "12px 0" }}>
        <button
          onClick={toggleSidebar}
          onMouseEnter={() => {}}
          onMouseLeave={() => setHoveredItem(null)}
          style={{
            background: "transparent",
            border: "none",
            cursor: "pointer",
            padding: "8px",
            borderRadius: "0",
            color: hoveredItem === "hamburger"
              ? "rgba(255,255,255,0.5)"
              : "rgba(255,255,255,0.35)",
            transition: "color 0.15s ease",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginLeft: isExpanded ? "8px" : "0",
            marginTop: isExpanded ? "8px" : "0",
          }}
        >
          {isExpanded ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="3" y1="6" x2="21" y2="6"/>
              <line x1="3" y1="12" x2="21" y2="12"/>
              <line x1="3" y1="18" x2="21" y2="18"/>
            </svg>
          )}
        </button>
      </div>

      {/* Mode Switcher - only when expanded */}
      {isExpanded && (
        <div
          style={{
            opacity: showContent ? 1 : 0,
            transition: "opacity 0.25s ease",
            whiteSpace: "nowrap",
            overflow: "hidden",
          }}
        >
          <Suspense fallback={null}>
            <SidebarModeSwitcher />
          </Suspense>
        </div>
      )}

      {/* Main Navigation */}
      <nav className="flex-1 flex flex-col w-full" style={{ paddingTop: "16px" }}>
        <Suspense fallback={null}>
          <DesktopNavContent
            isExpanded={isExpanded}
            showContent={showContent}
            toggleSidebar={toggleSidebar}
            onHover={(id, e) => handleMouseEnterTooltip(id, e)}
            onLeave={handleMouseLeaveTooltip}
          />
        </Suspense>

        {/* Separator */}
        <div style={{ width: isExpanded ? "calc(100% - 40px)" : "32px", height: "1px", background: "#1a2f4a", margin: "12px auto" }} />
      </nav>

      {/* Bottom Navigation */}
      <nav className="flex flex-col gap-1 pb-4 w-full">
        {bottomNavItems.map((item) => {
          const isHovered = hoveredItem === item.id;

          return (
            <button
              key={item.id}
              onClick={() => handleBottomNavClick(item.href)}
              onMouseEnter={(e) => {
                setHoveredItem(item.id);
                handleMouseEnterTooltip(item.id, e);
              }}
              onMouseLeave={() => {
                setHoveredItem(null);
                handleMouseLeaveTooltip();
              }}
              style={{
                position: "relative",
                display: "flex",
                alignItems: "center",
                gap: "12px",
                padding: isExpanded ? "10px 12px" : "0",
                justifyContent: isExpanded ? "flex-start" : "center",
                background: "transparent",
                color: isHovered
                  ? "#ccd6e0"
                  : "rgba(255,255,255,0.28)",
                transition: "color 0.18s ease",
                borderRadius: "0",
                margin: "0",
                border: "none",
                cursor: "pointer",
                textAlign: "left",
                width: "100%",
                height: isExpanded ? "auto" : "44px",
              }}
            >
              <span style={{ flexShrink: 0 }}>
                <NavIcon name={item.icon} />
              </span>
              {isExpanded && (
                <span
                  style={{
                    fontSize: "14px",
                    fontWeight: 600,
                    whiteSpace: "nowrap",
                    opacity: showContent ? 1 : 0,
                    transition: "opacity 0.25s ease",
                  }}
                >
                  {item.label}
                </span>
              )}
            </button>
          );
        })}

        {/* Language Picker */}
        <div style={{ position: "relative" }} ref={langPickerRef}>
          <button
            onClick={handleLanguageClick}
            onMouseEnter={(e) => {
              setHoveredItem("language");
              handleMouseEnterTooltip("language", e);
            }}
            onMouseLeave={() => {
              setHoveredItem(null);
              handleMouseLeaveTooltip();
            }}
            style={{
              position: "relative",
              display: "flex",
              alignItems: "center",
              gap: "12px",
              padding: isExpanded ? "10px 12px" : "0",
              justifyContent: isExpanded ? "flex-start" : "center",
              color: hoveredItem === "language" || showLangPicker
                ? "#ccd6e0"
                : "rgba(255,255,255,0.28)",
              background: "transparent",
              border: "none",
              borderRadius: "0",
              margin: "0",
              transition: "color 0.18s ease",
              cursor: "pointer",
              width: "100%",
              height: isExpanded ? "auto" : "44px",
              textAlign: "left",
            }}
          >
            <span
              style={{
                flexShrink: 0,
                width: "18px",
                height: "18px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "11px",
                fontWeight: 700,
                border: "1px solid currentColor",
                borderRadius: "3px",
              }}
            >
              {currentLangData?.label}
            </span>
            {isExpanded && (
              <span
                style={{
                  fontSize: "14px",
                  fontWeight: 600,
                  whiteSpace: "nowrap",
                  opacity: showContent ? 1 : 0,
                  transition: "opacity 0.25s ease",
                }}
              >
                {currentLangData?.name}
              </span>
            )}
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
                  gridTemplateColumns: "repeat(3, 1fr)",
                  gap: "8px",
                }}
              >
                {languages.map((l) => {
                  const isSelected = lang === l.code || (l.code === "be" && lang === "fr");
                  const isLangHovered = hoveredLang === l.code;

                  return (
                    <button
                      key={l.code}
                      onClick={() => selectLanguage(l.code)}
                      onMouseEnter={() => setHoveredLang(l.code)}
                      onMouseLeave={() => setHoveredLang(null)}
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: "4px",
                        padding: "10px 8px",
                        borderRadius: "0",
                        background: isSelected
                          ? "rgba(0, 200, 255, 0.15)"
                          : isLangHovered
                          ? "rgba(255,255,255,0.04)"
                          : "transparent",
                        border: isSelected ? "1px solid #00c8ff" : "1px solid transparent",
                        cursor: "pointer",
                        transition: "all 0.15s",
                      }}
                    >
                      <span
                        style={{
                          fontSize: "14px",
                          fontWeight: 700,
                          color: isSelected ? "#fff" : isLangHovered ? "#fff" : "#8aa4c0",
                        }}
                      >
                        {l.label}
                      </span>
                      <span
                        style={{
                          fontSize: "10px",
                          color: isSelected ? "#fff" : isLangHovered ? "#fff" : "#6b8aaa",
                        }}
                      >
                        {l.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* Tooltip - only shown when collapsed and hovering */}
      {hoveredItem && !isExpanded && (
        <Tooltip label={getHoveredLabel()} top={tooltipTop} />
      )}
    </aside>
  );
}

// Mobile Mode Switcher
function MobileModeSwitcher({ onClose }: { onClose: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const { lang } = useLang();
  const isTurnierMode = pathname === "/turniere" || pathname.startsWith("/turniere/") || pathname.startsWith("/turniere?");
  const [hoveredMode, setHoveredMode] = useState<string | null>(null);

  const handleModeClick = (newMode: "1vs1" | "turnier") => {
    const target = newMode === "1vs1" ? "/" : "/turniere";
    router.push(target);
    // Force close by calling onClose directly
    if (typeof onClose === "function") onClose();
  };

  const getButtonStyle = (mode: "1vs1" | "turnier") => {
    const isActive = mode === "turnier" ? isTurnierMode : !isTurnierMode;
    const isHovered = hoveredMode === mode;

    return {
      flex: 1,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "8px",
      padding: "12px",
      borderRadius: "7px",
      border: "none",
      cursor: "pointer",
      background: isActive ? "#1e3a5f" : isHovered ? "rgba(255,255,255,0.1)" : "transparent",
      color: isActive ? "#fff" : isHovered ? "#fff" : "#6b8aaa",
      fontWeight: 700,
      fontSize: "14px",
      transition: "background 0.15s ease, color 0.15s ease",
    };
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
        onMouseEnter={() => setHoveredMode("1vs1")}
        onMouseLeave={() => setHoveredMode(null)}
        style={getButtonStyle("1vs1")}
      >
        <NavIcon name="swords" />
        1 vs. 1
      </button>
      <button
        onClick={() => handleModeClick("turnier")}
        onMouseEnter={() => setHoveredMode("turnier")}
        onMouseLeave={() => setHoveredMode(null)}
        style={getButtonStyle("turnier")}
      >
        <NavIcon name="trophy" />
        {t[lang].tournament}
      </button>
    </div>
  );
}

// Mobile Navigation Content (mode-aware)
function MobileNavContent({
  onClose,
}: {
  onClose: () => void;
}) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { lang } = useLang();
  const text = t[lang];
  const isTurnierMode = pathname === "/turniere" || pathname.startsWith("/turniere/") || pathname.startsWith("/turniere?");
  const filter = searchParams.get("filter");
  const activeNavItems = isTurnierMode ? resolveNavItems(navItemsTurnierBase, text) : resolveNavItems(navItems1vs1Base, text);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  // Active state based on pathname and searchParams
  const isActive = (item: typeof activeNavItems[0]) => {
    // For turnier mode items (all use /turniere path)
    if (isTurnierMode) {
      const filterMap: Record<string, string | null> = {
        alle: null,
        live: "live",
        open: "open",
        upcoming: "upcoming",
        meine: "mine",
        rangliste: "ranking",
      };
      if (item.id in filterMap) {
        return filter === filterMap[item.id];
      }
    }

    // For regular path-based items
    if (item.href === "/") return pathname === "/" && !isTurnierMode;
    if (!item.href.includes("?")) {
      return pathname === item.href || pathname.startsWith(item.href + "/");
    }

    return false;
  };

  const handleItemClick = (item: typeof activeNavItems[0]) => {
    router.push(item.href);
    onClose();
  };

  return (
    <>
      {activeNavItems.map((item) => {
        const active = isActive(item);
        const isHovered = hoveredId === item.id;

        return (
          <button
            key={item.id}
            onClick={() => handleItemClick(item)}
            onMouseEnter={() => setHoveredId(item.id)}
            onMouseLeave={() => setHoveredId(null)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "14px",
              padding: "14px 16px",
              borderRadius: "12px",
              transition: "background 0.15s ease, color 0.15s ease",
              background: active
                ? "rgba(255,255,255,0.08)"
                : isHovered
                ? "rgba(255,255,255,0.04)"
                : "transparent",
              color: active
                ? "#fff"
                : isHovered
                ? "#ffffff"
                : "#888",
              border: "none",
              cursor: "pointer",
              textAlign: "left",
              width: "100%",
            }}
          >
            <NavIcon name={item.icon} />
            <span style={{ fontWeight: 600, fontSize: "15px" }}>{item.label}</span>
          </button>
        );
      })}
    </>
  );
}

// Mobile Sidebar (overlay)
export function MobileSidebar({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [showLangPicker, setShowLangPicker] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [hoveredLang, setHoveredLang] = useState<string | null>(null);
  const { lang, changeLang } = useLang();
  const router = useRouter();
  const bottomNavItems = resolveNavItems(bottomNavItemsBase, t[lang]);

  // Prevent body scroll when sidebar is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      document.body.style.position = "fixed";
      document.body.style.width = "100%";
      document.body.style.top = `-${window.scrollY}px`;
    } else {
      const scrollY = document.body.style.top;
      // Delay unlock until sidebar close animation finishes
      setTimeout(() => {
        document.body.style.overflow = "";
        document.body.style.position = "";
        document.body.style.width = "";
        document.body.style.top = "";
        window.scrollTo(0, parseInt(scrollY || "0") * -1);
      }, 320);
    }
  }, [isOpen]);

  // Reset language picker when sidebar closes
  useEffect(() => {
    if (!isOpen) {
      setShowLangPicker(false);
    }
  }, [isOpen]);

  const handleLanguageClick = () => {
    setShowLangPicker(!showLangPicker);
  };

  const selectLanguage = (code: Language | "be") => {
    setShowLangPicker(false);
    requestAnimationFrame(() => {
      setTimeout(() => {
        changeLang(code === "be" ? "fr" : code);
      }, 50);
    });
  };

  const handleBottomNavClick = (href: string) => {
    router.push(href);
    onClose();
  };

  const currentLangData = languages.find(l => l.code === lang);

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
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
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
          <Suspense fallback={null}>
            <MobileNavContent
              onClose={onClose}
            />
          </Suspense>
        </nav>

        {/* Separator */}
        <div style={{ height: "1px", background: "#1a2f4a", margin: "20px 0" }} />

        {/* Bottom Links */}
        <nav style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
          {bottomNavItems.map((item) => {
            const isHovered = hoveredId === item.id;

            return (
              <button
                key={item.id}
                onClick={() => handleBottomNavClick(item.href)}
                onMouseEnter={() => setHoveredId(item.id)}
                onMouseLeave={() => setHoveredId(null)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "14px",
                  padding: "14px 16px",
                  borderRadius: "12px",
                  color: isHovered ? "#ffffff" : "#888",
                  background: isHovered ? "rgba(255,255,255,0.04)" : "transparent",
                  border: "none",
                  cursor: "pointer",
                  textAlign: "left",
                  width: "100%",
                  transition: "background 0.15s ease, color 0.15s ease",
                }}
              >
                <NavIcon name={item.icon} />
                <span style={{ fontWeight: 600, fontSize: "15px" }}>{item.label}</span>
              </button>
            );
          })}

          {/* Language Button */}
          <button
            onClick={handleLanguageClick}
            onMouseEnter={() => setHoveredId("language")}
            onMouseLeave={() => setHoveredId(null)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "14px",
              padding: "14px 16px",
              borderRadius: "12px",
              color: hoveredId === "language" || showLangPicker ? "#ffffff" : "#888",
              background: hoveredId === "language" || showLangPicker ? "rgba(255,255,255,0.04)" : "transparent",
              border: "none",
              cursor: "pointer",
              textAlign: "left",
              width: "100%",
              transition: "background 0.15s ease, color 0.15s ease",
            }}
          >
            <span
              style={{
                width: "18px",
                height: "18px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "11px",
                fontWeight: 700,
                border: "1px solid currentColor",
                borderRadius: "3px",
              }}
            >
              {currentLangData?.label}
            </span>
            <span style={{ fontWeight: 600, fontSize: "15px" }}>{currentLangData?.name}</span>
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              style={{ marginLeft: "auto" }}
            >
              <path d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </nav>
      </aside>

      {/* Language Picker Overlay */}
      {showLangPicker && (
        <>
          <div
            onClick={() => setShowLangPicker(false)}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 9998,
              background: "rgba(0,0,0,0.5)",
            }}
          />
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
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: "8px",
              boxShadow: "0 -8px 32px rgba(0,0,0,0.5)",
            }}
          >
            {languages.map((l) => {
              const isSelected = lang === l.code || (l.code === "be" && lang === "fr");
              const isLangHovered = hoveredLang === l.code;

              return (
                <button
                  key={l.code}
                  onClick={() => selectLanguage(l.code)}
                  onMouseEnter={() => setHoveredLang(l.code)}
                  onMouseLeave={() => setHoveredLang(null)}
                  style={{
                    padding: "12px 8px",
                    borderRadius: "0",
                    border: isSelected ? "1px solid #00c8ff" : "1px solid #1e3a5f",
                    background: isSelected
                      ? "rgba(0, 200, 255, 0.1)"
                      : isLangHovered
                      ? "rgba(255,255,255,0.04)"
                      : "transparent",
                    color: isSelected ? "#fff" : isLangHovered ? "#fff" : "#888",
                    fontSize: "13px",
                    cursor: "pointer",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "4px",
                    transition: "all 0.15s",
                  }}
                >
                  <span style={{ fontSize: "14px", fontWeight: 700 }}>{l.label}</span>
                  <span style={{ fontSize: "10px" }}>{l.name}</span>
                </button>
              );
            })}
          </div>
        </>
      )}
    </>
  );
}
