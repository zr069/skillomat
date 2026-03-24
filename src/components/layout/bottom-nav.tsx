"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuthModal } from "@/context/auth-modal-context";
import { useAuth } from "@/context/auth-context";
import { useLang } from "@/context/language-context";
import { t } from "@/lib/translations";

const tabsBase = [
  { id: "home", labelKey: "home" as const, href: "/" },
  { id: "spiele", labelKey: "gamesTab" as const, href: null, action: "scroll" },
  { id: "turniere", labelKey: "tournamentsTab" as const, href: "/turniere" },
  { id: "wallet", labelKey: "walletTab" as const, href: "/wallet" },
  { id: "profil", labelKey: "profileTab" as const, href: null },
];

function TabIcon({ id, active }: { id: string; active: boolean }) {
  const color = active ? "#00c8ff" : "#555";
  const icons: Record<string, React.ReactElement> = {
    home: (
      <svg className="w-6 h-6" fill="none" stroke={color} viewBox="0 0 24 24" strokeWidth="1.5">
        <path d="M2.25 12l8.954-8.955a1.126 1.126 0 011.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
      </svg>
    ),
    spiele: (
      <svg className="w-6 h-6" fill="none" stroke={color} viewBox="0 0 24 24" strokeWidth="1.5">
        <path d="M14.25 6.087c0-.355.186-.676.401-.959.221-.29.349-.634.349-1.003 0-1.036-1.007-1.875-2.25-1.875s-2.25.84-2.25 1.875c0 .369.128.713.349 1.003.215.283.401.604.401.959v0a.64.64 0 01-.657.643 48.39 48.39 0 01-4.163-.3c.186 1.613.293 3.25.315 4.907a.656.656 0 01-.658.663v0c-.355 0-.676-.186-.959-.401a1.647 1.647 0 00-1.003-.349c-1.036 0-1.875 1.007-1.875 2.25s.84 2.25 1.875 2.25c.369 0 .713-.128 1.003-.349.283-.215.604-.401.959-.401v0c.31 0 .555.26.532.57a48.039 48.039 0 01-.642 5.056c1.518.19 3.058.309 4.616.354a.64.64 0 00.657-.643v0c0-.355-.186-.676-.401-.959a1.647 1.647 0 01-.349-1.003c0-1.035 1.008-1.875 2.25-1.875 1.243 0 2.25.84 2.25 1.875 0 .369-.128.713-.349 1.003-.215.283-.4.604-.4.959v0c0 .333.277.599.61.58a48.1 48.1 0 005.427-.63 48.05 48.05 0 00.582-4.717.532.532 0 00-.533-.57v0c-.355 0-.676.186-.959.401-.29.221-.634.349-1.003.349-1.035 0-1.875-1.007-1.875-2.25s.84-2.25 1.875-2.25c.37 0 .713.128 1.003.349.283.215.604.401.96.401v0a.656.656 0 00.658-.663 48.422 48.422 0 00-.37-5.36c-1.886.342-3.81.574-5.766.689a.578.578 0 01-.61-.58v0z" />
      </svg>
    ),
    turniere: (
      <svg className="w-6 h-6" fill="none" stroke={color} viewBox="0 0 24 24" strokeWidth="1.5">
        <path d="M16.5 18h-9M12 14.25V18M8.25 2.25h7.5v4.5a3.75 3.75 0 11-7.5 0v-4.5zM4.5 2.25h3.75v3a6 6 0 006 6h0M15.75 2.25h3.75v3a3 3 0 01-3 3h0" />
        <path d="M8.25 18h7.5v1.5a1.5 1.5 0 01-1.5 1.5h-4.5a1.5 1.5 0 01-1.5-1.5V18z" />
      </svg>
    ),
    wallet: (
      <svg className="w-6 h-6" fill="none" stroke={color} viewBox="0 0 24 24" strokeWidth="1.5">
        <path d="M21 12a2.25 2.25 0 00-2.25-2.25H15a3 3 0 110-6h.75A2.25 2.25 0 0118 6v0a2.25 2.25 0 01-2.25 2.25H15M3 12h18M3 12a2.25 2.25 0 01-2.25-2.25V6A2.25 2.25 0 013 3.75h18A2.25 2.25 0 0123.25 6v3.75A2.25 2.25 0 0121 12M3 12v6.75A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V12" />
      </svg>
    ),
    profil: (
      <svg className="w-6 h-6" fill="none" stroke={color} viewBox="0 0 24 24" strokeWidth="1.5">
        <path d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
      </svg>
    ),
  };
  return icons[id] || null;
}

export function BottomNav() {
  const pathname = usePathname();
  const { openModal } = useAuthModal();
  const { user } = useAuth();
  const { lang } = useLang();
  const text = t[lang];
  const tabs = tabsBase.map(tab => ({ ...tab, label: text[tab.labelKey] as string }));

  // Hide on game pages
  const isGamePage = pathname.startsWith("/game/");
  if (isGamePage) return null;

  const isActive = (tab: typeof tabs[number]) => {
    if (tab.id === "home") return pathname === "/";
    if (tab.id === "spiele") return false; // Home and Spiele share "/" but only Home highlights
    if (tab.href) return pathname === tab.href || pathname.startsWith(tab.href + "/");
    return false;
  };

  const handleTabClick = (tab: typeof tabs[number]) => {
    if (tab.id === "spiele") {
      // Scroll to games section
      const tabBar = document.getElementById("tab-bar");
      if (tabBar) {
        const headerHeight = 64;
        const top = tabBar.getBoundingClientRect().top + window.scrollY - headerHeight;
        window.scrollTo({ top, behavior: "smooth" });
      }
      return;
    }
    if (tab.id === "profil") {
      if (user) {
        // Already logged in - could navigate to profile
        return;
      }
      openModal("login");
    }
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-[#0b1828] border-t border-[#1e3a5f]" style={{ height: "60px", paddingBottom: "env(safe-area-inset-bottom)" }}>
      <div className="flex items-center justify-around h-full">
        {tabs.map((tab) => {
          const active = isActive(tab);

          if (tab.href) {
            return (
              <Link
                key={tab.id}
                href={tab.href}
                className="flex flex-col items-center justify-center flex-1 h-full gap-0.5"
              >
                <TabIcon id={tab.id} active={active} />
                <span
                  className="text-[10px] font-semibold"
                  style={{ color: active ? "#00c8ff" : "#555" }}
                >
                  {tab.label}
                </span>
              </Link>
            );
          }

          return (
            <button
              key={tab.id}
              onClick={() => handleTabClick(tab)}
              className="flex flex-col items-center justify-center flex-1 h-full gap-0.5 bg-transparent border-none cursor-pointer"
            >
              <TabIcon id={tab.id} active={active} />
              <span
                className="text-[10px] font-semibold"
                style={{ color: active ? "#00c8ff" : "#555" }}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
