"use client";

import { useState } from "react";
import Link from "next/link";
import { GameCard } from "@/components/games/game-card";
import { GAMES } from "@/lib/games";

type CategoryTab = "hot" | "top" | "tournaments" | "quick" | "aim" | "puzzle" | "typing";

const categoryTabs: { id: CategoryTab; label: string; icon: string }[] = [
  { id: "hot", label: "Hot", icon: "fire" },
  { id: "top", label: "Top Spieler", icon: "trophy" },
  { id: "tournaments", label: "Turniere", icon: "medal" },
  { id: "quick", label: "Schnelle Duelle", icon: "zap" },
  { id: "aim", label: "Aim Games", icon: "target" },
  { id: "puzzle", label: "Puzzle", icon: "puzzle" },
  { id: "typing", label: "Speed Typing", icon: "keyboard" },
];

// Badges and onlinePlayers now come directly from GAMES in lib/games.ts

// Mock leaderboard data
const leaderboardData = [
  { rank: 1, name: "xSniper_Pro", winnings: "12,450.00€", games: 342, winRate: "78%" },
  { rank: 2, name: "TypeMaster99", winnings: "9,832.50€", games: 289, winRate: "72%" },
  { rank: 3, name: "StackKing", winnings: "8,125.00€", games: 256, winRate: "69%" },
  { rank: 4, name: "PuzzleWiz", winnings: "6,780.25€", games: 198, winRate: "74%" },
  { rank: 5, name: "SnakeGod", winnings: "5,420.00€", games: 187, winRate: "71%" },
  { rank: 6, name: "AimBot_X", winnings: "4,890.75€", games: 165, winRate: "68%" },
];

// Mock tournament data
const tournamentData = [
  { id: 1, name: "Daily Snake Championship", prize: "500€", date: "Heute 20:00", players: 48, maxPlayers: 64, game: "Snake Pro" },
  { id: 2, name: "Weekly Aim Arena Cup", prize: "2,500€", date: "Sa, 18:00", players: 112, maxPlayers: 128, game: "Aim Arena" },
  { id: 3, name: "Speed Typing Masters", prize: "1,000€", date: "So, 15:00", players: 28, maxPlayers: 32, game: "Type Duel" },
  { id: 4, name: "Puzzle Pro League", prize: "750€", date: "Mo, 19:00", players: 16, maxPlayers: 32, game: "Puzzle Clash" },
];

export default function HomePage() {
  return (
    <>
      {/* MOBILE VIEW */}
      <div className="md:hidden">
        <MobileHomePage />
      </div>

      {/* DESKTOP VIEW */}
      <div className="hidden md:block">
        <DesktopHomePage />
      </div>
    </>
  );
}

