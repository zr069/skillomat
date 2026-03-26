"use client";

import { useState } from "react";
import Link from "next/link";
import { useLang } from "@/context/language-context";
import { useAuth } from "@/context/auth-context";
import { useAuthModal } from "@/context/auth-modal-context";
import { t } from "@/lib/translations";
import { GAMES, ALL_GAMES_LIST } from "@/lib/games";
import { GameIllustration } from "@/components/games/game-illustrations";

interface GameLayoutProps {
  gameId: string;
  gameName: string;
  betOptions?: number[];
  defaultBet?: number;
  children: (props: { mode: "demo" | "real"; selectedBet: number; onGameEnd: (won: boolean) => void }) => React.ReactNode;
}

export function GameLayout({
  gameId,
  gameName,
  betOptions = [1, 2, 5, 10, 25],
  defaultBet = 5,
  children,
}: GameLayoutProps) {
  const [mode, setMode] = useState<"demo" | "real">("demo");
  const [selectedBet, setSelectedBet] = useState(defaultBet);
  const { lang } = useLang();
  const { user } = useAuth();
  const { openModal } = useAuthModal();

  const l = (de: string, en: string) => lang === "de" ? de : en;

  const game = ALL_GAMES_LIST.find((g) => g.id === gameId);
  const suggestions = GAMES.filter((g) => g.id !== gameId).slice(0, 8);

  const handleModeSwitch = (newMode: "demo" | "real") => {
    if (newMode === "real" && !user) {
      openModal("login");
      return;
    }
    setMode(newMode);
  };

  const handleGameEnd = (won: boolean) => {
    // TODO: integrate with wallet API for real mode
    void won;
  };

  return (
    <div style={{ maxWidth: "1400px", margin: "0 auto", paddingBottom: "48px" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "20px" }}>
        <Link
          href="/"
          style={{
            color: "#6b8aaa",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "36px",
            height: "36px",
            borderRadius: "10px",
            background: "rgba(255,255,255,0.04)",
            border: "1px solid #1e3a5f",
            textDecoration: "none",
            transition: "all 0.15s",
            flexShrink: 0,
          }}
        >
          <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
            <path d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <h1 style={{ fontSize: "22px", fontWeight: 800, color: "#fff", fontFamily: "var(--font-barlow-condensed)", letterSpacing: "0.5px" }}>
          {gameName}
        </h1>
        {game?.badge && (
          <span style={{
            fontSize: "10px",
            fontWeight: 700,
            padding: "3px 10px",
            borderRadius: "6px",
            textTransform: "uppercase",
            background: game.badge === "hot" ? "#ef4444" : game.badge === "new" ? "#00c8ff" : game.badge === "top" ? "#ffd700" : "#8b5cf6",
            color: game.badge === "top" ? "#000" : "#fff",
          }}>
            {game.badge}
          </span>
        )}
      </div>

      {/* Main Content: Game + Controls */}
      <div style={{ display: "flex", gap: "20px", flexDirection: "row", flexWrap: "wrap" }}>
        {/* Game Window */}
        <div style={{ flex: "1 1 0", minWidth: "0" }}>
          <div
            style={{
              background: "#0a1628",
              border: "1px solid #1e3a5f",
              borderRadius: "16px",
              overflow: "hidden",
              position: "relative",
              minHeight: "400px",
            }}
          >
            {/* Mode badge - removed, shown in sidebar only */}
            <div style={{ display: "none" }}>
              {mode}
            </div>

            {/* Game Content */}
            <div style={{ width: "100%", display: "flex", justifyContent: "center", alignItems: "center" }}>
              {children({ mode, selectedBet, onGameEnd: handleGameEnd })}
            </div>
          </div>
        </div>

        {/* Controls Sidebar */}
        <div style={{ width: "320px", flexShrink: 0 }} className="game-controls-sidebar">
          {/* Mode Switcher */}
          <div style={{
            background: "#0a1628",
            border: "1px solid #1e3a5f",
            borderRadius: "16px",
            padding: "24px",
            marginBottom: "16px",
          }}>
            <div style={{ display: "flex", gap: "4px", background: "#111827", borderRadius: "12px", padding: "4px", marginBottom: "20px" }}>
              <button
                onClick={() => handleModeSwitch("demo")}
                style={{
                  flex: 1,
                  padding: "10px",
                  borderRadius: "10px",
                  fontSize: "13px",
                  fontWeight: 700,
                  border: "none",
                  cursor: "pointer",
                  background: mode === "demo" ? "#1e3a5f" : "transparent",
                  color: mode === "demo" ? "#fff" : "#6b8aaa",
                  transition: "all 0.15s",
                }}
              >
                Demo
              </button>
              <button
                onClick={() => handleModeSwitch("real")}
                style={{
                  flex: 1,
                  padding: "10px",
                  borderRadius: "10px",
                  fontSize: "13px",
                  fontWeight: 700,
                  border: "none",
                  cursor: "pointer",
                  background: mode === "real" ? "rgba(0,200,255,0.15)" : "transparent",
                  color: mode === "real" ? "#00c8ff" : "#6b8aaa",
                  transition: "all 0.15s",
                }}
              >
                {l("Echtgeld", "Real Money")}
              </button>
            </div>

            {/* Wager Controls - only in real mode */}
            {mode === "real" ? (
              <>
                <p style={{ fontSize: "12px", color: "#6b8aaa", textTransform: "uppercase", letterSpacing: "1px", fontWeight: 600, marginBottom: "12px" }}>
                  {l("Einsatz", "Wager")}
                </p>

                {/* Custom amount input */}
                <div style={{ position: "relative", marginBottom: "12px" }}>
                  <input
                    type="number"
                    value={selectedBet}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      if (!isNaN(val) && val >= 0) setSelectedBet(val);
                    }}
                    min={game?.minBet || 1}
                    max={game?.maxBet || 100}
                    step="0.50"
                    style={{
                      width: "100%",
                      background: "#111827",
                      border: "1px solid #1e3a5f",
                      borderRadius: "10px",
                      padding: "12px 40px 12px 16px",
                      fontSize: "16px",
                      fontWeight: 700,
                      color: "#fff",
                      outline: "none",
                      boxSizing: "border-box",
                    }}
                  />
                  <span style={{ position: "absolute", right: "16px", top: "50%", transform: "translateY(-50%)", fontSize: "16px", color: "#6b8aaa", fontWeight: 700 }}>€</span>
                </div>

                {/* Quick bet buttons */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: "6px", marginBottom: "20px" }}>
                  {betOptions.map((bet) => (
                    <button
                      key={bet}
                      onClick={() => setSelectedBet(bet)}
                      style={{
                        padding: "8px 0",
                        borderRadius: "8px",
                        fontSize: "12px",
                        fontWeight: 700,
                        border: selectedBet === bet ? "1px solid #00c8ff" : "1px solid #1e3a5f",
                        background: selectedBet === bet ? "rgba(0,200,255,0.12)" : "transparent",
                        color: selectedBet === bet ? "#00c8ff" : "#6b8aaa",
                        cursor: "pointer",
                        transition: "all 0.15s",
                      }}
                    >
                      {bet}€
                    </button>
                  ))}
                </div>

                {/* Divider */}
                <div style={{ height: "1px", background: "#1e3a5f", marginBottom: "16px" }} />

                {/* Potential Win */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                  <span style={{ fontSize: "13px", color: "#6b8aaa" }}>{l("Einsatz", "Bet")}</span>
                  <span style={{ fontSize: "15px", fontWeight: 700, color: "#fff" }}>{selectedBet.toFixed(2)}€</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                  <span style={{ fontSize: "13px", color: "#6b8aaa" }}>{l("Gebühr (5%)", "Fee (5%)")}</span>
                  <span style={{ fontSize: "13px", color: "#ef4444" }}>-{(selectedBet * 0.05).toFixed(2)}€</span>
                </div>
                <div style={{ height: "1px", background: "#1e3a5f", marginBottom: "12px" }} />
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
                  <span style={{ fontSize: "13px", color: "#6b8aaa", fontWeight: 600 }}>{l("Möglicher Gewinn", "Potential Win")}</span>
                  <span style={{ fontSize: "20px", fontWeight: 900, color: "#22c55e", fontFamily: "var(--font-barlow-condensed)" }}>{(selectedBet * 1.9).toFixed(2)}€</span>
                </div>

                {/* Balance */}
                {user && (
                  <div style={{
                    background: "rgba(0,200,255,0.06)",
                    border: "1px solid rgba(0,200,255,0.12)",
                    borderRadius: "10px",
                    padding: "12px 16px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}>
                    <span style={{ fontSize: "12px", color: "#6b8aaa" }}>{l("Guthaben", "Balance")}</span>
                    <span style={{ fontSize: "15px", fontWeight: 700, color: "#00c8ff" }}>{user.balance.toFixed(2)}€</span>
                  </div>
                )}
              </>
            ) : (
              <div style={{ textAlign: "center" }}>
                <div style={{ width: "48px", height: "48px", borderRadius: "14px", background: "rgba(0,200,255,0.08)", border: "1px solid rgba(0,200,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 12px" }}>
                  <svg width="22" height="22" fill="none" stroke="#00c8ff" viewBox="0 0 24 24" strokeWidth="1.5">
                    <path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    <path d="M15.91 11.672a.375.375 0 010 .656l-5.603 3.113a.375.375 0 01-.557-.328V8.887c0-.286.307-.466.557-.327l5.603 3.112z" />
                  </svg>
                </div>
                <p style={{ fontSize: "14px", color: "#fff", marginBottom: "8px", fontWeight: 600 }}>
                  {l("Übungsmodus", "Practice Mode")}
                </p>
                <p style={{ fontSize: "12px", color: "#6b8aaa", lineHeight: 1.6 }}>
                  {l("Spiele kostenlos ohne Risiko. Wechsle zu Echtgeld, um echte Gewinne zu erzielen.", "Play for free without risk. Switch to real money to earn real winnings.")}
                </p>
              </div>
            )}
          </div>

          {/* Game Info */}
          {game && (
            <div style={{
              background: "#0a1628",
              border: "1px solid #1e3a5f",
              borderRadius: "16px",
              padding: "20px 24px",
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px" }}>
                <span style={{ fontSize: "12px", color: "#4a5a6a", textTransform: "uppercase" }}>{l("Online", "Online")}</span>
                <span style={{ fontSize: "14px", fontWeight: 700, color: "#22c55e" }}>
                  <span style={{ display: "inline-block", width: "6px", height: "6px", borderRadius: "50%", background: "#22c55e", marginRight: "6px", verticalAlign: "middle" }} />
                  {game.onlinePlayers}
                </span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px" }}>
                <span style={{ fontSize: "12px", color: "#4a5a6a", textTransform: "uppercase" }}>{l("Min. Einsatz", "Min. Bet")}</span>
                <span style={{ fontSize: "14px", fontWeight: 700, color: "#fff" }}>{game.minBet}€</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontSize: "12px", color: "#4a5a6a", textTransform: "uppercase" }}>{l("Kategorie", "Category")}</span>
                <span style={{ fontSize: "14px", fontWeight: 600, color: "#8aa4c0", textTransform: "capitalize" }}>{game.category}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Game Suggestions */}
      <div style={{ marginTop: "40px" }}>
        <h2 style={{ fontSize: "18px", fontWeight: 800, color: "#fff", marginBottom: "16px", fontFamily: "var(--font-barlow-condensed)" }}>
          {l("Weitere Spiele", "More Games")}
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: "12px" }}>
          {suggestions.map((g) => (
            <Link
              key={g.id}
              href={`/game/${g.id}`}
              style={{
                display: "block",
                background: g.gradient,
                borderRadius: "12px",
                overflow: "hidden",
                aspectRatio: "1",
                position: "relative",
                textDecoration: "none",
                transition: "transform 0.2s",
              }}
            >
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", padding: "20%" }}>
                <GameIllustration gameId={g.id} />
              </div>
              <div style={{
                position: "absolute",
                bottom: 0,
                left: 0,
                right: 0,
                padding: "8px 10px",
                background: "linear-gradient(transparent, rgba(0,0,0,0.85))",
                zIndex: 5,
              }}>
                <p style={{ fontSize: "11px", fontWeight: 700, color: "#fff" }}>{g.name}</p>
                <p style={{ fontSize: "10px", color: "#00c8ff" }}>{l("Ab", "From")} {g.minBet}€</p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Responsive styles */}
      <style>{`
        @media (max-width: 768px) {
          .game-controls-sidebar {
            width: 100% !important;
          }
        }
      `}</style>
    </div>
  );
}
