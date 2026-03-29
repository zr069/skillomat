"use client";

import { useState, useEffect, useRef, useCallback, Suspense } from "react";
import { GameLayout } from "@/components/games/game-layout";
import { SearchingScreen, CountdownScreen, WagerScreen, PvPResultScreen } from "@/components/games/matchmaking-states";
import { useLang } from "@/context/language-context";

// ── Constants ────────────────────────────────────────────────────────────────
const GAME_DURATION = 30;
const BEST_KEY = "target-tap-best";
const TARGET_COLORS = ["#00c8ff", "#22c55e", "#f59e0b", "#ef4444", "#8b5cf6"];

interface TargetData {
  id: number;
  x: number;
  y: number;
  radius: number;
  spawn_at_ms: number;
  lifetime_ms: number;
  points: number;
}

interface ActiveTarget extends TargetData {
  color: string;
  hitAnim?: boolean;
  missAnim?: boolean;
  floatText?: string;
}

// ── Generate local targets (same algorithm as server for demo) ──────────────
function generateLocalTargets(count: number): TargetData[] {
  const targets: TargetData[] = [];
  interface ActiveSlot { spawnAt: number; lifetimeMs: number; }
  const active: ActiveSlot[] = [];
  let currentMs = 200;

  for (let i = 0; i < count; i++) {
    // Clean up expired
    const nowActive = active.filter(a => a.spawnAt + a.lifetimeMs > currentMs);
    active.length = 0;
    active.push(...nowActive);

    // If too many, advance time
    while (active.length >= 4) {
      let earliest = active[0].spawnAt + active[0].lifetimeMs;
      for (const a of active) {
        const end = a.spawnAt + a.lifetimeMs;
        if (end < earliest) earliest = end;
      }
      currentMs = earliest + 50;
      const still = active.filter(a => a.spawnAt + a.lifetimeMs > currentMs);
      active.length = 0;
      active.push(...still);
    }

    const x = 0.05 + Math.random() * 0.90;
    const y = 0.05 + Math.random() * 0.90;
    const radius = 20 + Math.floor(Math.random() * 31);
    const lifetimeMs = 1000 + Math.floor(Math.random() * 1001);
    let points = 1;
    if (radius <= 30) points = 3;
    else if (radius <= 40) points = 2;

    if (currentMs + lifetimeMs > 30000) break;

    targets.push({ id: i, x, y, radius, spawn_at_ms: currentMs, lifetime_ms: lifetimeMs, points });
    active.push({ spawnAt: currentMs, lifetimeMs });
    currentMs += 400 + Math.floor(Math.random() * 400);
  }

  return targets;
}

// ── Float Text Component ────────────────────────────────────────────────────
function FloatText({ text, x, y, color }: { text: string; x: number; y: number; color: string }) {
  return (
    <div
      style={{
        position: "absolute",
        left: `${x}%`,
        top: `${y}%`,
        transform: "translate(-50%, -50%)",
        fontSize: "18px",
        fontWeight: 900,
        fontFamily: "var(--font-barlow-condensed)",
        color,
        pointerEvents: "none",
        animation: "ttFloatUp 500ms ease-out forwards",
        zIndex: 20,
      }}
    >
      {text}
    </div>
  );
}

