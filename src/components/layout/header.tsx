"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { MobileSidebar } from "./sidebar";
import { useAuthModal } from "@/context/auth-modal-context";
import { useAuth } from "@/context/auth-context";
import { useLang } from "@/context/language-context";
import { useSidebar } from "@/context/sidebar-context";
import { t } from "@/lib/translations";

// Mode Switcher Component (wrapped in Suspense for SSR)
function ModeSwitcher() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { lang } = useLang();
  const mode = searchParams.get("mode") || "1vs1";

  const setMode = (newMode: "1vs1" | "turnier") => {
    if (newMode === "1vs1") {
      router.push("/");
    } else {
      router.push("/?mode=turnier");
    }
  };

  return (
    <div
      style={{
        display: "flex",
        gap: "4px",
        background: "#0b1828",
        borderRadius: "10px",
        padding: "4px",
        marginLeft: "12px",
      }}
    >
      <button
        onClick={() => setMode("1vs1")}
        style={{
          display: "flex",
          alignItems: "center",
          gap: "6px",
          padding: "6px 12px",
          borderRadius: "7px",
          border: "none",
          cursor: "pointer",
          background: mode !== "turnier" ? "#1e3a5f" : "transparent",
          color: mode !== "turnier" ? "#00c8ff" : "#6b8aaa",
          fontWeight: 700,
          fontSize: "13px",
          letterSpacing: "0.5px",
        }}
      >
        <span>⚔️</span>
        <span className="hidden sm:inline">1 vs. 1</span>
      </button>
      <button
        onClick={() => setMode("turnier")}
        style={{
          display: "flex",
          alignItems: "center",
          gap: "6px",
          padding: "6px 12px",
          borderRadius: "7px",
          border: "none",
          cursor: "pointer",
          background: mode === "turnier" ? "#1e3a5f" : "transparent",
          color: mode === "turnier" ? "#00c8ff" : "#6b8aaa",
          fontWeight: 700,
          fontSize: "13px",
          letterSpacing: "0.5px",
        }}
      >
        <span>🏆</span>
        <span className="hidden sm:inline">{t[lang].tournament}</span>
      </button>
    </div>
  );
}

export function Header() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { openModal } = useAuthModal();
  const { user, loading, logout } = useAuth();
  const [showDropdown, setShowDropdown] = useState(false);
  const { isExpanded } = useSidebar();
  const { lang } = useLang();
  const text = t[lang];

  return (
    <>
      <MobileSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <header className="fixed top-0 right-0 z-50 h-16 bg-[#0e1e35] border-b border-[#1a2f4a]" style={{ left: 0, transition: "left 0.25s ease" }}>
        <style>{`@media(min-width:768px){header{left:${isExpanded ? "240px" : "80px"}!important}}`}</style>
        <div className="h-full flex items-center justify-between header-inner" style={{paddingLeft:"16px", paddingRight:"16px"}}>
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
                SKILLOMAT
              </span>
            </Link>

            {/* Mode Switcher - 1 vs. 1 | Turnier (desktop only) */}
            <div className="hidden md:block">
              <Suspense fallback={<div style={{ width: "140px" }} />}>
                <ModeSwitcher />
              </Suspense>
            </div>
          </div>

          {/* Right Side */}
          <div className="flex items-center gap-2">
            {loading ? (
              <div style={{ width: "80px" }} />
            ) : user ? (
              /* Logged In */
              <div className="relative">
                <button
                  onClick={() => setShowDropdown(!showDropdown)}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-white/5 transition-colors"
                >
                  {/* Avatar */}
                  <div
                    style={{
                      width: "32px",
                      height: "32px",
                      borderRadius: "50%",
                      background: "linear-gradient(135deg, #0088ff, #00c8ff)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "13px",
                      fontWeight: 700,
                      color: "#fff",
                    }}
                  >
                    {user.username.charAt(0).toUpperCase()}
                  </div>
                  <div className="hidden md:block text-left">
                    <div className="text-sm font-semibold text-white leading-tight">{user.username}</div>
                    <div className="text-xs text-[#00c8ff] font-bold">{user.balance.toFixed(2)}€</div>
                  </div>
                  <svg className="w-4 h-4 text-[#888]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                    <path d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {/* Dropdown */}
                {showDropdown && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setShowDropdown(false)} />
                    <div
                      className="absolute right-0 top-full mt-2 z-50 w-48 rounded-xl overflow-hidden"
                      style={{
                        background: "#0b1828",
                        border: "1px solid #1a2f4a",
                        boxShadow: "0 20px 40px rgba(0,0,0,0.5)",
                      }}
                    >
                      <Link
                        href="/wallet"
                        onClick={() => setShowDropdown(false)}
                        className="flex items-center gap-3 px-4 py-3 text-sm text-[#888] hover:text-white hover:bg-white/5 transition-colors"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
                          <path d="M21 12a2.25 2.25 0 00-2.25-2.25H15a3 3 0 110-6h.75A2.25 2.25 0 0118 6v0a2.25 2.25 0 01-2.25 2.25H15M3 12h18M3 12a2.25 2.25 0 01-2.25-2.25V6A2.25 2.25 0 013 3.75h18A2.25 2.25 0 0123.25 6v3.75A2.25 2.25 0 0121 12M3 12v6.75A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V12" />
                        </svg>
                        {text.wallet}
                      </Link>
                      <div className="h-px bg-[#1a2f4a]" />
                      <button
                        onClick={async () => {
                          setShowDropdown(false);
                          await logout();
                        }}
                        className="w-full flex items-center gap-3 px-4 py-3 text-sm text-[#888] hover:text-[#ef4444] hover:bg-white/5 transition-colors"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
                          <path d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3-3h-9m9 0l-3-3m3 3l-3 3" />
                        </svg>
                        {text.logout}
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              /* Logged Out - Both buttons on mobile and desktop */
              <div className="flex items-center gap-2">
                <button
                  onClick={() => openModal("login")}
                  style={{
                    background: "transparent",
                    border: "1px solid rgba(255,255,255,0.2)",
                    borderRadius: "20px",
                    padding: "8px 18px",
                    fontSize: "13px",
                    fontWeight: 600,
                    color: "#fff",
                    cursor: "pointer",
                  }}
                >
                  {text.login}
                </button>
                <button
                  onClick={() => openModal("register")}
                  style={{
                    background: "#00c8ff",
                    border: "none",
                    borderRadius: "20px",
                    padding: "8px 18px",
                    fontSize: "13px",
                    fontWeight: 700,
                    color: "#000",
                    cursor: "pointer",
                  }}
                >
                  {text.register}
                </button>
              </div>
            )}
          </div>
        </div>
      </header>
    </>
  );
}
