"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { GAMES, GameCategory } from "@/lib/games";
import { GameIllustration } from "@/components/games/game-illustrations";
import { useLang } from "@/context/language-context";
import { t } from "@/lib/translations";

// Slider data
const slides = [
  {
    src: "/slider/slide1.png",
    title: "1v1 Duelle",
    titleEn: "1v1 Duels",
    sub: "Spiel gegen echte Gegner",
    subEn: "Play against real opponents",
  },
  {
    src: "/slider/slide2.png",
    title: "Kein Glücksspiel",
    titleEn: "No Gambling",
    sub: "100% Skill entscheidet",
    subEn: "100% Skill decides",
  },
  {
    src: "/slider/slide3.png",
    title: "Echtes Geld gewinnen",
    titleEn: "Win Real Money",
    sub: "Dein Skill, dein Gewinn",
    subEn: "Your skill, your win",
  },
  {
    src: "/slider/slide4.png",
    title: "100% Legal & Fair",
    titleEn: "100% Legal & Fair",
    sub: "Geprüft und sicher",
    subEn: "Verified and secure",
  },
];

type TabId = "alle" | "hot" | "neu" | "beliebt" | "schnell" | "aim" | "puzzle" | "speed" | "top" | "turniere";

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

// Mock tournament data
const tournaments = [
  { id: 1, name: "Snake Championship", game: "snake-pro", prizePool: 500, participants: 32, startsIn: "2h 30m" },
  { id: 2, name: "Aim Masters Cup", game: "aim-arena", prizePool: 250, participants: 16, startsIn: "45m" },
  { id: 3, name: "Speed Typing League", game: "type-duel", prizePool: 150, participants: 64, startsIn: "1h 15m" },
  { id: 4, name: "Puzzle Pro Series", game: "puzzle-clash", prizePool: 300, participants: 24, startsIn: "3h" },
];

interface LobbyPageProps {
  defaultCategory?: GameCategory | "top" | "turniere";
}

