"use client";

import { useState, useRef, useCallback } from "react";
import Link from "next/link";
import { useLang } from "@/context/language-context";
import { useAuth } from "@/context/auth-context";
import { useAuthModal } from "@/context/auth-modal-context";
import { t } from "@/lib/translations";
import { GAMES, ALL_GAMES_LIST } from "@/lib/games";
import { GameIllustration } from "@/components/games/game-illustrations";
import { MatchmakingSidebar } from "./matchmaking-sidebar";

interface GameLayoutProps {
  gameId: string;
  gameName: string;
  betOptions?: number[];
  defaultBet?: number;
  children: (props: {
    mode: "demo" | "real";
    selectedBet: number;
    setSelectedBet: (bet: number) => void;
    matchState: string;
    matchWords: string[] | null;
    sendWordCompleted: (word: string, index: number) => void;
    sendMessage: (msg: Record<string, unknown>) => void;
    startSearch: (wager: number) => void;
    cancelSearch: () => void;
    onGameEnd: (won: boolean) => void;
    lang: string;
    user: { username: string; balance: number } | null;
    opponentName: string;
    opponentProgress: { wordsCompleted: number; wpm: number };
    gameEndData: { winner: string; your_score: number; opponent_score: number; your_wpm: number; opponent_wpm: number; winnings: string } | null;
    matchError: string;
    onGameMessage: (handler: (msg: Record<string, unknown>) => void) => void;
  }) => React.ReactNode;
}

