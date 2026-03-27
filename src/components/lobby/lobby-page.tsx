"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { GAMES, GameCategory } from "@/lib/games";
import { GameIllustration } from "@/components/games/game-illustrations";
import { useLang } from "@/context/language-context";
import { t } from "@/lib/translations";
import { useAuth } from "@/context/auth-context";
import { useAuthModal } from "@/context/auth-modal-context";

// Hero content for different modes - uses translation keys
function getHeroContent(text: (typeof t)[keyof typeof t]) {
  return {
    "1vs1": {
      title: text.heroTitle,
      sub: text.heroSub,
      cta: text.startPlaying,
      slides: [
        { title: text.slide1vs1Title1, sub: text.slide1vs1Sub1 },
        { title: text.slide1vs1Title2, sub: text.slide1vs1Sub2 },
        { title: text.slide1vs1Title3, sub: text.slide1vs1Sub3 },
        { title: text.slide1vs1Title4, sub: text.slide1vs1Sub4 },
      ]
    },
    "turnier": {
      title: text.turnierHeroTitle,
      sub: text.turnierHeroSub,
      cta: text.turnierHeroCta,
      slides: [
        { title: text.slideTurnierTitle1, sub: text.slideTurnierSub1 },
        { title: text.slideTurnierTitle2, sub: text.slideTurnierSub2 },
        { title: text.slideTurnierTitle3, sub: text.slideTurnierSub3 },
        { title: text.slideTurnierTitle4, sub: text.slideTurnierSub4 },
      ]
    }
  };
}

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


interface LobbyPageProps {
  defaultCategory?: GameCategory | "top";
}