export function LobbyPage({ defaultCategory }: LobbyPageProps) {
  const { lang } = useLang();
  const text = t[lang];

  // Map defaultCategory to TabId
  const getInitialTab = (): TabId => {
    if (!defaultCategory) return "alle";
    if (defaultCategory === "aim") return "aim";
    if (defaultCategory === "puzzle") return "puzzle";
    if (defaultCategory === "speed") return "speed";
    if (defaultCategory === "top") return "top";
    if (defaultCategory === "turniere") return "turniere";
    return "alle";
  };

  const [activeTab, setActiveTab] = useState<TabId>(getInitialTab());
  const [searchQuery, setSearchQuery] = useState("");

  // Tabs with translated labels
  const tabs: { id: TabId; label: string }[] = [
    { id: "alle", label: text.all },
    { id: "hot", label: text.hot },
    { id: "neu", label: text.new },
    { id: "beliebt", label: text.popular },
    { id: "schnell", label: text.fast },
    { id: "turniere", label: text.tournaments },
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
      case "turniere":
        return []; // Turniere shows tournament cards, not games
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
      case "turniere": return text.activeTournaments;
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

  return (
    <div className="min-h-screen pb-8">
      {/* Hero Banner - Promo Card + Image Slider */}
      <HeroSection lang={lang} text={text} />

      {/* Tab Bar with Search */}
      <section className="border-b border-[#1a2f4a]" style={{ marginTop: "8px" }}>
        <div className="max-w-[1400px] mx-auto flex items-center justify-between gap-4">
          {/* Tabs */}
          <div className="flex overflow-x-auto scroll-x">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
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
        <div className="max-w-[1400px] mx-auto flex items-center gap-3" style={{ marginBottom: "16px" }}>
          <span className="w-2 h-2 bg-[#22c55e] rounded-full animate-pulse" />
          <span className="text-sm font-semibold text-[#888]">{text.recentWinners}</span>
        </div>

        <div className="relative">
          <div className="flex gap-3 animate-scroll-left">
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
            {activeTab !== "turniere" && (
              <span className="text-[#888] font-normal text-sm ml-2">
                ({searchFilteredGames.length} {text.gamesCount})
              </span>
            )}
          </h2>
        </div>

        {/* Turniere Content */}
        {activeTab === "turniere" ? (
          <div className="grid md:grid-cols-2 gap-4">
            {tournaments.map((tournament) => (
              <div
                key={tournament.id}
                className="bg-[#0b1828] border border-[#1a2f4a] rounded-xl p-4 hover:border-[#00c8ff]/30 transition-colors"
              >
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-lg overflow-hidden bg-[#1a2f4a] flex items-center justify-center flex-shrink-0">
                    <div className="w-12 h-12">
                      <GameIllustration gameId={tournament.game} />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-white truncate">{tournament.name}</h3>
                    <div className="flex items-center gap-4 mt-2 text-sm">
                      <div className="flex items-center gap-1">
                        <svg className="w-4 h-4 text-[#ffd700]" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                        </svg>
                        <span className="text-[#ffd700] font-bold">{tournament.prizePool}€</span>
                      </div>
                      <div className="flex items-center gap-1 text-[#888]">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                          <circle cx="9" cy="7" r="4"/>
                          <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                          <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                        </svg>
                        <span>{tournament.participants}</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-xs text-[#888]">{text.startsIn}</div>
                    <div className="text-[#00c8ff] font-bold">{tournament.startsIn}</div>
                  </div>
                </div>
                <div className="mt-4 flex gap-2">
                  <button className="btn btn-primary flex-1 text-sm py-2">
                    {text.join}
                  </button>
                  <button className="btn btn-secondary flex-1 text-sm py-2">
                    {text.details}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* Games Grid */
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
        )}
        </div>
      </div>
    </div>
  );
}

// Hero Section Component with Slider
function HeroSection({ lang, text }: { lang: "de" | "en"; text: (typeof t)[keyof typeof t] }) {
  const [currentPair, setCurrentPair] = useState(0);

  // Auto-play
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentPair((p) => (p + 1) % 2);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const goToPrev = () => setCurrentPair((p) => (p - 1 + 2) % 2);
  const goToNext = () => setCurrentPair((p) => (p + 1) % 2);

  return (
    <section className="py-3 md:py-6">
      <div
        className="max-w-[1400px] mx-auto"
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "16px",
          height: "260px",
        }}
      >
        {/* Left: Skillomat Duelle Promo Card */}
        <div
          className="promo-card promo-card-blue relative overflow-hidden"
          style={{ height: "260px", borderRadius: "12px" }}
        >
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
            <h2 className="text-2xl md:text-3xl font-barlow-condensed font-black text-white" style={{ marginBottom: "8px" }}>
              {text.heroTitle}
            </h2>
            <p className="text-white/80 text-sm" style={{ marginBottom: "16px" }}>
              {text.heroSub}
            </p>

            {/* Payment Methods */}
            <div className="flex items-center gap-2 mb-5">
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
                  style={{ width: "52px", height: "32px", padding: "4px" }}
                >
                  <Image
                    src={method.src}
                    alt={method.alt}
                    width={44}
                    height={24}
                    style={{ maxWidth: "44px", maxHeight: "24px", width: "auto", height: "auto" }}
                    className="object-contain"
                  />
                </div>
              ))}
            </div>

            <p className="text-white/60 text-xs" style={{ marginBottom: "16px" }}>{text.fastPayouts}</p>

            <Link href="/auth/register" className="btn-cta inline-flex">
              {text.startPlaying}
            </Link>
          </div>

          {/* Decorative Element */}
          <div className="absolute -right-8 -bottom-8 w-32 h-32 md:w-48 md:h-48 opacity-20">
            <svg viewBox="0 0 100 100" className="w-full h-full">
              <circle cx="50" cy="50" r="45" fill="none" stroke="white" strokeWidth="2"/>
              <circle cx="50" cy="50" r="30" fill="none" stroke="white" strokeWidth="2"/>
              <circle cx="50" cy="50" r="15" fill="white"/>
            </svg>
          </div>
        </div>

        {/* Right: Image Slider */}
        <div
          style={{
            height: "260px",
            position: "relative",
            overflow: "hidden",
            borderRadius: "12px",
          }}
        >
          {/* Slides Track */}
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

          {/* Left Arrow Button */}
          <button
            onClick={goToPrev}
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

          {/* Right Arrow Button */}
          <button
            onClick={goToNext}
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

          {/* Dot Indicators */}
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
