"use client";

import { useState, useEffect, useRef, useCallback, Suspense } from "react";
import { GameLayout } from "@/components/games/game-layout";
import { SearchingScreen, CountdownScreen, WagerScreen, PvPResultScreen } from "@/components/games/matchmaking-states";
import { useLang } from "@/context/language-context";

// ── Constants ────────────────────────────────────────────────────────────────
const GAME_DURATION = 30;
const BEST_KEY = "tug-of-war-best";
const STAMINA_COST = 5;
const STAMINA_REGEN = 15; // per second
const TAP_POWER = 1;

// ── Main Game Component ──────────────────────────────────────────────────────
interface TugOfWarContentProps {
  mode?: "demo" | "real";
  selectedBet?: number;
  setSelectedBet?: (bet: number) => void;
  matchState?: string;
  matchWords?: string[] | null;
  sendWordCompleted?: (word: string, index: number) => void;
  sendMessage?: (msg: Record<string, unknown>) => void;
  startSearch?: (wager: number) => void;
  cancelSearch?: () => void;
  onGameEnd?: (won: boolean) => void;
  lang?: string;
  user?: { username: string; balance: number } | null;
  opponentName?: string;
  opponentProgress?: { wordsCompleted: number; wpm: number };
  gameEndData?: { winner: string; your_score: number; opponent_score: number; your_wpm: number; opponent_wpm: number; winnings: string } | null;
  matchError?: string;
  onGameMessage?: (handler: (msg: Record<string, unknown>) => void) => void;
}