// Wrapper component to handle Suspense for useSearchParams
function LobbyPageContent({ defaultCategory }: LobbyPageProps) {
  const { lang } = useLang();
  const text = t[lang];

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

  // Sync tab and scroll when defaultCategory changes (e.g. navigating /aim -> /puzzle)
  const prevCategoryRef = useRef(defaultCategory);
  useEffect(() => {
    if (defaultCategory !== prevCategoryRef.current) {
      prevCategoryRef.current = defaultCategory;
      if (defaultCategory) {
        const newTab = (() => {
          if (defaultCategory === "aim") return "aim" as TabId;
          if (defaultCategory === "puzzle") return "puzzle" as TabId;
          if (defaultCategory === "speed") return "speed" as TabId;
          if (defaultCategory === "top") return "top" as TabId;
          return "alle" as TabId;
        })();
        setActiveTab(newTab);
      }
    }
    if (defaultCategory && window.innerWidth < 768) {
      const timer = setTimeout(() => {
        const el = document.getElementById("games-section");
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [defaultCategory]);

  // Handle tab click with scroll on mobile
  const handleTabClick = (tabId: TabId) => {
    setActiveTab(tabId);
    // Only scroll on mobile
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      setTimeout(() => {
        const tabBar = document.getElementById("games-section");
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

  // Main content - Hero + 1vs1 content
  return (
    <div className="min-h-screen pb-8">
      {/* Hero Banner - Promo Card + Image Slider */}
      <HeroSection text={text} mode="1vs1" />

      {/* Tab Bar with Search */}
      <section id="games-section" className="border-b border-[#1a2f4a]" style={{ marginTop: "8px", scrollMarginTop: "80px" }}>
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
          <div className="hidden md:block relative" style={{ marginBottom: "8px", marginTop: "8px" }}>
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
      <div className="pt-4 pb-4 md:pt-8 md:pb-8" style={{ marginTop: "16px" }}>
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

function StartPlayingButton({ label }: { label: string }) {
  const { user } = useAuth();
  const { openModal } = useAuthModal();
  const scrollToGames = () => {
    const el = document.getElementById("games-section");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  if (user) {
    return <button onClick={scrollToGames} className="btn-cta inline-flex text-xs md:text-sm">{label}</button>;
  }
  return (
    <button onClick={() => openModal("register")} className="btn-cta inline-flex text-xs md:text-sm">
      {label}
    </button>
  );
}

// Hero Section Component with Slider
function HeroSection({ text, mode }: { text: (typeof t)[keyof typeof t]; mode: string }) {
  // Get content based on mode
  const heroContent = getHeroContent(text);
  const content = heroContent[mode as keyof typeof heroContent] || heroContent["1vs1"];

  // Build slides with images
  const slides = content.slides.map((slide: { title: string; sub: string }, i: number) => ({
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
          {content.title}
        </h2>
        <p className="text-white/80 text-xs md:text-sm" style={{ marginBottom: "12px" }}>
          {content.sub}
        </p>

        {/* Payment Methods */}
        <div className="flex items-center gap-1.5 md:gap-2 mb-3 md:mb-5">
          {[
            { src: "/payment/paypal.png", alt: "PayPal" },
            { src: "/payment/klarna.png", alt: "Klarna" },
            { src: "/payment/visa.png", alt: "Visa" },
            { src: "/payment/google-pay.png", alt: "Google Pay" },
            { src: "/payment/apple-pay.png", alt: "Apple Pay" },
          ].map((method) => (
            <div
              key={method.alt}
              className="bg-white/20 rounded-md flex items-center justify-center"
              style={{ width: "40px", height: "26px", padding: "3px" }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={method.src}
                alt={method.alt}
                loading="eager"
                style={{ maxWidth: "34px", maxHeight: "20px", width: "auto", height: "auto", objectFit: "contain" }}
              />
            </div>
          ))}
        </div>

        <p className="text-white/60 text-[10px] md:text-xs" style={{ marginBottom: "12px" }}>{text.fastPayouts}</p>

        <StartPlayingButton label={content.cta} />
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
                  alt={slide.title}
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
                    {slide.title}
                  </div>
                  <div style={{ color: "rgba(255,255,255,0.7)", fontSize: "12px" }}>
                    {slide.sub}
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
              background: "rgba(0,0,0,0.6)",
              backdropFilter: "blur(4px)",
              border: "1px solid rgba(255,255,255,0.1)",
              color: "#fff",
              width: "36px",
              height: "36px",
              borderRadius: "50%",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 10,
            }}
          >
            <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="3"><path d="M15 19l-7-7 7-7"/></svg>
          </button>

          {/* Mobile Arrow Right */}
          <button
            onClick={goToNextMobile}
            style={{
              position: "absolute",
              right: "8px",
              top: "50%",
              transform: "translateY(-50%)",
              background: "rgba(0,0,0,0.6)",
              backdropFilter: "blur(4px)",
              border: "1px solid rgba(255,255,255,0.1)",
              color: "#fff",
              width: "36px",
              height: "36px",
              borderRadius: "50%",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 10,
            }}
          >
            <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="3"><path d="M9 5l7 7-7 7"/></svg>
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
                  alt={slides[0].title}
                  fill
                  style={{ objectFit: "cover" }}
                />
                <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, background: "linear-gradient(transparent, rgba(0,0,0,0.8))", padding: "16px" }}>
                  <div style={{ fontSize: "14px", fontWeight: 700, color: "#fff" }}>{slides[0].title}</div>
                  <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.7)" }}>{slides[0].sub}</div>
                </div>
              </div>
              <div style={{ width: "50%", height: "260px", position: "relative", borderRadius: "12px", overflow: "hidden" }}>
                <Image
                  src="/slider/slide2.png"
                  alt={slides[1].title}
                  fill
                  style={{ objectFit: "cover" }}
                />
                <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, background: "linear-gradient(transparent, rgba(0,0,0,0.8))", padding: "16px" }}>
                  <div style={{ fontSize: "14px", fontWeight: 700, color: "#fff" }}>{slides[1].title}</div>
                  <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.7)" }}>{slides[1].sub}</div>
                </div>
              </div>
            </div>

            {/* Pair 2: Slide 3 + Slide 4 */}
            <div style={{ width: "50%", display: "flex", gap: "8px", height: "100%" }}>
              <div style={{ width: "50%", height: "260px", position: "relative", borderRadius: "12px", overflow: "hidden" }}>
                <Image
                  src="/slider/slide3.png"
                  alt={slides[2].title}
                  fill
                  style={{ objectFit: "cover" }}
                />
                <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, background: "linear-gradient(transparent, rgba(0,0,0,0.8))", padding: "16px" }}>
                  <div style={{ fontSize: "14px", fontWeight: 700, color: "#fff" }}>{slides[2].title}</div>
                  <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.7)" }}>{slides[2].sub}</div>
                </div>
              </div>
              <div style={{ width: "50%", height: "260px", position: "relative", borderRadius: "12px", overflow: "hidden" }}>
                <Image
                  src="/slider/slide4.png"
                  alt={slides[3].title}
                  fill
                  style={{ objectFit: "cover" }}
                />
                <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, background: "linear-gradient(transparent, rgba(0,0,0,0.8))", padding: "16px" }}>
                  <div style={{ fontSize: "14px", fontWeight: 700, color: "#fff" }}>{slides[3].title}</div>
                  <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.7)" }}>{slides[3].sub}</div>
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
              width: "40px",
              height: "40px",
              borderRadius: "50%",
              background: "rgba(0,0,0,0.6)",
              backdropFilter: "blur(4px)",
              border: "1px solid rgba(255,255,255,0.1)",
              color: "#fff",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 10,
            }}
          >
            <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="3"><path d="M15 19l-7-7 7-7"/></svg>
          </button>

          {/* Desktop Arrow Right */}
          <button
            onClick={goToNextDesktop}
            style={{
              position: "absolute",
              top: "50%",
              right: "8px",
              transform: "translateY(-50%)",
              width: "40px",
              height: "40px",
              borderRadius: "50%",
              background: "rgba(0,0,0,0.6)",
              backdropFilter: "blur(4px)",
              border: "1px solid rgba(255,255,255,0.1)",
              color: "#fff",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 10,
            }}
          >
            <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="3"><path d="M9 5l7 7-7 7"/></svg>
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
