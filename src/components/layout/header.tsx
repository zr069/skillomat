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
                      className="absolute right-0 top-full z-50"
                      style={{
                        marginTop: "8px",
                        width: "220px",
                        background: "#111827",
                        border: "1px solid #1e3a5f",
                        borderRadius: "14px",
                        boxShadow: "0 20px 50px rgba(0,0,0,0.6)",
                        overflow: "hidden",
                      }}
                    >
                      {/* User info */}
                      <div style={{ padding: "16px 18px", borderBottom: "1px solid #1e3a5f" }}>
                        <div style={{ fontSize: "14px", fontWeight: 700, color: "#fff", marginBottom: "4px" }}>{user.username}</div>
                        <div style={{ fontSize: "13px", color: "#6b8aaa" }}>{user.email}</div>
                      </div>

                      {/* Balance */}
                      <div style={{ padding: "14px 18px", borderBottom: "1px solid #1e3a5f", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ fontSize: "12px", color: "#6b8aaa", textTransform: "uppercase", letterSpacing: "0.5px" }}>{text.wallet}</span>
                        <span style={{ fontSize: "16px", fontWeight: 800, color: "#00c8ff" }}>{user.balance.toFixed(2)}€</span>
                      </div>

                      {/* Menu items */}
                      <div style={{ padding: "6px 0" }}>
                        <Link
                          href="/wallet"
                          onClick={() => setShowDropdown(false)}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "12px",
                            padding: "12px 18px",
                            fontSize: "14px",
                            color: "#8aa4c0",
                            textDecoration: "none",
                            transition: "all 0.15s",
                          }}
                        >
                          <svg style={{ width: "18px", height: "18px" }} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
                            <path d="M21 12a2.25 2.25 0 00-2.25-2.25H15a3 3 0 110-6h.75A2.25 2.25 0 0118 6v0a2.25 2.25 0 01-2.25 2.25H15M3 12h18M3 12v6.75A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V12" />
                          </svg>
                          {lang === "de" ? "Einzahlen" : "Deposit"}
                        </Link>

                        <Link
                          href="/wallet"
                          onClick={() => setShowDropdown(false)}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "12px",
                            padding: "12px 18px",
                            fontSize: "14px",
                            color: "#8aa4c0",
                            textDecoration: "none",
                            transition: "all 0.15s",
                          }}
                        >
                          <svg style={{ width: "18px", height: "18px" }} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
                            <path d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                          </svg>
                          {lang === "de" ? "Transaktionen" : "Transactions"}
                        </Link>
                      </div>

                      {/* Logout */}
                      <div style={{ borderTop: "1px solid #1e3a5f", padding: "6px 0" }}>
                        <button
                          onClick={async () => {
                            setShowDropdown(false);
                            await logout();
                          }}
                          style={{
                            width: "100%",
                            display: "flex",
                            alignItems: "center",
                            gap: "12px",
                            padding: "12px 18px",
                            fontSize: "14px",
                            color: "#ef4444",
                            background: "transparent",
                            border: "none",
                            cursor: "pointer",
                            transition: "all 0.15s",
                            textAlign: "left",
                          }}
                        >
                          <svg style={{ width: "18px", height: "18px" }} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
                            <path d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3-3h-9m9 0l-3-3m3 3l-3 3" />
                          </svg>
                          {text.logout}
                        </button>
                      </div>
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