// ── Main Game Component ──────────────────────────────────────────────────────
interface TargetTapContentProps {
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

function TargetTapContent(props: TargetTapContentProps) {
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
  const [targets, setTargets] = useState<TargetData[]>([]);
  const [activeTargets, setActiveTargets] = useState<ActiveTarget[]>([]);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [opponentScore, setOpponentScore] = useState(0);
  const [floats, setFloats] = useState<{ id: number; text: string; x: number; y: number; color: string }[]>([]);
  const [missFlash, setMissFlash] = useState(false);

  // Demo mode state
  const [bestScore, setBestScore] = useState<number | null>(null);
  const [isNewBest, setIsNewBest] = useState(false);

  // PvP state
  const [pvpWager, setPvpWager] = useState(5);

  // Refs
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const gameStartTimeRef = useRef(0);
  const hitSetRef = useRef<Set<number>>(new Set());
  const scoreRef = useRef(0);
  const targetsRef = useRef<TargetData[]>([]);
  const floatIdRef = useRef(0);
  const gameAreaRef = useRef<HTMLDivElement>(null);

  // Load best score
  useEffect(() => {
    const stored = localStorage.getItem(BEST_KEY);
    if (stored) setBestScore(parseInt(stored, 10));
  }, []);

  // Cleanup timer
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // ── Register game message handler for PvP ──────────────────────────────
  useEffect(() => {
    if (!onGameMessage) return;
    onGameMessage((msg: Record<string, unknown>) => {
      switch (msg.type) {
        case "game_start": {
          const serverTargets = msg.targets as TargetData[] | undefined;
          if (serverTargets && serverTargets.length > 0) {
            setTargets(serverTargets);
            targetsRef.current = serverTargets;
          }
          break;
        }
        case "target_progress": {
          const correct = msg.correct as number;
          setOpponentScore(correct);
          break;
        }
      }
    });
  }, [onGameMessage]);

  // ── Update active targets based on elapsed time ────────────────────────
  useEffect(() => {
    if (gameState !== "playing") return;

    const interval = setInterval(() => {
      const elapsed = Date.now() - gameStartTimeRef.current;
      const currentTargets = targetsRef.current;

      const nowActive: ActiveTarget[] = [];
      for (const t of currentTargets) {
        if (elapsed >= t.spawn_at_ms && elapsed < t.spawn_at_ms + t.lifetime_ms) {
          nowActive.push({
            ...t,
            color: TARGET_COLORS[t.id % TARGET_COLORS.length],
          });
        }
      }
      setActiveTargets(nowActive);
    }, 50);

    return () => clearInterval(interval);
  }, [gameState]);

  // ── Handle PvP matchState transitions ──────────────────────────────────
  useEffect(() => {
    if (gameMode !== "real") return;

    if (matchState === "countdown") {
      setGameState("ready");
    } else if (matchState === "playing") {
      setGameState("playing");
      setScore(0);
      scoreRef.current = 0;
      setOpponentScore(0);
      setTimeLeft(GAME_DURATION);
      setActiveTargets([]);
      setFloats([]);
      hitSetRef.current = new Set();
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
      setScore(0);
      scoreRef.current = 0;
    }
  }, [matchState, gameMode]);

  // ── Start demo game ────────────────────────────────────────────────────
  const startDemoGame = useCallback(() => {
    const t = generateLocalTargets(45);
    setTargets(t);
    targetsRef.current = t;
    setScore(0);
    scoreRef.current = 0;
    setTimeLeft(GAME_DURATION);
    setIsNewBest(false);
    setActiveTargets([]);
    setFloats([]);
    hitSetRef.current = new Set();
    setGameState("playing");
    gameStartTimeRef.current = Date.now();

    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      const elapsed = Math.floor((Date.now() - gameStartTimeRef.current) / 1000);
      const remaining = Math.max(0, GAME_DURATION - elapsed);
      setTimeLeft(remaining);
      if (remaining <= 0) {
        if (timerRef.current) clearInterval(timerRef.current);
        setGameState("ended");
      }
    }, 100);
  }, []);

  // ── Handle target tap ─────────────────────────────────────────────────
  const handleTargetTap = useCallback((e: React.MouseEvent | React.TouchEvent, target: ActiveTarget) => {
    e.stopPropagation();
    if (gameState !== "playing") return;
    if (hitSetRef.current.has(target.id)) return;

    hitSetRef.current.add(target.id);
    const newScore = scoreRef.current + target.points;
    scoreRef.current = newScore;
    setScore(newScore);

    // Float text
    const fid = floatIdRef.current++;
    setFloats(prev => [...prev, { id: fid, text: `+${target.points}`, x: target.x * 100, y: target.y * 100, color: "#22c55e" }]);
    setTimeout(() => setFloats(prev => prev.filter(f => f.id !== fid)), 500);

    // Remove from active immediately (pop effect handled by CSS)
    setActiveTargets(prev => prev.filter(t => t.id !== target.id));

    // Send to server in PvP
    if (gameMode === "real" && sendMessage) {
      sendMessage({ type: "target_hit", target_id: target.id });
    }
  }, [gameState, gameMode, sendMessage]);

  // ── Handle miss (click empty area) ────────────────────────────────────
  const handleMiss = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    if (gameState !== "playing") return;

    // Check if clicked on a target (already handled by stopPropagation, but safety check)
    const target = e.target as HTMLElement;
    if (target.dataset.targetId) return;

    const newScore = Math.max(0, scoreRef.current - 1);
    scoreRef.current = newScore;
    setScore(newScore);

    // Get click position relative to game area
    const rect = gameAreaRef.current?.getBoundingClientRect();
    if (rect) {
      let clientX: number, clientY: number;
      if ("touches" in e) {
        clientX = e.touches[0]?.clientX ?? 0;
        clientY = e.touches[0]?.clientY ?? 0;
      } else {
        clientX = e.clientX;
        clientY = e.clientY;
      }
      const xPct = ((clientX - rect.left) / rect.width) * 100;
      const yPct = ((clientY - rect.top) / rect.height) * 100;

      const fid = floatIdRef.current++;
      setFloats(prev => [...prev, { id: fid, text: "-1", x: xPct, y: yPct, color: "#ef4444" }]);
      setTimeout(() => setFloats(prev => prev.filter(f => f.id !== fid)), 500);
    }

    // Red flash
    setMissFlash(true);
    setTimeout(() => setMissFlash(false), 150);

    // Send to server in PvP
    if (gameMode === "real" && sendMessage) {
      sendMessage({ type: "target_miss" });
    }
  }, [gameState, gameMode, sendMessage]);

  // ── Check best score on demo end ───────────────────────────────────────
  useEffect(() => {
    if (gameState === "ended" && gameMode === "demo" && score > 0) {
      if (bestScore === null || score > bestScore) {
        setBestScore(score);
        setIsNewBest(true);
        localStorage.setItem(BEST_KEY, score.toString());
      }
    }
  }, [gameState, gameMode, score, bestScore]);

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
        <div style={{ width: "100px", height: "100px", borderRadius: "50%", background: "linear-gradient(135deg, #f59e0b, #d97706)", margin: "0 auto 24px", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 40px rgba(245,158,11,0.3)" }}>
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
            <circle cx="24" cy="24" r="18" stroke="#fff" strokeWidth="2" fill="none" />
            <circle cx="24" cy="24" r="12" stroke="#fff" strokeWidth="2" fill="none" />
            <circle cx="24" cy="24" r="6" fill="#fff" />
            <line x1="24" y1="2" x2="24" y2="10" stroke="#fff" strokeWidth="2" />
            <line x1="24" y1="38" x2="24" y2="46" stroke="#fff" strokeWidth="2" />
            <line x1="2" y1="24" x2="10" y2="24" stroke="#fff" strokeWidth="2" />
            <line x1="38" y1="24" x2="46" y2="24" stroke="#fff" strokeWidth="2" />
          </svg>
        </div>
        <h2 style={{ fontSize: "24px", fontWeight: 900, color: "#fff", fontFamily: "var(--font-barlow-condensed)", marginBottom: "12px" }}>
          Target Tap
        </h2>
        <p style={{ fontSize: "14px", color: "#6b8aaa", maxWidth: "400px", margin: "0 auto 8px", lineHeight: 1.6 }}>
          {l(
            "Tippe die Ziele bevor sie verschwinden! Kleinere Ziele = mehr Punkte. 30 Sekunden.",
            "Tap the targets before they disappear! Smaller targets = more points. 30 seconds."
          )}
        </p>
        <p style={{ fontSize: "12px", color: "#6b8aaa", marginBottom: "24px" }}>
          {l("Ziel-Genauigkeit auf Speed", "Target accuracy on speed")}
        </p>
        {bestScore !== null && (
          <p style={{ fontSize: "13px", color: "#00c8ff", marginBottom: "20px" }}>
            {l("Persoenlicher Rekord", "Personal Best")}: {bestScore} {l("Punkte", "Points")}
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
    const isPvP = gameMode === "real";

    return (
      <div style={{ width: "100%", padding: "20px", userSelect: "none" }}>
        <style>{`
          @keyframes ttPulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.05); } }
          @keyframes ttShrinkRing {
            0% { stroke-dashoffset: 0; }
            100% { stroke-dashoffset: var(--tt-circumference); }
          }
          @keyframes ttFloatUp {
            0% { transform: translate(-50%, -50%) translateY(0); opacity: 1; }
            100% { transform: translate(-50%, -50%) translateY(-30px); opacity: 0; }
          }
          @keyframes ttPop {
            0% { transform: translate(-50%, -50%) scale(1); opacity: 1; }
            50% { transform: translate(-50%, -50%) scale(1.3); opacity: 0.5; }
            100% { transform: translate(-50%, -50%) scale(1.5); opacity: 0; }
          }
          @keyframes ttAppear {
            0% { transform: translate(-50%, -50%) scale(0); opacity: 0; }
            100% { transform: translate(-50%, -50%) scale(1); opacity: 1; }
          }
        `}</style>

        {/* Header: Timer + Score */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
          <div style={{ textAlign: "center" }}>
            <p style={{ fontSize: "12px", color: "#4a5a6a", textTransform: "uppercase", marginBottom: "2px" }}>{l("Zeit", "Time")}</p>
            <p style={{
              fontSize: "36px", fontWeight: 900, fontFamily: "var(--font-barlow-condensed)",
              color: timeLeft <= 5 ? "#ef4444" : "#00c8ff",
              animation: timeLeft <= 5 ? "ttPulse 0.5s ease-in-out infinite" : "none",
            }}>
              {timeLeft}s
            </p>
          </div>

          <div style={{ textAlign: "center" }}>
            <p style={{ fontSize: "12px", color: "#4a5a6a", textTransform: "uppercase", marginBottom: "2px" }}>{l("Punkte", "Score")}</p>
            <p style={{ fontSize: "36px", fontWeight: 900, fontFamily: "var(--font-barlow-condensed)", color: "#22c55e" }}>
              {score}
            </p>
          </div>

          {isPvP ? (
            <div style={{ textAlign: "center" }}>
              <p style={{ fontSize: "12px", color: "#4a5a6a", textTransform: "uppercase", marginBottom: "2px" }}>{opponentName || l("Gegner", "Opponent")}</p>
              <p style={{ fontSize: "36px", fontWeight: 900, fontFamily: "var(--font-barlow-condensed)", color: "#ef4444" }}>
                {opponentScore}
              </p>
            </div>
          ) : (
            <div style={{ textAlign: "center" }}>
              <p style={{ fontSize: "12px", color: "#4a5a6a", textTransform: "uppercase", marginBottom: "2px" }}>{l("Ziele", "Targets")}</p>
              <p style={{ fontSize: "36px", fontWeight: 900, fontFamily: "var(--font-barlow-condensed)", color: "#8aa4c0" }}>
                {hitSetRef.current.size}
              </p>
            </div>
          )}
        </div>

        {/* Game Area */}
        <div
          ref={gameAreaRef}
          onClick={handleMiss}
          onTouchStart={handleMiss}
          style={{
            position: "relative",
            width: "100%",
            height: "440px",
            background: missFlash ? "rgba(239,68,68,0.08)" : "#0a1628",
            borderRadius: "16px",
            border: missFlash ? "2px solid rgba(239,68,68,0.3)" : "2px solid #1e3a5f",
            overflow: "hidden",
            cursor: "crosshair",
            transition: "border-color 0.1s, background 0.1s",
            touchAction: "none",
          }}
        >
          {/* Active targets */}
          {activeTargets.map((target) => {
            const diameter = target.radius * 2;
            const elapsed = Date.now() - gameStartTimeRef.current;
            const targetElapsed = elapsed - target.spawn_at_ms;
            const progress = Math.min(1, targetElapsed / target.lifetime_ms);
            const circumference = Math.PI * diameter;

            return (
              <div
                key={target.id}
                data-target-id={target.id}
                onClick={(e) => handleTargetTap(e, target)}
                onTouchStart={(e) => { e.preventDefault(); handleTargetTap(e, target); }}
                style={{
                  position: "absolute",
                  left: `${target.x * 100}%`,
                  top: `${target.y * 100}%`,
                  width: `${diameter}px`,
                  height: `${diameter}px`,
                  transform: "translate(-50%, -50%)",
                  animation: "ttAppear 0.15s ease-out",
                  cursor: "pointer",
                  zIndex: 10,
                }}
              >
                {/* Glow background */}
                <div style={{
                  position: "absolute",
                  inset: "-4px",
                  borderRadius: "50%",
                  background: target.color,
                  opacity: 0.15,
                  filter: "blur(8px)",
                }} />
                {/* Main circle */}
                <div style={{
                  width: "100%",
                  height: "100%",
                  borderRadius: "50%",
                  background: `radial-gradient(circle at 35% 35%, ${target.color}dd, ${target.color}88)`,
                  boxShadow: `0 0 ${diameter * 0.4}px ${target.color}60, inset 0 -2px 6px rgba(0,0,0,0.3)`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "transform 0.1s",
                  pointerEvents: "none",
                }}>
                  <span style={{
                    fontSize: `${Math.max(12, diameter * 0.35)}px`,
                    fontWeight: 900,
                    fontFamily: "var(--font-barlow-condensed)",
                    color: "#fff",
                    textShadow: "0 1px 3px rgba(0,0,0,0.4)",
                    pointerEvents: "none",
                  }}>
                    {target.points}
                  </span>
                </div>
                {/* Shrinking ring */}
                <svg
                  style={{
                    position: "absolute",
                    inset: "-3px",
                    width: `${diameter + 6}px`,
                    height: `${diameter + 6}px`,
                    pointerEvents: "none",
                    transform: "rotate(-90deg)",
                  }}
                >
                  <circle
                    cx={(diameter + 6) / 2}
                    cy={(diameter + 6) / 2}
                    r={diameter / 2}
                    fill="none"
                    stroke={target.color}
                    strokeWidth="3"
                    strokeDasharray={circumference}
                    strokeDashoffset={circumference * progress}
                    strokeLinecap="round"
                    opacity={0.6}
                  />
                </svg>
              </div>
            );
          })}

          {/* Float texts */}
          {floats.map((f) => (
            <FloatText key={f.id} text={f.text} x={f.x} y={f.y} color={f.color} />
          ))}
        </div>

        {/* Points legend */}
        <div style={{ display: "flex", justifyContent: "center", gap: "20px", marginTop: "12px" }}>
          {[{ label: "S", pts: 3, size: "20-30px" }, { label: "M", pts: 2, size: "30-40px" }, { label: "L", pts: 1, size: "40-50px" }].map((info) => (
            <div key={info.label} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <div style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#00c8ff", opacity: 0.6 }} />
              <span style={{ fontSize: "11px", color: "#4a5a6a" }}>{info.size} = {info.pts}{l("Pkt", "pts")}</span>
            </div>
          ))}
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <span style={{ fontSize: "11px", color: "#ef4444" }}>{l("Fehlklick", "Miss")} = -1</span>
          </div>
        </div>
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
          scoreLabel={l("Punkte", "Points")}
          onPlayAgain={() => { setGameState("ready"); setScore(0); scoreRef.current = 0; hitSetRef.current = new Set(); }}
        />
      );
    }

    // Demo ended
    const totalHits = hitSetRef.current.size;

    return (
      <div style={{ width: "100%", padding: "40px 20px", textAlign: "center" }}>
        {isNewBest && <Confetti />}

        <h2 style={{ fontSize: "28px", fontWeight: 900, color: "#fff", fontFamily: "var(--font-barlow-condensed)", marginBottom: "8px" }}>
          {l("Ergebnis", "Result")}
        </h2>

        <p style={{ fontSize: "56px", fontWeight: 900, color: "#22c55e", fontFamily: "var(--font-barlow-condensed)", marginBottom: "4px" }}>
          {score}
        </p>
        <p style={{ fontSize: "16px", color: "#6b8aaa", marginBottom: "4px" }}>
          {l("Punkte", "Points")}
        </p>

        <div style={{ display: "flex", justifyContent: "center", gap: "32px", marginBottom: "20px", marginTop: "16px" }}>
          <div style={{ textAlign: "center" }}>
            <p style={{ fontSize: "11px", color: "#4a5a6a", textTransform: "uppercase" }}>{l("Ziele getroffen", "Targets Hit")}</p>
            <p style={{ fontSize: "24px", fontWeight: 700, color: "#8aa4c0", fontFamily: "var(--font-barlow-condensed)" }}>{totalHits}</p>
          </div>
          <div style={{ textAlign: "center" }}>
            <p style={{ fontSize: "11px", color: "#4a5a6a", textTransform: "uppercase" }}>{l("Gesamt Ziele", "Total Targets")}</p>
            <p style={{ fontSize: "24px", fontWeight: 700, color: "#8aa4c0", fontFamily: "var(--font-barlow-condensed)" }}>{targets.length}</p>
          </div>
        </div>

        {isNewBest && (
          <p style={{ fontSize: "14px", color: "#22c55e", fontWeight: 700, marginBottom: "16px" }}>
            {l("Neuer persoenlicher Rekord!", "New personal best!")}
          </p>
        )}

        {bestScore !== null && !isNewBest && (
          <p style={{ fontSize: "13px", color: "#6b8aaa", marginBottom: "20px" }}>
            {l("Persoenlicher Rekord", "Personal Best")}: {bestScore} {l("Punkte", "Points")}
          </p>
        )}

        <button
          onClick={() => { setGameState("ready"); setScore(0); scoreRef.current = 0; hitSetRef.current = new Set(); setIsNewBest(false); }}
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
        @keyframes ttConfettiFall {
          0% { transform: translateY(-20px) translateX(0) rotate(0deg); opacity: 1; }
          100% { transform: translateY(100vh) translateX(var(--tt-drift)) rotate(720deg); opacity: 0; }
        }
      `}</style>
      {particles.map((p) => (
        <div
          key={p.id}
          style={{
            position: "absolute", top: "-10px", left: `${p.left}%`,
            width: `${p.size}px`, height: `${p.size}px`,
            background: p.color, borderRadius: p.id % 3 === 0 ? "50%" : "2px",
            animation: `ttConfettiFall 3s ease-in ${p.delay}s forwards`,
            ...({ "--tt-drift": `${p.drift}px` } as React.CSSProperties),
          }}
        />
      ))}
    </div>
  );
}

// ── Page export with Suspense ────────────────────────────────────────────────
export default function TargetTapPage() {
  return (
    <Suspense
      fallback={
        <div style={{ display: "flex", justifyContent: "center", padding: "100px 0" }}>
          <div style={{ width: "32px", height: "32px", border: "3px solid #1e3a5f", borderTopColor: "#00c8ff", borderRadius: "50%", animation: "ttSpin 0.6s linear infinite" }} />
          <style>{`@keyframes ttSpin { to { transform: rotate(360deg) } }`}</style>
        </div>
      }
    >
      <GameLayout gameId="target-tap" gameName="Target Tap">
        {(props) => <TargetTapContent {...props} />}
      </GameLayout>
    </Suspense>
  );
}