export function GameLayout({
  gameId,
  gameName,
  betOptions = [1, 2, 5, 10, 25, 50],
  defaultBet = 5,
  children,
}: GameLayoutProps) {
  const [mode, setMode] = useState<"demo" | "real">("demo");
  const [selectedBet, setSelectedBet] = useState(defaultBet);
  const { lang } = useLang();
  const { user } = useAuth();
  const { openModal } = useAuthModal();

  // Matchmaking state
  const [matchState, setMatchState] = useState("idle");
  const [matchWords, setMatchWords] = useState<string[] | null>(null);
  const [opponentName, setOpponentName] = useState("");
  const [countdownSeconds, setCountdownSeconds] = useState(0);
  const [gameEndData, setGameEndData] = useState<{ winner: string; your_score: number; opponent_score: number; your_wpm: number; opponent_wpm: number; winnings: string } | null>(null);
  const [opponentProgress, setOpponentProgress] = useState({ wordsCompleted: 0, wpm: 0 });
  const [matchError, setMatchError] = useState("");
  const matchmakingRef = useRef<{ sendWordCompleted: (w: string, i: number) => void; sendMessage: (msg: Record<string, unknown>) => void; startSearch: (wagerCents: number) => void; cancelSearch: () => void } | null>(null);
  const gameMessageHandlerRef = useRef<((msg: Record<string, unknown>) => void) | null>(null);

  const l = (de: string, en: string) => lang === "de" ? de : en;
  const game = ALL_GAMES_LIST.find((g) => g.id === gameId);
  const suggestions = GAMES.filter((g) => g.id !== gameId).slice(0, 8);

  const handleModeSwitch = (newMode: "demo" | "real") => {
    if (newMode === "real" && !user) {
      openModal("login");
      return;
    }
    if (matchState !== "idle" && matchState !== "ended") return;
    setMode(newMode);
    setMatchState("idle");
    setMatchWords(null);
  };

  const handleGameEnd = () => {
    window.dispatchEvent(new Event("wallet-updated"));
  };

  const handleMatchStateChange = useCallback((state: string) => {
    setMatchState(state);
    // Parse countdown from state if needed
    if (state === "countdown") {
      setCountdownSeconds(5);
    }
  }, []);

  const handleMatchStart = useCallback((words: string[], _matchId: string, opponent: string) => {
    setMatchWords(words);
    setOpponentName(opponent);
    setGameEndData(null);
  }, []);

  const sendWordCompleted = useCallback((word: string, index: number) => {
    matchmakingRef.current?.sendWordCompleted(word, index);
  }, []);

  const sendMessage = useCallback((msg: Record<string, unknown>) => {
    matchmakingRef.current?.sendMessage(msg);
  }, []);

  const registerGameMessageHandler = useCallback((handler: (msg: Record<string, unknown>) => void) => {
    gameMessageHandlerRef.current = handler;
  }, []);

  const handleGameMessage = useCallback((msg: Record<string, unknown>) => {
    gameMessageHandlerRef.current?.(msg);
  }, []);

  const isMatchActive = matchState !== "idle" && matchState !== "ended";

  return (
    <div style={{ maxWidth: "1400px", margin: "0 auto", paddingBottom: "48px" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "20px" }}>
        <Link href="/" style={{ color: "#6b8aaa", display: "flex", alignItems: "center", justifyContent: "center", width: "36px", height: "36px", borderRadius: "10px", background: "rgba(255,255,255,0.04)", border: "1px solid #1e3a5f", textDecoration: "none", flexShrink: 0 }}>
          <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2"><path d="M15 19l-7-7 7-7" /></svg>
        </Link>
        <h1 style={{ fontSize: "22px", fontWeight: 800, color: "#fff", fontFamily: "var(--font-barlow-condensed)", letterSpacing: "0.5px" }}>{gameName}</h1>
        {game?.badge && (
          <span style={{ fontSize: "10px", fontWeight: 700, padding: "3px 10px", borderRadius: "6px", textTransform: "uppercase", background: game.badge === "hot" ? "#ef4444" : game.badge === "new" ? "#00c8ff" : game.badge === "top" ? "#ffd700" : "#8b5cf6", color: game.badge === "top" ? "#000" : "#fff" }}>{game.badge}</span>
        )}
      </div>

      {/* Main Content */}
      <div style={{ display: "flex", gap: "20px", flexDirection: "row", flexWrap: "wrap" }}>
        {/* Game Window */}
        <div style={{ flex: "1 1 0", minWidth: "0" }}>
          <div style={{ background: "#0a1628", border: "1px solid #1e3a5f", borderRadius: "16px", overflow: "hidden", position: "relative", minHeight: "400px" }}>
            <div style={{ width: "100%", display: "flex", justifyContent: "center", alignItems: "center" }}>
              {children({
                mode,
                selectedBet,
                setSelectedBet,
                matchState,
                matchWords,
                sendWordCompleted,
                sendMessage,
                startSearch: (wager: number) => {
                  setSelectedBet(wager);
                  setMatchError("");
                  matchmakingRef.current?.startSearch(wager * 100);
                },
                cancelSearch: () => {
                  matchmakingRef.current?.cancelSearch();
                },
                onGameEnd: handleGameEnd,
                lang,
                user: user ? { username: user.username, balance: user.balance } : null,
                opponentName,
                opponentProgress,
                gameEndData,
                matchError,
                onGameMessage: registerGameMessageHandler,
              })}
            </div>
          </div>
        </div>

        {/* Sidebar — ONLY mode toggle + game info */}
        <div style={{ width: "320px", flexShrink: 0 }} className="game-controls-sidebar">
          {/* Mode Switch */}
          <div style={{ background: "#0a1628", border: "1px solid #1e3a5f", borderRadius: "16px", padding: "24px", marginBottom: "16px" }}>
            <div style={{ display: "flex", gap: "4px", background: "#111827", borderRadius: "12px", padding: "4px" }}>
              <button
                onClick={() => handleModeSwitch("demo")}
                disabled={isMatchActive}
                style={{
                  flex: 1, padding: "10px", borderRadius: "10px", fontSize: "13px", fontWeight: 700, border: "none",
                  cursor: isMatchActive ? "not-allowed" : "pointer",
                  background: mode === "demo" ? "#1e3a5f" : "transparent",
                  color: mode === "demo" ? "#fff" : "#6b8aaa",
                  transition: "all 0.15s",
                }}
              >
                Demo
              </button>
              <button
                onClick={() => handleModeSwitch("real")}
                disabled={isMatchActive}
                style={{
                  flex: 1, padding: "10px", borderRadius: "10px", fontSize: "13px", fontWeight: 700, border: "none",
                  cursor: isMatchActive ? "not-allowed" : "pointer",
                  background: mode === "real" ? "rgba(0,200,255,0.15)" : "transparent",
                  color: mode === "real" ? "#00c8ff" : "#6b8aaa",
                  transition: "all 0.15s",
                }}
              >
                {l("Echtgeld", "Real Money")}
              </button>
            </div>

            {/* Mode description */}
            <div style={{ marginTop: "16px", textAlign: "center" }}>
              {mode === "demo" ? (
                <p style={{ fontSize: "12px", color: "#6b8aaa", lineHeight: 1.6 }}>
                  {l("Übungsmodus — Spiele kostenlos ohne Risiko.", "Practice mode — Play for free without risk.")}
                </p>
              ) : (
                <p style={{ fontSize: "12px", color: "#00c8ff", lineHeight: 1.6 }}>
                  {l("Echtgeld-Modus — Spiele gegen echte Gegner um echtes Geld.", "Real money mode — Play against real opponents for real money.")}
                </p>
              )}
            </div>
          </div>

          {/* Game Info */}
          {game && (
            <div style={{ background: "#0a1628", border: "1px solid #1e3a5f", borderRadius: "16px", padding: "20px 24px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px" }}>
                <span style={{ fontSize: "12px", color: "#4a5a6a", textTransform: "uppercase" }}>Online</span>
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

          {/* Hidden matchmaking component — manages WebSocket, no UI */}
          {mode === "real" && (
            <div style={{ display: "none" }}>
              <MatchmakingSidebar
                ref={matchmakingRef}
                gameId={gameId}
                selectedBet={selectedBet}
                onMatchStateChange={handleMatchStateChange}
                onMatchStart={handleMatchStart}
                onOpponentProgress={(wc: number, wpm: number) => setOpponentProgress({ wordsCompleted: wc, wpm })}
                onGameEnd={(result) => { setGameEndData(result); handleGameEnd(); }}
                onGameMessage={handleGameMessage}
                onError={(msg) => setMatchError(msg)}
              />
            </div>
          )}
        </div>
      </div>

      {/* Game Suggestions */}
      {suggestions.length > 0 && (
        <div style={{ marginTop: "40px" }}>
          <h2 style={{ fontSize: "18px", fontWeight: 800, color: "#fff", marginBottom: "16px", fontFamily: "var(--font-barlow-condensed)" }}>
            {l("Weitere Spiele", "More Games")}
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: "12px" }}>
            {suggestions.map((g) => (
              <Link key={g.id} href={`/game/${g.id}`} style={{ display: "block", background: g.gradient, borderRadius: "12px", overflow: "hidden", aspectRatio: "1", position: "relative", textDecoration: "none" }}>
                <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", padding: "20%" }}>
                  <GameIllustration gameId={g.id} />
                </div>
                <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "8px 10px", background: "linear-gradient(transparent, rgba(0,0,0,0.85))", zIndex: 5 }}>
                  <p style={{ fontSize: "11px", fontWeight: 700, color: "#fff" }}>{g.name}</p>
                  <p style={{ fontSize: "10px", color: "#00c8ff" }}>{l("Ab", "From")} {g.minBet}€</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      <style>{`@media (max-width: 768px) { .game-controls-sidebar { width: 100% !important; } }`}</style>
    </div>
  );
}