// ============================================
// MOBILE HOME PAGE
// ============================================
function MobileHomePage() {
  const [activeTab, setActiveTab] = useState<CategoryTab>("hot");

  return (
    <div className="min-h-screen bg-[#0e1e35] pb-24">
      {/* Hero Section */}
      <section className="min-h-[100dvh] flex flex-col relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-[#0b1828] via-[#0e1e35] to-[#132743]" />
        <div className="absolute inset-0 pattern-lines opacity-30" />
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-80 h-80 bg-[#00c8ff] rounded-full blur-[150px] opacity-20" />
        <div className="absolute bottom-1/4 left-1/4 w-60 h-60 bg-[#ff6b00] rounded-full blur-[120px] opacity-15" />

        <div className="relative z-10 flex-1 flex flex-col container">
          {/* Logo */}
          <div className="text-center mb-8">
            <span className="font-barlow-condensed text-2xl font-black text-white tracking-wider">
              SKILLER<span className="text-[#ff6b00]">1</span>
            </span>
          </div>

          {/* Bonus Amount */}
          <div className="text-center mb-4">
            <div className="text-[60px] sm:text-[80px] font-barlow-condensed font-black leading-none text-glow-cyan gradient-text-cyan">
              250€
            </div>
            <p className="text-xl text-white font-semibold mt-2">
              Willkommensbonus
            </p>
            <p className="text-[#8aa4c0] text-sm mt-1">
              + Gratis Einstiegsguthaben
            </p>
          </div>

          {/* Character Illustration */}
          <div className="flex-1 flex items-center justify-center py-8">
            <div className="relative w-64 h-64">
              <div className="absolute inset-0 bg-gradient-to-br from-[#ff6b00]/30 to-[#00c8ff]/30 rounded-full blur-[60px]" />
              <HeroIllustration />
              {/* Floating win notification */}
              <div className="absolute -right-4 top-8 bg-[#132743] border border-[rgba(255,255,255,0.1)] p-2.5 rounded-lg animate-float" style={{ animationDelay: "0.5s" }}>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 bg-[#00b86e] rounded-full flex items-center justify-center">
                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="3">
                      <path d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span className="text-[#00b86e] font-bold text-sm">+47€</span>
                </div>
              </div>
            </div>
          </div>

          {/* CTA Button */}
          <div className="px-0 mb-6">
            <Link href="/auth/register" className="block w-full">
              <button className="btn btn-cta w-full text-lg py-5">
                Jetzt Mitmachen
              </button>
            </Link>
          </div>

          {/* Payment Methods */}
          <div className="px-0 mb-8">
            <div className="flex gap-2 overflow-x-auto scroll-x py-2">
              {["VISA", "MC", "APPLE", "GPAY", "STRIPE"].map((method) => (
                <div
                  key={method}
                  className="px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-[11px] font-bold text-white/80"
                >
                  {method}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Category Tabs */}
      <section className="sticky top-16 bg-[#0e1e35] z-40 border-b border-[rgba(255,255,255,0.08)] py-4">
        <div className="container">
          <div className="flex gap-2 overflow-x-auto scroll-x">
          {categoryTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-[12px] font-semibold whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? "bg-[#ff6b00] text-white"
                  : "bg-[#132743] text-[#8aa4c0] hover:bg-[#1a3352] hover:text-white"
              }`}
            >
              <TabIcon name={tab.icon} active={activeTab === tab.id} />
              {tab.label}
            </button>
          ))}
          </div>
        </div>
      </section>

      {/* Tab Content */}
      <section className="py-6">
        <div className="container">
          <TabContent tab={activeTab} />
        </div>
      </section>

      {/* CTA Banner */}
      <CTABanner />

      {/* Mobile Bottom Nav */}
      <nav className="mobile-bottom-nav">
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
    </div>
  );
}

// ============================================
// DESKTOP HOME PAGE
// ============================================
function DesktopHomePage() {
  const [activeTab, setActiveTab] = useState<CategoryTab>("hot");
  const featuredGame = GAMES[0];
  const sideGames = GAMES.slice(1, 5);

  return (
    <div className="min-h-screen pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#0b1828] via-[#0e1e35] to-[#132743]" />
        <div className="absolute inset-0 pattern-lines opacity-40" />
        <div className="absolute top-0 left-1/4 w-48 h-48 lg:w-96 lg:h-96 bg-[#8b5cf6] rounded-full blur-[100px] lg:blur-[200px] opacity-10" />
        <div className="absolute bottom-0 right-1/4 w-48 h-48 lg:w-96 lg:h-96 bg-[#ff6b00] rounded-full blur-[100px] lg:blur-[200px] opacity-10" />

        <div className="relative z-10 py-16">
          <div className="container">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              {/* Left Content */}
              <div>
                <div className="inline-flex items-center gap-2 bg-[#ff6b00]/10 border border-[#ff6b00]/30 rounded-full px-4 py-2 mb-6">
                  <span className="w-2 h-2 bg-[#ff6b00] rounded-full animate-pulse" />
                  <span className="text-sm font-semibold text-[#ff6b00]">Live: 234 aktive Duelle</span>
                </div>

                <h1 className="text-4xl md:text-6xl lg:text-7xl font-barlow-condensed font-black mb-6 leading-[0.9]">
                  <span className="text-white">NUR </span>
                  <span className="gradient-text">KÖNNEN</span>
                  <br />
                  <span className="text-white">ZÄHLT.</span>
                </h1>

                <p className="text-xl text-[#8aa4c0] mb-8 max-w-lg leading-relaxed">
                  Echte 1v1 Duelle gegen echte Gegner. Kein Glück, kein Zufall —
                  <span className="text-white font-semibold"> nur dein Skill entscheidet</span>.
                </p>

                <div className="flex flex-wrap gap-4 mb-12">
                  <Link href="/auth/register" className="btn btn-cta text-lg px-10">
                    Jetzt starten
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                      <path d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </Link>
                  <Link href="/lobby" className="btn btn-secondary text-lg px-8">
                    Spiele entdecken
                  </Link>
                </div>

                <div className="flex gap-10">
                  <div>
                    <div className="text-4xl font-barlow-condensed font-black text-white">6</div>
                    <div className="text-sm text-[#5a7a9a] uppercase tracking-wider">Spiele</div>
                  </div>
                  <div className="w-px bg-[rgba(255,255,255,0.1)]" />
                  <div>
                    <div className="text-4xl font-barlow-condensed font-black text-[#ff6b00]">5%</div>
                    <div className="text-sm text-[#5a7a9a] uppercase tracking-wider">Fair Fee</div>
                  </div>
                  <div className="w-px bg-[rgba(255,255,255,0.1)]" />
                  <div>
                    <div className="text-4xl font-barlow-condensed font-black text-[#00c8ff]">24/7</div>
                    <div className="text-sm text-[#5a7a9a] uppercase tracking-wider">Live</div>
                  </div>
                </div>
              </div>

              {/* Right - Hero Illustration - hidden on mobile */}
              <div className="hidden lg:block relative">
                <div className="relative w-full max-w-lg mx-auto">
                  <div className="absolute inset-0 bg-gradient-to-br from-[#ff6b00]/30 to-[#00c8ff]/20 rounded-full blur-[100px]" />
                  <HeroIllustrationLarge />
                  {/* Floating Cards */}
                  <div className="absolute -left-8 top-1/4 bg-[#132743] border border-[rgba(255,255,255,0.1)] p-3 rounded-xl shadow-xl animate-float">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-[#00b86e] rounded-full flex items-center justify-center">
                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="3">
                          <path d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <div>
                        <div className="text-[10px] text-[#8aa4c0]">Gewonnen</div>
                        <div className="text-sm font-bold text-[#00b86e]">+47.50€</div>
                      </div>
                    </div>
                  </div>
                  <div className="absolute -right-4 bottom-1/3 bg-[#132743] border border-[rgba(255,255,255,0.1)] p-3 rounded-xl shadow-xl animate-float" style={{ animationDelay: "1s" }}>
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-[#ff6b00] rounded-full flex items-center justify-center">
                        <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                        </svg>
                      </div>
                      <div>
                        <div className="text-[10px] text-[#8aa4c0]">Rang</div>
                        <div className="text-sm font-bold text-white">#127</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Category Tabs */}
      <section className="sticky top-16 bg-[#0e1e35] z-40 border-b border-[rgba(255,255,255,0.08)]">
        <div className="container">
          <div className="flex items-center gap-2 h-14 overflow-x-auto scroll-x">
              {categoryTabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-5 py-2 rounded-full text-[13px] font-semibold whitespace-nowrap transition-all ${
                    activeTab === tab.id
                      ? "bg-[#ff6b00] text-white"
                      : "bg-[#132743] text-[#8aa4c0] hover:bg-[#1a3352] hover:text-white border border-transparent hover:border-[rgba(255,255,255,0.1)]"
                  }`}
                >
                  <TabIcon name={tab.icon} active={activeTab === tab.id} />
                  {tab.label}
                </button>
              ))}
          </div>
        </div>
      </section>

      {/* Tab Content */}
      <section className="py-12">
        <div className="container">
          <TabContent tab={activeTab} featuredGame={featuredGame} sideGames={sideGames} desktop />
        </div>
      </section>

      {/* CTA Banner */}
      <CTABanner desktop />

      {/* Live Feed */}
      <section className="bg-[#0b1828] border-t border-[rgba(255,255,255,0.08)] py-6">
        <div className="container">
          <div className="flex items-center gap-6 overflow-x-auto scroll-x py-2">
              {[
                { player: "xSniper_Pro", game: "Aim Arena", amount: "+38.00€" },
                { player: "TypeMaster99", game: "Type Duel", amount: "+24.50€" },
                { player: "StackKing", game: "Stack Master", amount: "+95.00€" },
                { player: "PuzzleWiz", game: "Puzzle Clash", amount: "+15.20€" },
                { player: "SnakeGod", game: "Snake Pro", amount: "+52.00€" },
              ].map((win, i) => (
                <div key={i} className="flex items-center gap-3 bg-[#132743] px-4 py-2.5 rounded-lg whitespace-nowrap">
                  <span className="w-2 h-2 bg-[#00b86e] rounded-full animate-pulse" />
                  <span className="text-[#8aa4c0] text-sm">{win.player}</span>
                  <span className="text-white font-medium text-sm">{win.game}</span>
                  <span className="text-[#00b86e] font-bold text-sm">{win.amount}</span>
                </div>
              ))}
          </div>
        </div>
      </section>
    </div>
  );
}

