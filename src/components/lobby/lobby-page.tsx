"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { GAMES, GameCategory } from "@/lib/games";
import { GameIllustration } from "@/components/games/game-illustrations";
import { useLang, Language } from "@/context/language-context";
import { t } from "@/lib/translations";

// Hero content for different modes
const heroContent = {
  "1vs1": {
    title: "SKILLOMAT DUELLE",
    titleEn: "SKILLOMAT DUELS",
    sub: "1v1 Skill-Gaming - Der Bessere gewinnt!",
    subEn: "1v1 Skill Gaming - The better player wins!",
    cta: "START PLAYING",
    ctaEn: "START PLAYING",
    slides: [
      { title: "1 vs. 1 Duelle", titleEn: "1 vs. 1 Duels", sub: "Spiel gegen echte Gegner", subEn: "Play against real opponents" },
      { title: "Kein Glücksspiel", titleEn: "No Gambling", sub: "100% Skill entscheidet", subEn: "100% Skill decides" },
      { title: "Echtes Geld gewinnen", titleEn: "Win Real Money", sub: "Dein Skill, dein Gewinn", subEn: "Your skill, your win" },
      { title: "100% Legal & Fair", titleEn: "100% Legal & Fair", sub: "Geprüft und sicher", subEn: "Verified and secure" },
    ]
  },
  "turnier": {
    title: "SKILLOMAT TURNIERE",
    titleEn: "SKILLOMAT TOURNAMENTS",
    sub: "Tritt an, gewinne Preise. Nur Skill zählt.",
    subEn: "Compete, win prizes. Only skill counts.",
    cta: "JETZT ANMELDEN",
    ctaEn: "JOIN NOW",
    slides: [
      { title: "Turniere für alle", titleEn: "Tournaments for all", sub: "Von €5 bis €2.000 Preisgeld", subEn: "From €5 to €2,000 prize pool" },
      { title: "Fair & Transparent", titleEn: "Fair & Transparent", sub: "Kein Zufall, nur Können", subEn: "No luck, only skill" },
      { title: "Sofort auszahlen", titleEn: "Instant payout", sub: "Gewinne direkt auf dein Konto", subEn: "Winnings direct to your account" },
      { title: "100% Legal", titleEn: "100% Legal", sub: "Geprüft und zertifiziert", subEn: "Verified and certified" },
    ]
  }
};

// Slider images (shared between modes)
const sliderImages = [
  "/slider/slide1.png",
  "/slider/slide2.png",
  "/slider/slide3.png",
  "/slider/slide4.png",
];

type TabId = "alle" | "hot" | "neu" | "beliebt" | "schnell" | "aim" | "puzzle" | "speed" | "top";

// Mock winner data for ticker
const recentWinners = [
  { id: 1, game: "Snake Pro", gameId: "snake-pro", username: "xSniper_Pro", amount: 47.50 },
  { id: 2, game: "Aim Arena", gameId: "aim-arena", username: "AimBot_X", amount: 38.00 },
  { id: 3, game: "Type Duel", gameId: "type-duel", username: "TypeMaster99", amount: 24.50 },
  { id: 4, game: "Stack Master", gameId: "stack-master", username: "StackKing", amount: 95.00 },
  { id: 5, game: "Puzzle Clash", gameId: "puzzle-clash", username: "PuzzleWiz", amount: 15.20 },
  { id: 6, game: "Flappy Duel", gameId: "flappy-duel", username: "FlappyGod", amount: 62.00 },
  { id: 7, game: "Pong Pro", gameId: "pong-pro", username: "PongChamp", amount: 33.75 },
  { id: 8, game: "Click Master", gameId: "click-master", username: "ClickQueen", amount: 28.90 },
];

// Mock tournament data with status
const tournaments = [
  { id: 1, name: "Snake Weekly", gameId: "snake-pro", prize: "€500", players: 87, maxPlayers: 128, date: "Sa 29. März · 20:00", status: "open" as const },
  { id: 2, name: "Type Duel Cup", gameId: "type-duel", prize: "€250", players: 41, maxPlayers: 64, date: "So 30. März · 18:00", status: "live" as const },
  { id: 3, name: "Aim Arena Open", gameId: "aim-arena", prize: "€1.000", players: 203, maxPlayers: 256, date: "Sa 5. April · 21:00", status: "upcoming" as const },
  { id: 4, name: "Pong Pro Masters", gameId: "pong-pro", prize: "€750", players: 28, maxPlayers: 64, date: "Fr 4. April · 19:00", status: "open" as const },
  { id: 5, name: "Click Speed Grand Prix", gameId: "click-master", prize: "€2.000", players: 156, maxPlayers: 512, date: "Sa 12. April · 20:00", status: "upcoming" as const },
  { id: 6, name: "Puzzle Clash League", gameId: "puzzle-clash", prize: "€300", players: 19, maxPlayers: 32, date: "So 6. April · 17:00", status: "live" as const },
];