function TugOfWarContent(props: TugOfWarContentProps) {
  const {
    mode: gameMode,
    matchState,
    sendMessage,
    startSearch,
    cancelSearch,
    opponentName,
    gameEndData,
    matchError,
    onGameMessage,
  } = props;
  const { lang } = useLang();
  const l = useCallback((de: string, en: string) => (lang === "de" ? de : en), [lang]);

  // ── Game state ──────────────────────────────────────────────────────────
  const [gameState, setGameState] = useState<"ready" | "playing" | "ended">("ready");
  const [barPosition, setBarPosition] = useState(50);
  const [yourStamina, setYourStamina] = useState(100);
  const [opponentStaminaVal, setOpponentStaminaVal] = useState(100);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [yourSide, setYourSide] = useState<"left" | "right">("left");
  const [tapRipples, setTapRipples] = useState<{ id: number; x: number; y: number }[]>([]);

  // Demo mode state
  const [bestPull, setBestPull] = useState<number | null>(null);
  const [isNewBest, setIsNewBest] = useState(false);

  // PvP state
  const [pvpWager, setPvpWager] = useState(5);

  // Refs
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const gameLoopRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const gameStartTimeRef = useRef(0);
  const barRef = useRef(50);
  const yourStaminaRef = useRef(100);
  const opponentStaminaRef = useRef(100);
  const lastTapRef = useRef(0);
  const rippleIdRef = useRef(0);
  const botIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Smooth interpolation for PvP
  const targetBarRef = useRef(50);
  const displayBarRef = useRef(50);
  const animFrameRef = useRef<number | null>(null);

  // Load best score
  useEffect(() => {
    const stored = localStorage.getItem(BEST_KEY);
    if (stored) setBestPull(parseFloat(stored));
  }, []);

  // Cleanup
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
      if (botIntervalRef.current) clearInterval(botIntervalRef.current);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  // ── Smooth interpolation loop for PvP ──────────────────────────────────
  useEffect(() => {
    if (gameState !== "playing" || gameMode !== "real") return;

    const animate = () => {
      const diff = targetBarRef.current - displayBarRef.current;
      displayBarRef.current += diff * 0.3; // lerp factor
      setBarPosition(displayBarRef.current);
      animFrameRef.current = requestAnimationFrame(animate);
    };
    animFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [gameState, gameMode]);

  // ── Register game message handler for PvP ──────────────────────────────
  useEffect(() => {
    if (!onGameMessage) return;
    onGameMessage((msg: Record<string, unknown>) => {
      switch (msg.type) {
        case "game_start": {
          const side = msg.your_side as string;
          if (side === "left" || side === "right") {
            setYourSide(side);
          }
          break;
        }
        case "tow_state": {
          const bar = msg.bar_position as number;
          const myStam = msg.your_stamina as number;
          const oppStam = msg.opponent_stamina as number;
          targetBarRef.current = bar;
          yourStaminaRef.current = myStam;
          opponentStaminaRef.current = oppStam;
          setYourStamina(myStam);
          setOpponentStaminaVal(oppStam);
          break;
        }
      }
    });
  }, [onGameMessage]);

  // ── Handle PvP matchState transitions ──────────────────────────────────
  useEffect(() => {
    if (gameMode !== "real") return;

    if (matchState === "countdown") {
      setGameState("ready");
    } else if (matchState === "playing") {
      setGameState("playing");
      setBarPosition(50);
      barRef.current = 50;
      targetBarRef.current = 50;
      displayBarRef.current = 50;
      setYourStamina(100);
      yourStaminaRef.current = 100;
      setOpponentStaminaVal(100);
      opponentStaminaRef.current = 100;
      setTimeLeft(GAME_DURATION);
      gameStartTimeRef.current = Date.now();

      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = setInterval(() => {
        const elapsed = Math.floor((Date.now() - gameStartTimeRef.current) / 1000);
        const remaining = Math.max(0, GAME_DURATION - elapsed);
        setTimeLeft(remaining);
        if (remaining <= 0) {
          if (timerRef.current) clearInterval(timerRef.current);
        }
      }, 100);
    } else if (matchState === "ended") {
      setGameState("ended");
      if (timerRef.current) clearInterval(timerRef.current);
    } else if (matchState === "idle") {
      setGameState("ready");
      setBarPosition(50);
      barRef.current = 50;
    }
  }, [matchState, gameMode]);

  // ── Start demo game ────────────────────────────────────────────────────
  const startDemoGame = useCallback(() => {
    setBarPosition(50);
    barRef.current = 50;
    setYourStamina(100);
    yourStaminaRef.current = 100;
    setOpponentStaminaVal(100);
    opponentStaminaRef.current = 100;
    setTimeLeft(GAME_DURATION);
    setIsNewBest(false);
    setYourSide("left");
    setGameState("playing");
    gameStartTimeRef.current = Date.now();

    // Demo game loop at 20Hz
    if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    gameLoopRef.current = setInterval(() => {
      // Regen stamina
      yourStaminaRef.current = Math.min(100, yourStaminaRef.current + STAMINA_REGEN * 0.05);
      opponentStaminaRef.current = Math.min(100, opponentStaminaRef.current + STAMINA_REGEN * 0.05);
      setYourStamina(yourStaminaRef.current);
      setOpponentStaminaVal(opponentStaminaRef.current);
    }, 50);

    // Timer
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      const elapsed = Math.floor((Date.now() - gameStartTimeRef.current) / 1000);
      const remaining = Math.max(0, GAME_DURATION - elapsed);
      setTimeLeft(remaining);
      if (remaining <= 0) {
        if (timerRef.current) clearInterval(timerRef.current);
        if (gameLoopRef.current) clearInterval(gameLoopRef.current);
        if (botIntervalRef.current) clearInterval(botIntervalRef.current);
        setGameState("ended");
      }
    }, 100);

    // Bot taps at random intervals (8-15 taps/sec with stamina management)
    const botTap = () => {
      if (opponentStaminaRef.current >= STAMINA_COST) {
        opponentStaminaRef.current -= STAMINA_COST;
        barRef.current = Math.min(100, barRef.current + TAP_POWER);
        setBarPosition(barRef.current);
        setOpponentStaminaVal(opponentStaminaRef.current);
      }
      // Next tap in 67-125ms (8-15 taps/sec)
      const nextDelay = 67 + Math.random() * 58;
      botIntervalRef.current = setTimeout(botTap, nextDelay) as unknown as ReturnType<typeof setInterval>;
    };
    botIntervalRef.current = setTimeout(botTap, 100) as unknown as ReturnType<typeof setInterval>;
  }, []);

  // ── Handle tap (both demo and PvP) ─────────────────────────────────────
  const handleTap = useCallback((e?: React.MouseEvent | React.TouchEvent) => {
    if (gameState !== "playing") return;

    const now = Date.now();
    if (now - lastTapRef.current < 50) return; // 50ms min interval client-side
    lastTapRef.current = now;

    if (gameMode === "real") {
      // PvP: just send the tap
      if (sendMessage) {
        sendMessage({ type: "tow_tap" });
      }
    } else {
      // Demo: process locally
      if (yourStaminaRef.current < STAMINA_COST) return;
      yourStaminaRef.current -= STAMINA_COST;
      setYourStamina(yourStaminaRef.current);
      barRef.current = Math.max(0, barRef.current - TAP_POWER);
      setBarPosition(barRef.current);

      // Check instant win
      if (barRef.current <= 0) {
        if (timerRef.current) clearInterval(timerRef.current);
        if (gameLoopRef.current) clearInterval(gameLoopRef.current);
        if (botIntervalRef.current) clearInterval(botIntervalRef.current);
        setGameState("ended");
      }
    }

    // Ripple effect
    if (e) {
      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
      let clientX: number, clientY: number;
      if ("touches" in e) {
        clientX = e.touches[0]?.clientX ?? rect.left + rect.width / 2;
        clientY = e.touches[0]?.clientY ?? rect.top + rect.height / 2;
      } else {
        clientX = e.clientX;
        clientY = e.clientY;
      }
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      const rid = rippleIdRef.current++;
      setTapRipples(prev => [...prev, { id: rid, x, y }]);
      setTimeout(() => setTapRipples(prev => prev.filter(r => r.id !== rid)), 500);
    }
  }, [gameState, gameMode, sendMessage]);

  // ── Check best on demo end ─────────────────────────────────────────────
  useEffect(() => {
    if (gameState === "ended" && gameMode === "demo") {
      const pullPct = 100 - barRef.current; // how far you pulled (100 = full win)
      if (bestPull === null || pullPct > bestPull) {
        setBestPull(pullPct);
        setIsNewBest(true);
        localStorage.setItem(BEST_KEY, pullPct.toString());
      }
    }
  }, [gameState, gameMode, bestPull]);

  // ── Derive display values ──────────────────────────────────────────────
  const isYouLeft = yourSide === "left";
  const yourPull = isYouLeft ? (100 - barPosition) : barPosition;
  const oppPull = isYouLeft ? barPosition : (100 - barPosition);
  const youWinning = yourPull > oppPull;
  const staminaLow = yourStamina < 20;
  const staminaEmpty = yourStamina < STAMINA_COST;

  // ── READY state ────────────────────────────────────────────────────────
  if (gameState === "ready") {
    if (gameMode === "real" && matchState === "searching") {
      return <SearchingScreen wager={pvpWager} onCancel={() => cancelSearch?.()} />;
    }
    if (gameMode === "real" && matchState === "countdown") {
      return <CountdownScreen opponentName={opponentName || ""} />;
    }
    if (gameMode === "real") {
      return <WagerScreen wager={pvpWager} setWager={setPvpWager} onSearch={(w) => startSearch?.(w)} error={matchError} />;
    }

    // Demo ready screen
    return (
      <div style={{ width: "100%", padding: "40px 20px", textAlign: "center" }}>
        <div style={{ width: "100px", height: "100px", borderRadius: "50%", background: "linear-gradient(135deg, #e11d48, #be123c)", margin: "0 auto 24px", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 40px rgba(225,29,72,0.3)" }}>
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
            <line x1="4" y1="24" x2="44" y2="24" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
            <circle cx="24" cy="24" r="5" fill="#fff" />
            <polygon points="2,24 8,20 8,28" fill="#00c8ff" />
            <polygon points="46,24 40,20 40,28" fill="#ef4444" />
          </svg>
        </div>
        <h2 style={{ fontSize: "24px", fontWeight: 900, color: "#fff", fontFamily: "var(--font-barlow-condensed)", marginBottom: "12px" }}>
          Tug of War
        </h2>
        <p style={{ fontSize: "14px", color: "#6b8aaa", maxWidth: "400px", margin: "0 auto 8px", lineHeight: 1.6 }}>
          {l(
            "Tippe so schnell du kannst, um das Seil auf deine Seite zu ziehen! Achte auf deine Ausdauer.",
            "Tap as fast as you can to pull the rope to your side! Watch your stamina."
          )}
        </p>
        <p style={{ fontSize: "12px", color: "#6b8aaa", marginBottom: "24px" }}>
          {l("30 Sekunden | Ausdauer-System", "30 seconds | Stamina system")}
        </p>
        {bestPull !== null && (
          <p style={{ fontSize: "13px", color: "#00c8ff", marginBottom: "20px" }}>
            {l("Bester Zug", "Best Pull")}: {Math.round(bestPull)}%
          </p>
        )}
        <button onClick={startDemoGame} style={{ padding: "14px 48px", borderRadius: "12px", fontSize: "16px", fontWeight: 800, fontFamily: "var(--font-barlow-condensed)", border: "none", cursor: "pointer", background: "linear-gradient(135deg, #0088ff, #00c8ff)", color: "#fff", textTransform: "uppercase", letterSpacing: "1px" }}>
          {l("START", "START")}
        </button>
      </div>
    );
  }

  // ── PLAYING state ──────────────────────────────────────────────────────
  if (gameState === "playing") {
    return (
      <div style={{ width: "100%", padding: "16px", userSelect: "none", display: "flex", flexDirection: "column", height: "100%", minHeight: "520px" }}>
        <style>{`
          @keyframes towPulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.05); } }
          @keyframes towGlow { 0%, 100% { box-shadow: 0 0 20px rgba(0,200,255,0.3); } 50% { box-shadow: 0 0 40px rgba(0,200,255,0.6); } }
          @keyframes towGlowRed { 0%, 100% { box-shadow: 0 0 20px rgba(239,68,68,0.3); } 50% { box-shadow: 0 0 40px rgba(239,68,68,0.6); } }
          @keyframes towRipple { 0% { transform: translate(-50%, -50%) scale(0); opacity: 0.6; } 100% { transform: translate(-50%, -50%) scale(3); opacity: 0; } }
          @keyframes towStaminaFlash { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
          @keyframes towTapPress { 0% { transform: scale(1); } 50% { transform: scale(0.95); } 100% { transform: scale(1); } }
          @keyframes towBarWin { 0% { transform: scaleX(1); } 50% { transform: scaleX(1.02); } 100% { transform: scaleX(1); } }
          @keyframes towTimerPulse { 0%, 100% { color: #ef4444; transform: scale(1); } 50% { color: #ff6b6b; transform: scale(1.1); } }
        `}</style>

        {/* Header: Timer + Bar Position */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
          <div style={{ textAlign: "center" }}>
            <p style={{ fontSize: "11px", color: "#4a5a6a", textTransform: "uppercase", marginBottom: "2px" }}>{l("Zeit", "Time")}</p>
            <p style={{
              fontSize: "32px", fontWeight: 900, fontFamily: "var(--font-barlow-condensed)",
              color: timeLeft <= 5 ? "#ef4444" : "#00c8ff",
              animation: timeLeft <= 5 ? "towTimerPulse 0.5s ease-in-out infinite" : "none",
            }}>
              {timeLeft}s
            </p>
          </div>

          <div style={{ textAlign: "center" }}>
            <p style={{ fontSize: "11px", color: "#4a5a6a", textTransform: "uppercase", marginBottom: "2px" }}>{l("Position", "Position")}</p>
            <p style={{
              fontSize: "32px", fontWeight: 900, fontFamily: "var(--font-barlow-condensed)",
              color: youWinning ? "#22c55e" : barPosition === 50 ? "#6b8aaa" : "#ef4444",
            }}>
              {Math.round(yourPull)}%
            </p>
          </div>

          <div style={{ textAlign: "center" }}>
            <p style={{ fontSize: "11px", color: "#4a5a6a", textTransform: "uppercase", marginBottom: "2px" }}>{opponentName || l("Gegner", "Opponent")}</p>
            <p style={{
              fontSize: "32px", fontWeight: 900, fontFamily: "var(--font-barlow-condensed)",
              color: "#ef4444",
            }}>
              {Math.round(oppPull)}%
            </p>
          </div>
        </div>

        {/* THE TUG BAR */}
        <div style={{ marginBottom: "20px" }}>
          {/* Player labels */}
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
            <span style={{
              fontSize: "13px", fontWeight: 800, fontFamily: "var(--font-barlow-condensed)",
              color: isYouLeft ? "#00c8ff" : "#ef4444",
              textTransform: "uppercase",
            }}>
              {isYouLeft ? l("DU", "YOU") : (opponentName || l("Gegner", "OPP"))}
            </span>
            <span style={{
              fontSize: "13px", fontWeight: 800, fontFamily: "var(--font-barlow-condensed)",
              color: isYouLeft ? "#ef4444" : "#00c8ff",
              textTransform: "uppercase",
            }}>
              {isYouLeft ? (opponentName || l("Gegner", "OPP")) : l("DU", "YOU")}
            </span>
          </div>

          {/* Bar container */}
          <div style={{
            position: "relative",
            width: "100%",
            height: "48px",
            borderRadius: "24px",
            background: "linear-gradient(to right, #00c8ff22, #0a1628, #ef444422)",
            border: "2px solid #1e3a5f",
            overflow: "hidden",
            animation: youWinning ? "towBarWin 1s ease-in-out infinite" : "none",
          }}>
            {/* Filled gradient showing position */}
            <div style={{
              position: "absolute",
              top: 0,
              left: 0,
              height: "100%",
              width: `${barPosition}%`,
              background: "linear-gradient(to right, #00c8ff33, #00c8ff11)",
              transition: gameMode === "real" ? "none" : "width 0.05s linear",
              borderRadius: "24px 0 0 24px",
            }} />
            <div style={{
              position: "absolute",
              top: 0,
              right: 0,
              height: "100%",
              width: `${100 - barPosition}%`,
              background: "linear-gradient(to left, #ef444433, #ef444411)",
              transition: gameMode === "real" ? "none" : "width 0.05s linear",
              borderRadius: "0 24px 24px 0",
            }} />

            {/* Center line */}
            <div style={{
              position: "absolute",
              left: "50%",
              top: "4px",
              bottom: "4px",
              width: "2px",
              background: "#1e3a5f",
              transform: "translateX(-50%)",
              zIndex: 2,
            }} />

            {/* Rope visual */}
            <div style={{
              position: "absolute",
              top: "50%",
              left: "4px",
              right: "4px",
              height: "6px",
              background: "repeating-linear-gradient(90deg, #a3826a 0px, #a3826a 8px, #8b6f5c 8px, #8b6f5c 16px)",
              borderRadius: "3px",
              transform: "translateY(-50%)",
              zIndex: 1,
            }} />

            {/* Knot / Marker */}
            <div style={{
              position: "absolute",
              left: `${barPosition}%`,
              top: "50%",
              transform: "translate(-50%, -50%)",
              width: "36px",
              height: "36px",
              borderRadius: "50%",
              background: barPosition < 50
                ? "radial-gradient(circle at 40% 40%, #00e5ff, #0088cc)"
                : barPosition > 50
                  ? "radial-gradient(circle at 40% 40%, #ff6b6b, #cc2222)"
                  : "radial-gradient(circle at 40% 40%, #ffd700, #cc9900)",
              boxShadow: barPosition < 50
                ? "0 0 20px rgba(0,200,255,0.6), inset 0 -2px 4px rgba(0,0,0,0.3)"
                : barPosition > 50
                  ? "0 0 20px rgba(239,68,68,0.6), inset 0 -2px 4px rgba(0,0,0,0.3)"
                  : "0 0 20px rgba(255,215,0,0.6), inset 0 -2px 4px rgba(0,0,0,0.3)",
              transition: gameMode === "real" ? "none" : "left 0.05s linear",
              zIndex: 5,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              border: "3px solid rgba(255,255,255,0.4)",
            }}>
              <div style={{
                width: "10px",
                height: "10px",
                borderRadius: "50%",
                background: "rgba(255,255,255,0.5)",
              }} />
            </div>

            {/* Win zone indicators */}
            <div style={{
              position: "absolute",
              left: 0,
              top: 0,
              bottom: 0,
              width: "8px",
              background: isYouLeft ? "#00c8ff" : "#ef4444",
              borderRadius: "24px 0 0 24px",
              animation: barPosition < 15 ? (isYouLeft ? "towGlow" : "towGlowRed") + " 1s ease-in-out infinite" : "none",
            }} />
            <div style={{
              position: "absolute",
              right: 0,
              top: 0,
              bottom: 0,
              width: "8px",
              background: isYouLeft ? "#ef4444" : "#00c8ff",
              borderRadius: "0 24px 24px 0",
              animation: barPosition > 85 ? (isYouLeft ? "towGlowRed" : "towGlow") + " 1s ease-in-out infinite" : "none",
            }} />
          </div>
        </div>

        {/* Stamina Bars */}
        <div style={{ display: "flex", gap: "12px", marginBottom: "20px" }}>
          {/* Your stamina */}
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
              <span style={{ fontSize: "11px", color: "#00c8ff", fontWeight: 700, textTransform: "uppercase" }}>
                {l("Deine Ausdauer", "Your Stamina")}
              </span>
              <span style={{
                fontSize: "11px", fontWeight: 700,
                color: staminaLow ? "#ef4444" : "#00c8ff",
                animation: staminaLow ? "towStaminaFlash 0.5s ease-in-out infinite" : "none",
              }}>
                {Math.round(yourStamina)}%
              </span>
            </div>
            <div style={{ height: "10px", borderRadius: "5px", background: "#0a1628", border: "1px solid #1e3a5f", overflow: "hidden" }}>
              <div style={{
                height: "100%",
                width: `${yourStamina}%`,
                background: staminaLow
                  ? "linear-gradient(90deg, #ef4444, #dc2626)"
                  : "linear-gradient(90deg, #00c8ff, #0088ff)",
                borderRadius: "5px",
                transition: "width 0.1s linear",
                animation: staminaLow ? "towStaminaFlash 0.5s ease-in-out infinite" : "none",
              }} />
            </div>
          </div>

          {/* Opponent stamina */}
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
              <span style={{ fontSize: "11px", color: "#ef4444", fontWeight: 700, textTransform: "uppercase" }}>
                {opponentName || l("Gegner", "Opponent")}
              </span>
              <span style={{ fontSize: "11px", fontWeight: 700, color: opponentStaminaVal < 20 ? "#ef4444" : "#8aa4c0" }}>
                {Math.round(opponentStaminaVal)}%
              </span>
            </div>
            <div style={{ height: "10px", borderRadius: "5px", background: "#0a1628", border: "1px solid #1e3a5f", overflow: "hidden" }}>
              <div style={{
                height: "100%",
                width: `${opponentStaminaVal}%`,
                background: "linear-gradient(90deg, #ef4444, #dc2626)",
                borderRadius: "5px",
                transition: "width 0.1s linear",
              }} />
            </div>
          </div>
        </div>

        {/* MASSIVE TAP BUTTON */}
        <div style={{ flex: 1, display: "flex", alignItems: "stretch", minHeight: "150px" }}>
          <button
            onClick={handleTap}
            onTouchStart={(e) => { e.preventDefault(); handleTap(e); }}
            disabled={staminaEmpty}
            style={{
              position: "relative",
              width: "100%",
              minHeight: "150px",
              borderRadius: "20px",
              fontSize: "36px",
              fontWeight: 900,
              fontFamily: "var(--font-barlow-condensed)",
              letterSpacing: "2px",
              textTransform: "uppercase",
              border: "none",
              cursor: staminaEmpty ? "not-allowed" : "pointer",
              background: staminaEmpty
                ? "linear-gradient(135deg, #374151, #1f2937)"
                : "linear-gradient(135deg, #00c8ff, #0088ff)",
              color: staminaEmpty ? "#6b7280" : "#fff",
              boxShadow: staminaEmpty
                ? "none"
                : "0 8px 32px rgba(0,136,255,0.4), inset 0 1px 0 rgba(255,255,255,0.2)",
              overflow: "hidden",
              touchAction: "manipulation",
              WebkitTapHighlightColor: "transparent",
              transition: "background 0.2s, box-shadow 0.2s",
            }}
          >
            {staminaEmpty
              ? l("ERSCHOEPFT", "EXHAUSTED")
              : l("TIPPEN!", "TAP!")}

            {/* Ripple effects */}
            {tapRipples.map((ripple) => (
              <div
                key={ripple.id}
                style={{
                  position: "absolute",
                  left: ripple.x,
                  top: ripple.y,
                  width: "60px",
                  height: "60px",
                  borderRadius: "50%",
                  background: "rgba(255,255,255,0.3)",
                  transform: "translate(-50%, -50%) scale(0)",
                  animation: "towRipple 0.5s ease-out forwards",
                  pointerEvents: "none",
                }}
              />
            ))}

            {/* Glow overlay when active */}
            {!staminaEmpty && (
              <div style={{
                position: "absolute",
                inset: 0,
                borderRadius: "20px",
                background: "linear-gradient(180deg, rgba(255,255,255,0.1) 0%, transparent 50%)",
                pointerEvents: "none",
              }} />
            )}
          </button>
        </div>

        {/* Tip text */}
        <p style={{ textAlign: "center", fontSize: "11px", color: "#4a5a6a", marginTop: "8px" }}>
          {l(
            "Tippe schnell! Ausdauer regeneriert sich automatisch.",
            "Tap fast! Stamina regenerates automatically."
          )}
        </p>
      </div>
    );
  }

  // ── ENDED state ────────────────────────────────────────────────────────
  if (gameState === "ended") {
    const isPvP = gameMode === "real";

    if (isPvP && gameEndData) {
      return (
        <PvPResultScreen
          gameEndData={gameEndData}
          opponentName={opponentName || "???"}
          scoreLabel="%"
          onPlayAgain={() => {
            setGameState("ready");
            setBarPosition(50);
            barRef.current = 50;
            setYourStamina(100);
            yourStaminaRef.current = 100;
          }}
        />
      );
    }

    // Demo ended
    const finalPull = Math.round(100 - barRef.current);
    const won = barRef.current < 50;
    const draw = barRef.current === 50;

    return (
      <div style={{ width: "100%", padding: "40px 20px", textAlign: "center" }}>
        {(won && isNewBest) && <Confetti />}

        <h2 style={{
          fontSize: "36px", fontWeight: 900, fontFamily: "var(--font-barlow-condensed)", marginBottom: "12px",
          color: won ? "#22c55e" : draw ? "#6b8aaa" : "#ef4444",
          textShadow: won ? "0 0 30px rgba(34,197,94,0.4)" : "none",
        }}>
          {won ? l("GEWONNEN!", "YOU WIN!") : draw ? l("UNENTSCHIEDEN", "DRAW") : l("VERLOREN", "YOU LOSE")}
        </h2>

        <p style={{ fontSize: "56px", fontWeight: 900, color: won ? "#22c55e" : "#ef4444", fontFamily: "var(--font-barlow-condensed)", marginBottom: "4px" }}>
          {finalPull}%
        </p>
        <p style={{ fontSize: "16px", color: "#6b8aaa", marginBottom: "20px" }}>
          {l("Zugstaerke", "Pull strength")}
        </p>

        {/* Final bar visualization */}
        <div style={{ maxWidth: "400px", margin: "0 auto 24px", position: "relative", height: "32px", borderRadius: "16px", background: "#0a1628", border: "1px solid #1e3a5f", overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${barRef.current}%`, background: "linear-gradient(to right, #00c8ff33, #00c8ff11)", borderRadius: "16px 0 0 16px" }} />
          <div style={{ position: "absolute", left: `${barRef.current}%`, top: "50%", transform: "translate(-50%, -50%)", width: "24px", height: "24px", borderRadius: "50%", background: barRef.current < 50 ? "#00c8ff" : barRef.current > 50 ? "#ef4444" : "#ffd700", border: "2px solid rgba(255,255,255,0.4)", zIndex: 2 }} />
          <div style={{ position: "absolute", left: "50%", top: "4px", bottom: "4px", width: "2px", background: "#1e3a5f", transform: "translateX(-50%)" }} />
        </div>

        {isNewBest && (
          <p style={{ fontSize: "14px", color: "#22c55e", fontWeight: 700, marginBottom: "16px" }}>
            {l("Neuer persoenlicher Rekord!", "New personal best!")}
          </p>
        )}

        {bestPull !== null && !isNewBest && (
          <p style={{ fontSize: "13px", color: "#6b8aaa", marginBottom: "20px" }}>
            {l("Bester Zug", "Best Pull")}: {Math.round(bestPull)}%
          </p>
        )}

        <button
          onClick={() => {
            setGameState("ready");
            setBarPosition(50);
            barRef.current = 50;
            setYourStamina(100);
            yourStaminaRef.current = 100;
            setOpponentStaminaVal(100);
            opponentStaminaRef.current = 100;
            setIsNewBest(false);
          }}
          style={{
            padding: "14px 48px", borderRadius: "12px", fontSize: "16px", fontWeight: 800,
            fontFamily: "var(--font-barlow-condensed)", border: "none", cursor: "pointer",
            background: "linear-gradient(135deg, #0088ff, #00c8ff)", color: "#fff",
            textTransform: "uppercase", letterSpacing: "1px",
          }}
        >
          {l("Nochmal spielen", "Play Again")}
        </button>
      </div>
    );
  }

  return null;
}

// ── Confetti ─────────────────────────────────────────────────────────────────
function Confetti() {
  const colors = ["#00c8ff", "#22c55e", "#ffd700", "#ef4444", "#8b5cf6"];
  const particles = Array.from({ length: 30 }, (_, i) => ({
    id: i,
    color: colors[i % colors.length],
    left: Math.random() * 100,
    delay: Math.random() * 2,
    size: 6 + Math.random() * 6,
    drift: (Math.random() - 0.5) * 200,
  }));

  return (
    <div style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 9999, overflow: "hidden" }}>
      <style>{`
        @keyframes towConfettiFall {
          0% { transform: translateY(-20px) translateX(0) rotate(0deg); opacity: 1; }
          100% { transform: translateY(100vh) translateX(var(--tow-drift)) rotate(720deg); opacity: 0; }
        }
      `}</style>
      {particles.map((p) => (
        <div
          key={p.id}
          style={{
            position: "absolute", top: "-10px", left: `${p.left}%`,
            width: `${p.size}px`, height: `${p.size}px`,
            background: p.color, borderRadius: p.id % 3 === 0 ? "50%" : "2px",
            animation: `towConfettiFall 3s ease-in ${p.delay}s forwards`,
            ...({ "--tow-drift": `${p.drift}px` } as React.CSSProperties),
          }}
        />
      ))}
    </div>
  );
}

// ── Page export with Suspense ────────────────────────────────────────────────
export default function TugOfWarPage() {
  return (
    <Suspense
      fallback={
        <div style={{ display: "flex", justifyContent: "center", padding: "100px 0" }}>
          <div style={{ width: "32px", height: "32px", border: "3px solid #1e3a5f", borderTopColor: "#00c8ff", borderRadius: "50%", animation: "towSpin 0.6s linear infinite" }} />
          <style>{`@keyframes towSpin { to { transform: rotate(360deg) } }`}</style>
        </div>
      }
    >
      <GameLayout gameId="tug-of-war" gameName="Tug of War">
        {(props) => <TugOfWarContent {...props} />}
      </GameLayout>
    </Suspense>
  );
}