// ============================================
// TAB CONTENT COMPONENT
// ============================================
function TabContent({ tab, featuredGame, sideGames, desktop }: {
  tab: CategoryTab;
  featuredGame?: typeof GAMES[0];
  sideGames?: typeof GAMES;
  desktop?: boolean;
}) {
  // Games sorted by onlinePlayers (descending) - no random!
  const sortedByPlayers = [...GAMES].sort((a, b) => b.onlinePlayers - a.onlinePlayers);

  // Filter games by category (from games.ts)
  const quickGames = GAMES.filter(g => g.category === "quick");
  const aimGames = GAMES.filter(g => g.category === "aim");
  const puzzleGames = GAMES.filter(g => g.category === "puzzle");
  const typingGames = GAMES.filter(g => g.category === "typing");

  switch (tab) {
    case "hot":
      return desktop ? (
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            {featuredGame && (
              <GameCard
                {...featuredGame}
                featured
              />
            )}
          </div>
          <div className="grid grid-cols-2 gap-4">
            {sideGames?.map((game) => (
              <GameCard
                key={game.id}
                {...game}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {sortedByPlayers.map((game) => (
            <GameCard
              key={game.id}
              {...game}
            />
          ))}
        </div>
      );

    case "top":
      return (
        <div className="space-y-4">
          <h3 className="text-xl font-barlow-condensed font-bold text-white flex items-center gap-2">
            <svg className="w-5 h-5 text-[#ffd700]" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
            </svg>
            Top Spieler
          </h3>
          <div className={`${desktop ? "grid grid-cols-2 lg:grid-cols-3 gap-4" : "space-y-3"}`}>
            {leaderboardData.map((player) => (
              <div key={player.rank} className="bg-[#132743] border border-[rgba(255,255,255,0.08)] rounded-xl p-4 flex items-center gap-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg ${
                  player.rank === 1 ? "bg-[#ffd700] text-[#1a1a1a]" :
                  player.rank === 2 ? "bg-[#c0c0c0] text-[#1a1a1a]" :
                  player.rank === 3 ? "bg-[#cd7f32] text-white" :
                  "bg-[#1a3352] text-[#8aa4c0]"
                }`}>
                  {player.rank}
                </div>
                <div className="flex-1">
                  <div className="font-semibold text-white">{player.name}</div>
                  <div className="text-sm text-[#8aa4c0]">{player.games} Spiele | {player.winRate} Winrate</div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-[#00b86e]">{player.winnings}</div>
                  <div className="text-xs text-[#5a7a9a]">Gewonnen</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      );

    case "tournaments":
      return (
        <div className="space-y-4">
          <h3 className="text-xl font-barlow-condensed font-bold text-white flex items-center gap-2">
            <svg className="w-5 h-5 text-[#e0125a]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="14" r="6"/><path d="M9 2v6M15 2v6M12 8v2"/>
            </svg>
            Aktive Turniere
          </h3>
          <div className={`${desktop ? "grid grid-cols-2 gap-4" : "space-y-3"}`}>
            {tournamentData.map((tournament) => (
              <div key={tournament.id} className="bg-[#132743] border border-[rgba(255,255,255,0.08)] rounded-xl p-5 hover:border-[#ff6b00]/50 transition-all">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="font-bold text-white mb-1">{tournament.name}</div>
                    <div className="text-sm text-[#8aa4c0]">{tournament.game}</div>
                  </div>
                  <div className="bg-[#ff6b00] text-white text-sm font-bold px-3 py-1 rounded">
                    {tournament.prize}
                  </div>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2 text-[#8aa4c0]">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                      <rect x="3" y="4" width="18" height="18" rx="2" />
                      <path d="M16 2v4M8 2v4M3 10h18" />
                    </svg>
                    {tournament.date}
                  </div>
                  <div className="flex items-center gap-2 text-[#8aa4c0]">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                      <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/>
                    </svg>
                    {tournament.players}/{tournament.maxPlayers}
                  </div>
                </div>
                <div className="mt-4">
                  <div className="h-2 bg-[#0b1828] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#ff6b00] to-[#ff8533] rounded-full"
                      style={{ width: `${(tournament.players / tournament.maxPlayers) * 100}%` }}
                    />
                  </div>
                </div>
                <Link href={`/tournaments/${tournament.id}`} className="btn btn-primary w-full mt-4 text-sm">
                  Jetzt beitreten
                </Link>
              </div>
            ))}
          </div>
        </div>
      );

    case "quick":
      return (
        <div className="space-y-4">
          <h3 className="text-xl font-barlow-condensed font-bold text-white flex items-center gap-2">
            <svg className="w-5 h-5 text-[#00c8ff]" viewBox="0 0 24 24" fill="currentColor">
              <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
            </svg>
            Schnelle Duelle (ab 1€)
          </h3>
          <div className={`grid ${desktop ? "grid-cols-3 lg:grid-cols-4" : "grid-cols-2"} gap-4`}>
            {quickGames.map((game) => (
              <GameCard
                key={game.id}
                {...game}
              />
            ))}
          </div>
        </div>
      );

    case "aim":
      return (
        <div className="space-y-4">
          <h3 className="text-xl font-barlow-condensed font-bold text-white flex items-center gap-2">
            <svg className="w-5 h-5 text-[#ff416c]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2" fill="currentColor"/>
            </svg>
            Aim Games
          </h3>
          <div className={`grid ${desktop ? "grid-cols-2" : "grid-cols-1"} gap-4`}>
            {aimGames.map((game) => (
              <GameCard
                key={game.id}
                {...game}
                featured={desktop}
              />
            ))}
          </div>
        </div>
      );

    case "puzzle":
      return (
        <div className="space-y-4">
          <h3 className="text-xl font-barlow-condensed font-bold text-white flex items-center gap-2">
            <svg className="w-5 h-5 text-[#8e54e9]" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20 14h-3.5a2.5 2.5 0 010-5H20V4h-5v3.5a2.5 2.5 0 01-5 0V4H4v6h3.5a2.5 2.5 0 010 5H4v5h6v-3.5a2.5 2.5 0 015 0V20h5v-6z"/>
            </svg>
            Puzzle Games
          </h3>
          <div className={`grid ${desktop ? "grid-cols-2" : "grid-cols-2"} gap-4`}>
            {puzzleGames.map((game) => (
              <GameCard
                key={game.id}
                {...game}
              />
            ))}
          </div>
        </div>
      );

    case "typing":
      return (
        <div className="space-y-4">
          <h3 className="text-xl font-barlow-condensed font-bold text-white flex items-center gap-2">
            <svg className="w-5 h-5 text-[#38ef7d]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="2" y="4" width="20" height="16" rx="2"/>
              <path d="M6 8h.01M10 8h.01M14 8h.01M18 8h.01M8 12h.01M12 12h.01M16 12h.01M7 16h10"/>
            </svg>
            Speed Typing
          </h3>
          <div className={`grid ${desktop ? "grid-cols-2" : "grid-cols-1"} gap-4`}>
            {typingGames.map((game) => (
              <GameCard
                key={game.id}
                {...game}
                featured={desktop}
              />
            ))}
          </div>
        </div>
      );

    default:
      return null;
  }
}

// ============================================
// CTA BANNER COMPONENT
// ============================================
function CTABanner({ desktop }: { desktop?: boolean }) {
  return (
    <div className="container mb-8">
      <section className={`relative overflow-hidden ${desktop ? "py-16" : "py-10"} rounded-2xl`}>
        {/* Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#0b1828] via-[#132743] to-[#0e1e35]" />

        {/* Geometric Lines */}
        <div className="absolute inset-0 opacity-20">
          <svg className="w-full h-full" viewBox="0 0 800 300" preserveAspectRatio="none">
            <line x1="0" y1="100" x2="800" y2="50" stroke="#ff6b00" strokeWidth="1" opacity="0.3" />
            <line x1="0" y1="150" x2="800" y2="100" stroke="#00c8ff" strokeWidth="1" opacity="0.3" />
            <line x1="0" y1="200" x2="800" y2="150" stroke="#ff6b00" strokeWidth="1" opacity="0.3" />
            <line x1="0" y1="250" x2="800" y2="200" stroke="#00c8ff" strokeWidth="1" opacity="0.3" />
          </svg>
        </div>

        {/* Glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#ff6b00] rounded-full blur-[150px] opacity-10" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-[#00c8ff] rounded-full blur-[100px] opacity-10" />

        <div className={`relative z-10 ${desktop ? "flex items-center justify-between px-12" : "text-center px-6"}`}>
        {/* Text */}
        <div className={desktop ? "" : "mb-8"}>
          <h2 className={`font-barlow-condensed font-black text-white mb-3 ${desktop ? "text-4xl" : "text-3xl"}`}>
            Bereit für echte Wettkämpfe?
          </h2>
          <p className={`text-[#8aa4c0] ${desktop ? "text-lg max-w-xl" : "text-base"}`}>
            Registriere dich jetzt und zeige was du kannst. Bei uns zählt nur dein Skill.
          </p>
        </div>

        {/* CTA + Illustration */}
        <div className={`flex items-center ${desktop ? "gap-8" : "justify-center gap-4 flex-wrap"}`}>
          {/* SVG Illustration */}
          {desktop && (
            <div className="w-32 h-32 flex-shrink-0">
              <svg viewBox="0 0 100 100" className="w-full h-full">
                <defs>
                  <linearGradient id="ctaGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#ff6b00" />
                    <stop offset="100%" stopColor="#ffd700" />
                  </linearGradient>
                </defs>
                {/* Coins Stack */}
                <ellipse cx="50" cy="80" rx="35" ry="10" fill="#ff6b00" opacity="0.3" />
                <ellipse cx="50" cy="70" rx="30" ry="8" fill="url(#ctaGrad)" />
                <ellipse cx="50" cy="60" rx="30" ry="8" fill="url(#ctaGrad)" />
                <ellipse cx="50" cy="50" rx="30" ry="8" fill="url(#ctaGrad)" />
                {/* Trophy */}
                <g transform="translate(30, 10)">
                  <path d="M20 5 V20 C20 30 30 35 30 35 H10 C10 35 20 30 20 20 V5" fill="none" stroke="#ffd700" strokeWidth="3" />
                  <path d="M12 5 H28" stroke="#ffd700" strokeWidth="3" />
                  <polygon points="20,15 22,20 27,20 23,24 25,29 20,26 15,29 17,24 13,20 18,20" fill="#ffd700" />
                </g>
              </svg>
            </div>
          )}

          <Link href="/auth/register" className="btn btn-cta text-lg px-10 py-4">
            Jetzt kostenlos starten
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
              <path d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </Link>
        </div>
      </div>
      </section>
    </div>
  );
}

// ============================================
// ICON COMPONENTS
// ============================================
function TabIcon({ name, active }: { name: string; active: boolean }) {
  const color = active ? "white" : "#8aa4c0";

  const icons: Record<string, JSX.Element> = {
    fire: <svg className="w-4 h-4" fill={color} viewBox="0 0 24 24"><path d="M12 2c1.4 3.8 5 6.8 5 11.5 0 4.1-2.9 7.5-6.5 7.5S4 17.6 4 13.5C4 8.8 7.6 5.8 9 2c.5 2 2 4 3 4z"/></svg>,
    trophy: <svg className="w-4 h-4" fill={color} viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>,
    medal: <svg className="w-4 h-4" fill="none" stroke={color} viewBox="0 0 24 24" strokeWidth="2"><circle cx="12" cy="14" r="6"/><path d="M9 2v6M15 2v6M12 8v2"/></svg>,
    zap: <svg className="w-4 h-4" fill={color} viewBox="0 0 24 24"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>,
    target: <svg className="w-4 h-4" fill="none" stroke={color} viewBox="0 0 24 24" strokeWidth="2"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2" fill={color}/></svg>,
    puzzle: <svg className="w-4 h-4" fill={color} viewBox="0 0 24 24"><path d="M20 14h-3.5a2.5 2.5 0 010-5H20V4h-5v3.5a2.5 2.5 0 01-5 0V4H4v6h3.5a2.5 2.5 0 010 5H4v5h6v-3.5a2.5 2.5 0 015 0V20h5v-6z"/></svg>,
    keyboard: <svg className="w-4 h-4" fill="none" stroke={color} viewBox="0 0 24 24" strokeWidth="2"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M6 8h.01M10 8h.01M14 8h.01M18 8h.01M8 12h.01M12 12h.01M16 12h.01M7 16h10"/></svg>,
  };

  return icons[name] || null;
}

function HeroIllustration() {
  return (
    <svg viewBox="0 0 200 200" className="w-full h-full relative z-10 animate-float-rotate drop-shadow-2xl">
      <defs>
        <linearGradient id="mobileCharGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ff6b00" />
          <stop offset="100%" stopColor="#ff8533" />
        </linearGradient>
      </defs>
      <path d="M100 20 L160 50 V110 C160 150 100 180 100 180 C100 180 40 150 40 110 V50 L100 20Z"
        fill="#132743" stroke="url(#mobileCharGrad)" strokeWidth="3" />
      <g transform="translate(60, 45)">
        <path d="M40 10 V40 C40 65 60 80 60 80 H20 C20 80 40 65 40 40 V10" fill="none" stroke="url(#mobileCharGrad)" strokeWidth="5" strokeLinecap="round" />
        <path d="M25 10 H55" stroke="url(#mobileCharGrad)" strokeWidth="5" strokeLinecap="round" />
        <path d="M30 80 V90 H50 V80" stroke="url(#mobileCharGrad)" strokeWidth="4" />
        <path d="M25 90 H55" stroke="url(#mobileCharGrad)" strokeWidth="5" strokeLinecap="round" />
        <path d="M25 18 C5 18 5 40 25 40" fill="none" stroke="url(#mobileCharGrad)" strokeWidth="4" />
        <path d="M55 18 C75 18 75 40 55 40" fill="none" stroke="url(#mobileCharGrad)" strokeWidth="4" />
        <polygon points="40,30 43,38 52,38 45,44 48,52 40,47 32,52 35,44 28,38 37,38" fill="#ffd700" />
      </g>
      <circle cx="35" cy="60" r="8" fill="#00c8ff" opacity="0.8" />
      <circle cx="165" cy="80" r="6" fill="#ff6b00" opacity="0.8" />
      <circle cx="155" cy="140" r="10" fill="#00b86e" opacity="0.8" />
      <circle cx="45" cy="150" r="5" fill="#e0125a" opacity="0.8" />
      <g transform="translate(135, 105)">
        <circle cx="20" cy="20" r="20" fill="#ff6b00" />
        <text x="20" y="26" textAnchor="middle" fontSize="14" fill="white" fontWeight="bold">VS</text>
      </g>
    </svg>
  );
}

function HeroIllustrationLarge() {
  return (
    <svg viewBox="0 0 400 400" className="w-full h-full relative z-10 drop-shadow-2xl">
      <defs>
        <linearGradient id="heroGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ff6b00" />
          <stop offset="100%" stopColor="#ff8533" />
        </linearGradient>
        <linearGradient id="shieldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#132743" />
          <stop offset="100%" stopColor="#0e1e35" />
        </linearGradient>
      </defs>
      <path d="M200 40 L320 100 V200 C320 280 200 360 200 360 C200 360 80 280 80 200 V100 L200 40Z"
        fill="url(#shieldGrad)" stroke="url(#heroGradient)" strokeWidth="4" />
      <g transform="translate(120, 90)">
        <path d="M80 20 V60 C80 110 120 140 120 140 H40 C40 140 80 110 80 60 V20" fill="none" stroke="url(#heroGradient)" strokeWidth="8" strokeLinecap="round" />
        <path d="M50 20 H110" stroke="url(#heroGradient)" strokeWidth="8" strokeLinecap="round" />
        <path d="M60 140 V165 H100 V140" stroke="url(#heroGradient)" strokeWidth="6" />
        <path d="M50 165 H110" stroke="url(#heroGradient)" strokeWidth="8" strokeLinecap="round" />
        <path d="M50 30 C15 30 15 70 50 70" fill="none" stroke="url(#heroGradient)" strokeWidth="6" />
        <path d="M110 30 C145 30 145 70 110 70" fill="none" stroke="url(#heroGradient)" strokeWidth="6" />
        <polygon points="80,55 86,75 106,75 90,88 96,108 80,96 64,108 70,88 54,75 74,75" fill="#ffd700" />
      </g>
      <g className="animate-float">
        <circle cx="70" cy="120" r="12" fill="#00c8ff" opacity="0.8" />
        <circle cx="330" cy="150" r="10" fill="#ff6b00" opacity="0.8" />
        <circle cx="340" cy="280" r="15" fill="#00b86e" opacity="0.8" />
        <circle cx="60" cy="300" r="8" fill="#e0125a" opacity="0.8" />
      </g>
      <g transform="translate(280, 240)">
        <circle cx="30" cy="30" r="30" fill="#ff6b00" />
        <text x="30" y="38" textAnchor="middle" fontSize="22" fill="white" fontWeight="bold" fontFamily="Barlow Condensed">VS</text>
      </g>
    </svg>
  );
}