// Mock ranking data
const rankings = [
  { rank: 1, name: "SnakeGod", played: 47, wins: 38, earned: "€2.840" },
  { rank: 2, name: "AimBot_X", played: 52, wins: 41, earned: "€2.210" },
  { rank: 3, name: "TypeMaster99", played: 33, wins: 24, earned: "€1.890" },
  { rank: 4, name: "ClickQueen", played: 61, wins: 45, earned: "€1.650" },
  { rank: 5, name: "PuzzleWiz", played: 28, wins: 19, earned: "€1.420" },
];

interface LobbyPageProps {
  defaultCategory?: GameCategory | "top";
}

// Wrapper component to handle Suspense for useSearchParams
function LobbyPageContent({ defaultCategory }: LobbyPageProps) {
  const { lang } = useLang();
  const text = t[lang];
  const searchParams = useSearchParams();
  const mode = searchParams.get("mode") || "1vs1";
  const filter = searchParams.get("filter");

  // Filter tournaments based on filter param
  const filteredTournaments = (() => {
    if (!filter) return tournaments;
    if (filter === "live") return tournaments.filter(t => t.status === "live");
    if (filter === "open") return tournaments.filter(t => t.status === "open");
    if (filter === "upcoming") return tournaments.filter(t => t.status === "upcoming");
    if (filter === "mine") return []; // Empty for now (requires login)
    if (filter === "ranking") return [...tournaments].sort((a, b) => b.players - a.players);
    return tournaments;
  })();

  // Map defaultCategory to TabId
  const getInitialTab = (): TabId => {
    if (!defaultCategory) return "alle";
    if (defaultCategory === "aim") return "aim";
    if (defaultCategory === "puzzle") return "puzzle";
    if (defaultCategory === "speed") return "speed";
    if (defaultCategory === "top") return "top";
    return "alle";
  };

  const [activeTab, setActiveTab] = useState<TabId>(getInitialTab());
  const [searchQuery, setSearchQuery] = useState("");
  const tickerRef = useRef<HTMLDivElement>(null);

  // Handle tab click with scroll on mobile
  const handleTabClick = (tabId: TabId) => {
    setActiveTab(tabId);
    // Only scroll on mobile
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      setTimeout(() => {
        const tabBar = document.getElementById("tab-bar");
        if (tabBar) {
          const headerHeight = 64;
          const top = tabBar.getBoundingClientRect().top + window.scrollY - headerHeight;
          window.scrollTo({ top, behavior: "smooth" });
        }
      }, 50);
    }
  };

  // Tabs with translated labels (Turniere removed - now in header mode switcher)
  const tabs: { id: TabId; label: string }[] = [
    { id: "alle", label: text.all },
    { id: "hot", label: text.hot },
    { id: "neu", label: text.new },
    { id: "beliebt", label: text.popular },
    { id: "schnell", label: text.fast },
  ];

  // Filter games based on activeTab
  const getFilteredGames = () => {
    const games = [...GAMES];

    switch (activeTab) {
      case "alle":
        return games;
      case "hot":
        return games.filter(g => g.badge === "hot" || g.badge === "top");
      case "neu":
        return games.filter(g => g.badge === "new");
      case "beliebt":
        return games.sort((a, b) => b.onlinePlayers - a.onlinePlayers);
      case "schnell":
        return games.filter(g => g.minBet <= 1);
      case "aim":
        return games.filter(g => g.category === "aim");
      case "puzzle":
        return games.filter(g => g.category === "puzzle");
      case "speed":
        return games.filter(g => g.category === "speed");
      case "top":
        return games.sort((a, b) => b.onlinePlayers - a.onlinePlayers).slice(0, 8);
      default:
        return games;
    }
  };

  const filteredGames = getFilteredGames();

  // Search filter
  const searchFilteredGames = filteredGames.filter(game =>
    game.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Get title based on activeTab
  const getTabTitle = () => {
    switch (activeTab) {
      case "alle": return text.allGames;
      case "hot": return text.hotGames;
      case "neu": return text.newGames;
      case "beliebt": return text.popularGames;
      case "schnell": return text.fastGames;
      case "aim": return text.aimGames;
      case "puzzle": return text.puzzleGames;
      case "speed": return text.speedGames;
      case "top": return text.topGames;
      default: return text.allGames;
    }
  };

  // Badge translations
  const getBadgeLabel = (badge: string) => {
    switch (badge) {
      case "hot": return text.hot;
      case "new": return text.new;
      case "top": return text.top;
      case "exclusive": return text.exclusive;
      default: return badge;
    }
  };

  // Main content - Hero always shown, then mode-specific content below
  return (
    <div className="min-h-screen pb-8">
      {/* Hero Banner - Promo Card + Image Slider (always shown) */}
      <HeroSection lang={lang} text={text} mode={mode} />

      {/* Turnier Mode Content */}
      {mode === "turnier" && (
        <div style={{ padding: "24px 16px" }} className="max-w-[1400px] mx-auto">
          {/* Filter: mine - Login Required */}
          {filter === "mine" && (
            <div style={{ textAlign: "center", padding: "48px 24px" }}>
              <div style={{ color: "#fff", fontSize: "18px", fontWeight: 700, marginBottom: "8px" }}>
                {lang === "de" ? "Bitte einloggen" : "Please log in"}
              </div>
              <div style={{ color: "#6b8aaa", fontSize: "14px", marginBottom: "24px" }}>
                {lang === "de"
                  ? "Melde dich an um deine Turniere zu sehen."
                  : "Log in to see your tournaments."}
              </div>
              <button
                style={{
                  background: "linear-gradient(135deg, #0055ff, #00c8ff)",
                  color: "#fff",
                  border: "none",
                  borderRadius: "10px",
                  padding: "12px 28px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                {lang === "de" ? "Jetzt anmelden" : "Sign in now"}
              </button>
            </div>
          )}

          {/* Filter: ranking - Rankings Table */}
          {filter === "ranking" && (
            <>
              <h2 style={{ fontSize: "20px", fontWeight: 900, color: "#fff", marginBottom: "24px" }}>
                {lang === "de" ? "Rangliste" : "Rankings"}
              </h2>
              <div style={{ background: "#0b1828", border: "1px solid #1e3a5f", borderRadius: "14px", overflow: "hidden" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr style={{ borderBottom: "1px solid #1e3a5f" }}>
                      <th style={{ padding: "14px 16px", textAlign: "left", color: "#6b8aaa", fontSize: "12px", fontWeight: 600, textTransform: "uppercase" }}>
                        {lang === "de" ? "Rang" : "Rank"}
                      </th>
                      <th style={{ padding: "14px 16px", textAlign: "left", color: "#6b8aaa", fontSize: "12px", fontWeight: 600, textTransform: "uppercase" }}>
                        {lang === "de" ? "Spieler" : "Player"}
                      </th>
                      <th style={{ padding: "14px 16px", textAlign: "center", color: "#6b8aaa", fontSize: "12px", fontWeight: 600, textTransform: "uppercase" }}>
                        {lang === "de" ? "Turniere" : "Tournaments"}
                      </th>
                      <th style={{ padding: "14px 16px", textAlign: "center", color: "#6b8aaa", fontSize: "12px", fontWeight: 600, textTransform: "uppercase" }}>
                        {lang === "de" ? "Siege" : "Wins"}
                      </th>
                      <th style={{ padding: "14px 16px", textAlign: "right", color: "#6b8aaa", fontSize: "12px", fontWeight: 600, textTransform: "uppercase" }}>
                        {lang === "de" ? "Gewinn" : "Earned"}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {rankings.map((player) => (
                      <tr
                        key={player.rank}
                        style={{
                          borderBottom: "1px solid #1e3a5f",
                          background: player.rank <= 3
                            ? player.rank === 1 ? "rgba(255,215,0,0.08)"
                              : player.rank === 2 ? "rgba(192,192,192,0.08)"
                              : "rgba(205,127,50,0.08)"
                            : "transparent",
                        }}
                      >
                        <td style={{ padding: "14px 16px" }}>
                          <span style={{
                            fontWeight: 700,
                            fontSize: "14px",
                            color: player.rank === 1 ? "#ffd700"
                              : player.rank === 2 ? "#c0c0c0"
                              : player.rank === 3 ? "#cd7f32"
                              : "#fff",
                          }}>
                            #{player.rank}
                          </span>
                        </td>
                        <td style={{ padding: "14px 16px", color: "#fff", fontWeight: 600, fontSize: "14px" }}>
                          {player.name}
                        </td>
                        <td style={{ padding: "14px 16px", textAlign: "center", color: "#6b8aaa", fontSize: "14px" }}>
                          {player.played}
                        </td>
                        <td style={{ padding: "14px 16px", textAlign: "center", color: "#22c55e", fontWeight: 600, fontSize: "14px" }}>
                          {player.wins}
                        </td>
                        <td style={{ padding: "14px 16px", textAlign: "right", color: "#00c8ff", fontWeight: 700, fontSize: "14px" }}>
                          {player.earned}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* Other filters: Tournament Grid */}
          {filter !== "mine" && filter !== "ranking" && (
            <>
              <h2 style={{ fontSize: "20px", fontWeight: 900, color: "#fff", marginBottom: "24px" }}>
                {lang === "de" ? "Aktuelle Turniere" : "Active Tournaments"}
              </h2>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
                  gap: "16px",
                }}
              >
                {filteredTournaments.map((tournament) => (
                  <div
                    key={tournament.id}
                    style={{
                      background: "#0b1828",
                      border: "1px solid #1e3a5f",
                      borderRadius: "14px",
                      overflow: "hidden",
                    }}
                  >
                    {/* Game Illustration */}
                    <div style={{ height: "140px", position: "relative", background: "#1a2f4a" }}>
                      <GameIllustration gameId={tournament.gameId} />
                      {/* Status Badge */}
                      <div
                        style={{
                          position: "absolute",
                          top: "12px",
                          left: "12px",
                          background: tournament.status === "live" ? "#e53935"
                            : tournament.status === "open" ? "#22c55e"
                            : "#6b8aaa",
                          borderRadius: "4px",
                          padding: "3px 8px",
                          fontSize: "10px",
                          fontWeight: 700,
                          color: "#fff",
                          letterSpacing: "1px",
                          display: "flex",
                          alignItems: "center",
                          gap: "4px",
                        }}
                      >
                        {tournament.status === "live" && (
                          <span
                            style={{
                              width: "6px",
                              height: "6px",
                              borderRadius: "50%",
                              background: "#fff",
                              animation: "pulse 1.5s infinite",
                            }}
                          />
                        )}
                        {tournament.status === "live" ? "LIVE"
                          : tournament.status === "open" ? "OFFEN"
                          : "DEMNÄCHST"}
                      </div>
                    </div>

                    {/* Info */}
                    <div style={{ padding: "16px" }}>
                      <div style={{ fontSize: "16px", fontWeight: 900, color: "#fff", marginBottom: "4px" }}>
                        {tournament.name}
                      </div>
                      <div style={{ fontSize: "12px", color: "#6b8aaa", marginBottom: "16px" }}>
                        {tournament.date}
                      </div>

                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "16px" }}>
                        <div>
                          <div style={{ fontSize: "11px", color: "#6b8aaa", textTransform: "uppercase" }}>
                            {lang === "de" ? "Preisgeld" : "Prize"}
                          </div>
                          <div style={{ fontSize: "20px", fontWeight: 900, color: "#00c8ff" }}>
                            {tournament.prize}
                          </div>
                        </div>
                        <div style={{ textAlign: "right" }}>
                          <div style={{ fontSize: "11px", color: "#6b8aaa", textTransform: "uppercase" }}>
                            {lang === "de" ? "Teilnehmer" : "Players"}
                          </div>
                          <div style={{ fontSize: "16px", fontWeight: 700, color: "#fff" }}>
                            {tournament.players}/{tournament.maxPlayers}
                          </div>
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div style={{ background: "#1e3a5f", borderRadius: "4px", height: "4px", marginBottom: "16px" }}>
                        <div
                          style={{
                            background: "#00c8ff",
                            borderRadius: "4px",
                            height: "4px",
                            width: `${(tournament.players / tournament.maxPlayers) * 100}%`,
                          }}
                        />
                      </div>

                      <button
                        style={{
                          width: "100%",
                          padding: "12px",
                          background: "linear-gradient(135deg, #0055ff, #00c8ff)",
                          border: "none",
                          borderRadius: "10px",
                          color: "#fff",
                          fontWeight: 700,
                          fontSize: "14px",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: "8px",
                        }}
                      >
                        {lang === "de" ? "ANMELDEN" : "JOIN"} →
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {filteredTournaments.length === 0 && (
                <div style={{ textAlign: "center", padding: "48px 24px", color: "#6b8aaa" }}>
                  {lang === "de" ? "Keine Turniere gefunden" : "No tournaments found"}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* 1vs1 Mode: Tab Bar + Games Grid */}
      {mode !== "turnier" && (
        <>

      {/* Tab Bar with Search */}
      <section id="tab-bar" className="border-b border-[#1a2f4a]" style={{ marginTop: "8px" }}>
        <div className="max-w-[1400px] mx-auto flex items-center justify-between gap-4 px-3 md:px-0">
          {/* Tabs */}
          <div className="flex overflow-x-auto scroll-x">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleTabClick(tab.id)}
                className={`px-4 py-3 text-sm font-semibold whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? "text-white border-b-2 border-[#00c8ff]"
                    : "text-[#666] hover:text-[#888]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="hidden md:block relative">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#555]"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              strokeWidth="2"
            >
              <circle cx="11" cy="11" r="8"/>
              <path d="M21 21l-4.35-4.35"/>
            </svg>
            <input
              type="text"
              placeholder={text.searchGame}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>
        </div>
      </section>

      {/* Winner Ticker */}
      <section style={{ paddingTop: "20px", paddingBottom: "20px" }} className="border-b border-[#1a2f4a] overflow-hidden">
        <div className="max-w-[1400px] mx-auto flex items-center gap-3 px-3 md:px-0" style={{ marginBottom: "16px" }}>
          <span className="w-2 h-2 bg-[#22c55e] rounded-full animate-pulse" />
          <span className="text-sm font-semibold text-[#888]">{text.recentWinners}</span>
        </div>

        <div className="relative">
          <div
            ref={tickerRef}
            className="flex gap-3 animate-scroll-left winner-ticker"
          >
            {/* Duplicate for seamless loop */}
            {[...recentWinners, ...recentWinners].map((winner, index) => (
              <div key={`${winner.id}-${index}`} className="winner-card">
                <div className="w-8 h-8 rounded-lg overflow-hidden bg-[#1a2f4a] flex items-center justify-center">
                  <div className="w-6 h-6">
                    <GameIllustration gameId={winner.gameId} />
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#888]">{winner.game}</div>
                  <div className="text-xs text-white font-semibold">{winner.username}</div>
                </div>
                <span className="text-[#00c8ff] font-bold text-sm ml-2">
                  +{winner.amount.toFixed(2)}€
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Content Section */}
      <div className="pt-4 pb-4 md:pt-8 md:pb-8">
        <div className="max-w-[1400px] mx-auto">
        {/* Section Header */}
        <div className="section-header mb-6">
          <h2 className="section-title">
            <svg className="w-5 h-5 text-[#00c8ff]" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
            </svg>
            {getTabTitle()}
            <span className="text-[#888] font-normal text-sm ml-2">
              ({searchFilteredGames.length} {text.gamesCount})
            </span>
          </h2>
        </div>

        {/* Games Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-3">
          {searchFilteredGames.map((game) => (
            <GameCard key={game.id} game={game} text={text} getBadgeLabel={getBadgeLabel} />
          ))}
          {searchFilteredGames.length === 0 && (
            <div className="col-span-full text-center py-12 text-[#666]">
              {text.noGamesFound}
            </div>
          )}
        </div>
        </div>
      </div>
      </>
      )}
    </div>
  );
}

// Export wrapper with Suspense for SSR compatibility
export function LobbyPage({ defaultCategory }: LobbyPageProps) {
  return (
    <Suspense fallback={<LobbyPageSkeleton />}>
      <LobbyPageContent defaultCategory={defaultCategory} />
    </Suspense>
  );
}

// Loading skeleton
function LobbyPageSkeleton() {
  return (
    <div className="min-h-screen pb-8">
      <div style={{ height: "280px", background: "#0b1828" }} className="animate-pulse" />
      <div style={{ height: "60px", background: "#0e1e35" }} className="border-b border-[#1a2f4a]" />
      <div className="max-w-[1400px] mx-auto px-3 py-8">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-3">
          {[...Array(16)].map((_, i) => (
            <div key={i} className="aspect-square rounded-xl bg-[#0b1828] animate-pulse" />
          ))}
        </div>
      </div>
    </div>
  );
}

// Hero Section Component with Slider
function HeroSection({ lang, text, mode }: { lang: Language; text: (typeof t)[keyof typeof t]; mode: string }) {
  // Get content based on mode
  const content = heroContent[mode as keyof typeof heroContent] || heroContent["1vs1"];

  // Build slides with images
  const slides = content.slides.map((slide, i) => ({
    ...slide,
    src: sliderImages[i] || sliderImages[0],
  }));

  // Desktop: pairs (0-1), Mobile: single slides (0-3)
  const [currentPair, setCurrentPair] = useState(0);
  const [currentSlide, setCurrentSlide] = useState(0);

  // Auto-play for both
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentPair((p) => (p + 1) % 2);
      setCurrentSlide((s) => (s + 1) % slides.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const goToPrevDesktop = () => setCurrentPair((p) => (p - 1 + 2) % 2);
  const goToNextDesktop = () => setCurrentPair((p) => (p + 1) % 2);
  const goToPrevMobile = () => setCurrentSlide((s) => (s - 1 + slides.length) % slides.length);
  const goToNextMobile = () => setCurrentSlide((s) => (s + 1) % slides.length);

  // Promo Card Content (shared between mobile and desktop)
  const PromoCardContent = () => (
    <>
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M 10 0 L 0 0 0 10" fill="none" stroke="white" strokeWidth="0.5"/>
          </pattern>
          <rect width="100" height="100" fill="url(#grid)" />
        </svg>
      </div>

      <div className="relative z-10">
        <h2 className="text-xl md:text-3xl font-barlow-condensed font-black text-white" style={{ marginBottom: "8px" }}>
          {lang === "de" ? content.title : content.titleEn}
        </h2>
        <p className="text-white/80 text-xs md:text-sm" style={{ marginBottom: "12px" }}>
          {lang === "de" ? content.sub : content.subEn}
        </p>

        {/* Payment Methods */}
        <div className="flex items-center gap-1.5 md:gap-2 mb-3 md:mb-5">
          {[
            { src: "/payment/paypal.png", alt: "PayPal" },
            { src: "/payment/klarna.png?v=4", alt: "Klarna" },
            { src: "/payment/visa.png", alt: "Visa" },
            { src: "/payment/google-pay.png", alt: "Google Pay" },
            { src: "/payment/apple-pay.png", alt: "Apple Pay" },
          ].map((method) => (
            <div
              key={method.alt}
              className="bg-white/20 rounded-md flex items-center justify-center"
              style={{ width: "40px", height: "26px", padding: "3px" }}
            >
              <Image
                src={method.src}
                alt={method.alt}
                width={34}
                height={20}
                style={{ maxWidth: "34px", maxHeight: "20px", width: "auto", height: "auto" }}
                className="object-contain"
              />
            </div>
          ))}
        </div>

        <p className="text-white/60 text-[10px] md:text-xs" style={{ marginBottom: "12px" }}>{text.fastPayouts}</p>

        <Link href="/auth/register" className="btn-cta inline-flex text-xs md:text-sm">
          {lang === "de" ? content.cta : content.ctaEn}
        </Link>
      </div>

      {/* Decorative Element */}
      <div className="absolute -right-6 -bottom-6 w-24 h-24 md:w-48 md:h-48 opacity-20">
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <circle cx="50" cy="50" r="45" fill="none" stroke="white" strokeWidth="2"/>
          <circle cx="50" cy="50" r="30" fill="none" stroke="white" strokeWidth="2"/>
          <circle cx="50" cy="50" r="15" fill="white"/>
        </svg>
      </div>
    </>
  );

  return (
    <section className="py-3 md:py-6 px-3 md:px-0">
      {/* Mobile Layout: Vertical Stack */}
      <div className="flex flex-col gap-3 md:hidden">
        {/* Promo Card - Mobile */}
        <div
          className="promo-card promo-card-blue relative overflow-hidden"
          style={{ height: "200px", borderRadius: "12px" }}
        >
          <PromoCardContent />
        </div>

        {/* Mobile Slider - 1 image at a time */}
        <div
          style={{
            height: "180px",
            position: "relative",
            overflow: "hidden",
            borderRadius: "12px",
          }}
        >
          <div
            style={{
              display: "flex",
              width: `${slides.length * 100}%`,
              transform: `translateX(-${currentSlide * (100 / slides.length)}%)`,
              transition: "transform 0.4s ease",
              height: "100%",
            }}
          >
            {slides.map((slide, i) => (
              <div
                key={i}
                style={{
                  width: `${100 / slides.length}%`,
                  flexShrink: 0,
                  position: "relative",
                  height: "100%",
                }}
              >
                <Image
                  src={slide.src}
                  alt={lang === "de" ? slide.title : slide.titleEn}
                  fill
                  style={{ objectFit: "cover" }}
                />
                <div
                  style={{
                    position: "absolute",
                    bottom: 0,
                    left: 0,
                    right: 0,
                    padding: "12px",
                    background: "linear-gradient(transparent, rgba(0,0,0,0.8))",
                  }}
                >
                  <div style={{ color: "#fff", fontWeight: 700, fontSize: "14px" }}>
                    {lang === "de" ? slide.title : slide.titleEn}
                  </div>
                  <div style={{ color: "rgba(255,255,255,0.7)", fontSize: "12px" }}>
                    {lang === "de" ? slide.sub : slide.subEn}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Mobile Arrow Left */}
          <button
            onClick={goToPrevMobile}
            style={{
              position: "absolute",
              left: "8px",
              top: "50%",
              transform: "translateY(-50%)",
              background: "rgba(0,0,0,0.5)",
              border: "none",
              color: "#fff",
              width: "28px",
              height: "28px",
              borderRadius: "50%",
              cursor: "pointer",
              fontSize: "14px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 10,
            }}
          >
            ‹
          </button>

          {/* Mobile Arrow Right */}
          <button
            onClick={goToNextMobile}
            style={{
              position: "absolute",
              right: "8px",
              top: "50%",
              transform: "translateY(-50%)",
              background: "rgba(0,0,0,0.5)",
              border: "none",
              color: "#fff",
              width: "28px",
              height: "28px",
              borderRadius: "50%",
              cursor: "pointer",
              fontSize: "14px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 10,
            }}
          >
            ›
          </button>

          {/* Mobile Dots - 4 dots */}
          <div
            style={{
              position: "absolute",
              bottom: "8px",
              left: "50%",
              transform: "translateX(-50%)",
              display: "flex",
              gap: "5px",
              zIndex: 10,
            }}
          >
            {slides.map((_, i) => (
              <div
                key={i}
                onClick={() => setCurrentSlide(i)}
                style={{
                  width: "6px",
                  height: "6px",
                  borderRadius: "50%",
                  background: currentSlide === i ? "#00c8ff" : "#555",
                  cursor: "pointer",
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Desktop Layout: Side by Side */}
      <div
        className="hidden md:grid max-w-[1400px] mx-auto"
        style={{
          gridTemplateColumns: "1fr 1fr",
          gap: "16px",
          height: "260px",
        }}
      >
        {/* Left: Promo Card - Desktop */}
        <div
          className="promo-card promo-card-blue relative overflow-hidden"
          style={{ height: "260px", borderRadius: "12px" }}
        >
          <PromoCardContent />
        </div>

        {/* Right: Desktop Slider - 2 images at a time */}
        <div
          style={{
            height: "260px",
            position: "relative",
            overflow: "hidden",
            borderRadius: "12px",
          }}
        >
          <div
            style={{
              display: "flex",
              width: "200%",
              transform: `translateX(-${currentPair * 50}%)`,
              transition: "transform 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
              height: "100%",
            }}
          >
            {/* Pair 1: Slide 1 + Slide 2 */}
            <div style={{ width: "50%", display: "flex", gap: "8px", height: "100%" }}>
              <div style={{ width: "50%", height: "260px", position: "relative", borderRadius: "12px", overflow: "hidden" }}>
                <Image
                  src="/slider/slide1.png"
                  alt={lang === "de" ? slides[0].title : slides[0].titleEn}
                  fill
                  style={{ objectFit: "cover" }}
                />
                <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, background: "linear-gradient(transparent, rgba(0,0,0,0.8))", padding: "16px" }}>
                  <div style={{ fontSize: "14px", fontWeight: 700, color: "#fff" }}>{lang === "de" ? slides[0].title : slides[0].titleEn}</div>
                  <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.7)" }}>{lang === "de" ? slides[0].sub : slides[0].subEn}</div>
                </div>
              </div>
              <div style={{ width: "50%", height: "260px", position: "relative", borderRadius: "12px", overflow: "hidden" }}>
                <Image
                  src="/slider/slide2.png"
                  alt={lang === "de" ? slides[1].title : slides[1].titleEn}
                  fill
                  style={{ objectFit: "cover" }}
                />
                <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, background: "linear-gradient(transparent, rgba(0,0,0,0.8))", padding: "16px" }}>
                  <div style={{ fontSize: "14px", fontWeight: 700, color: "#fff" }}>{lang === "de" ? slides[1].title : slides[1].titleEn}</div>
                  <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.7)" }}>{lang === "de" ? slides[1].sub : slides[1].subEn}</div>
                </div>
              </div>
            </div>

            {/* Pair 2: Slide 3 + Slide 4 */}
            <div style={{ width: "50%", display: "flex", gap: "8px", height: "100%" }}>
              <div style={{ width: "50%", height: "260px", position: "relative", borderRadius: "12px", overflow: "hidden" }}>
                <Image
                  src="/slider/slide3.png"
                  alt={lang === "de" ? slides[2].title : slides[2].titleEn}
                  fill
                  style={{ objectFit: "cover" }}
                />
                <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, background: "linear-gradient(transparent, rgba(0,0,0,0.8))", padding: "16px" }}>
                  <div style={{ fontSize: "14px", fontWeight: 700, color: "#fff" }}>{lang === "de" ? slides[2].title : slides[2].titleEn}</div>
                  <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.7)" }}>{lang === "de" ? slides[2].sub : slides[2].subEn}</div>
                </div>
              </div>
              <div style={{ width: "50%", height: "260px", position: "relative", borderRadius: "12px", overflow: "hidden" }}>
                <Image
                  src="/slider/slide4.png"
                  alt={lang === "de" ? slides[3].title : slides[3].titleEn}
                  fill
                  style={{ objectFit: "cover" }}
                />
                <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, background: "linear-gradient(transparent, rgba(0,0,0,0.8))", padding: "16px" }}>
                  <div style={{ fontSize: "14px", fontWeight: 700, color: "#fff" }}>{lang === "de" ? slides[3].title : slides[3].titleEn}</div>
                  <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.7)" }}>{lang === "de" ? slides[3].sub : slides[3].subEn}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Desktop Arrow Left */}
          <button
            onClick={goToPrevDesktop}
            style={{
              position: "absolute",
              top: "50%",
              left: "8px",
              transform: "translateY(-50%)",
              width: "32px",
              height: "32px",
              borderRadius: "50%",
              background: "rgba(0,0,0,0.5)",
              border: "none",
              color: "#fff",
              fontSize: "18px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 10,
            }}
          >
            ‹
          </button>

          {/* Desktop Arrow Right */}
          <button
            onClick={goToNextDesktop}
            style={{
              position: "absolute",
              top: "50%",
              right: "8px",
              transform: "translateY(-50%)",
              width: "32px",
              height: "32px",
              borderRadius: "50%",
              background: "rgba(0,0,0,0.5)",
              border: "none",
              color: "#fff",
              fontSize: "18px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 10,
            }}
          >
            ›
          </button>

          {/* Desktop Dots - 2 dots */}
          <div
            style={{
              position: "absolute",
              bottom: "8px",
              left: "50%",
              transform: "translateX(-50%)",
              display: "flex",
              gap: "6px",
              zIndex: 10,
            }}
          >
            {[0, 1].map((index) => (
              <button
                key={index}
                onClick={() => setCurrentPair(index)}
                style={{
                  width: "8px",
                  height: "8px",
                  borderRadius: "50%",
                  background: currentPair === index ? "#00c8ff" : "#333",
                  border: "none",
                  cursor: "pointer",
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// Game Card Component
function GameCard({
  game,
  comingSoon = false,
  text,
  getBadgeLabel
}: {
  game: typeof GAMES[number];
  comingSoon?: boolean;
  text: (typeof t)[keyof typeof t];
  getBadgeLabel: (badge: string) => string;
}) {
  return (
    <Link
      href={comingSoon ? "#" : `/game/${game.id}`}
      className={`game-card block ${comingSoon ? "game-card-coming-soon" : ""}`}
    >
      <div
        className="w-full h-full relative overflow-hidden"
        style={{ background: game.gradient }}
      >
        {/* Illustration */}
        <div className="absolute inset-0 flex items-center justify-center p-4 overflow-hidden">
          <div className="w-3/4 h-3/4 opacity-90">
            <GameIllustration gameId={game.id} />
          </div>
        </div>

        {/* Coming Soon Badge */}
        {comingSoon && (
          <div className="absolute z-20 rounded text-[9px] font-bold uppercase text-white" style={{ top: "10px", left: "10px", padding: "3px 8px", background: "#666" }}>
            {text.comingSoon}
          </div>
        )}

        {/* Badge */}
        {game.badge && !comingSoon && (
          <div className={`absolute z-20 rounded text-[9px] font-bold uppercase text-white ${
            game.badge === "hot" ? "bg-[#ef4444]" :
            game.badge === "new" ? "bg-[#00c8ff]" :
            game.badge === "top" ? "bg-[#ffd700] text-black" :
            "bg-[#8b5cf6]"
          }`} style={{ top: "10px", left: "10px", padding: "3px 8px" }}>
            {getBadgeLabel(game.badge)}
          </div>
        )}

        {/* Online Players */}
        {game.onlinePlayers > 0 && !comingSoon && (
          <div className="absolute z-20 flex items-center gap-1 bg-black/50 backdrop-blur-sm rounded-full" style={{ top: "10px", right: "10px", padding: "3px 8px" }}>
            <span className="w-1.5 h-1.5 bg-[#22c55e] rounded-full animate-pulse" />
            <span className="text-[9px] font-semibold text-white">{game.onlinePlayers}</span>
          </div>
        )}

        {/* Gradient Overlay */}
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/90 via-black/50 to-transparent z-[5]" />

        {/* Game Name */}
        <div className="absolute bottom-0 left-0 right-0 z-10" style={{ padding: "10px 12px" }}>
          <h3 className="text-xs font-bold text-white truncate" style={{ lineHeight: "1.3", marginBottom: "2px" }}>
            {game.name}
          </h3>
          <div className="text-[10px] text-[#00c8ff] font-semibold" style={{ lineHeight: "1.3" }}>
            {text.from} {game.minBet}€
          </div>
        </div>
      </div>
    </Link>
  );
}
