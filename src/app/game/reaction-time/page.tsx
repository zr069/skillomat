"use client";

import { useState, useEffect, useRef, useCallback, Suspense } from "react";
import { GameLayout } from "@/components/games/game-layout";
import { SearchingScreen, CountdownScreen, WagerScreen, PvPResultScreen } from "@/components/games/matchmaking-states";
import { useLang } from "@/context/language-context";

// ── Constants ────────────────────────────────────────────────────────────────
const TOTAL_ROUNDS = 5;
const MIN_DELAY = 1500;
const MAX_DELAY = 5000;
const FALSE_START_PENALTY = 1000;
const BEST_RT_KEY = "reaction-time-best-avg";

type RoundPhase = "waiting" | "red" | "green" | "result" | "false_start_result";

interface RoundResult {
  round: number;
  yourTime: number;
  opponentTime: number;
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
        @keyframes rtConfettiFall {
          0% { transform: translateY(-20px) translateX(0) rotate(0deg); opacity: 1; }
          100% { transform: translateY(100vh) translateX(var(--rt-drift)) rotate(720deg); opacity: 0; }
        }
      `}</style>
      {particles.map((p) => (
        <div
          key={p.id}
          style={{
            position: "absolute", top: "-10px", left: `${p.left}%`,
            width: `${p.size}px`, height: `${p.size}px`,
            background: p.color, borderRadius: p.id % 3 === 0 ? "50%" : "2px",
            animation: `rtConfettiFall 3s ease-in ${p.delay}s forwards`,
            ...({ "--rt-drift": `${p.drift}px` } as React.CSSProperties),
          }}
        />
      ))}
    </div>
  );
}

// ── Main Game Component ──────────────────────────────────────────────────────
interface ReactionTimeContentProps {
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

function ReactionTimeContent(props: ReactionTimeContentProps) {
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
  const [currentRound, setCurrentRound] = useState(0);
  const [roundPhase, setRoundPhase] = useState<RoundPhase>("waiting");
  const [roundResults, setRoundResults] = useState<RoundResult[]>([]);
  const [lastTime, setLastTime] = useState(0);
  const [showConfetti, setShowConfetti] = useState(false);

  // Demo mode state
  const [demoTimes, setDemoTimes] = useState<number[]>([]);
  const [bestAvg, setBestAvg] = useState<number | null>(null);
  const [isNewBest, setIsNewBest] = useState(false);

  // Timing refs
  const greenAtRef = useRef(0);
  const delayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resultTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const roundSentRef = useRef(false);

  // PvP state
  const [pvpWager, setPvpWager] = useState(5);
  const [pvpCountdown, setPvpCountdown] = useState(5);
  const [waitingForResult, setWaitingForResult] = useState(false);

  // Load best average
  useEffect(() => {
    const stored = localStorage.getItem(BEST_RT_KEY);
    if (stored) setBestAvg(parseFloat(stored));
  }, []);

  // Cleanup timers
  useEffect(() => {
    return () => {
      if (delayTimerRef.current) clearTimeout(delayTimerRef.current);
      if (resultTimerRef.current) clearTimeout(resultTimerRef.current);
    };
  }, []);

  // ── Register game message handler for PvP ──────────────────────────────
  useEffect(() => {
    if (!onGameMessage) return;
    onGameMessage((msg: Record<string, unknown>) => {
      switch (msg.type) {
        case "reaction_round": {
          const round = msg.round as number;
          const delay = msg.delay as number;
          setCurrentRound(round);
          setRoundPhase("red");
          roundSentRef.current = false;
          setWaitingForResult(false);

          // Wait for the delay then show green
          if (delayTimerRef.current) clearTimeout(delayTimerRef.current);
          delayTimerRef.current = setTimeout(() => {
            greenAtRef.current = performance.now();
            setRoundPhase("green");
          }, delay);
          break;
        }
        case "reaction_result": {
          const yourTime = msg.your_time as number;
          const opponentTime = msg.opponent_time as number;
          const round = msg.round as number;
          setLastTime(yourTime);
          setWaitingForResult(false);
          setRoundResults((prev) => [
            ...prev,
            { round, yourTime, opponentTime },
          ]);
          setRoundPhase("result");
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
      setPvpCountdown(5);
    } else if (matchState === "playing") {
      setGameState("playing");
      setCurrentRound(0);
      setRoundResults([]);
      setRoundPhase("waiting");
    } else if (matchState === "ended") {
      setGameState("ended");
    } else if (matchState === "idle") {
      setGameState("ready");
      setRoundResults([]);
    }
  }, [matchState, gameMode]);

  // ── PvP countdown from matchmaking-sidebar ─────────────────────────────
  useEffect(() => {
    if (matchState !== "countdown") return;
    // The countdown is driven by the sidebar; parse the countdown value
    // from game_start. We set initial to 5, the sidebar handles the rest.
  }, [matchState]);

  // ── Handle click on game area ──────────────────────────────────────────
  const handleAreaClick = useCallback(() => {
    if (gameMode === "real") {
      // PvP mode
      if (roundPhase === "red") {
        // False start
        if (!roundSentRef.current) {
          roundSentRef.current = true;
          if (delayTimerRef.current) clearTimeout(delayTimerRef.current);
          sendMessage?.({ type: "reaction_false_start", round: currentRound });
          setRoundPhase("false_start_result");
          setLastTime(FALSE_START_PENALTY);
          setWaitingForResult(true);
        }
      } else if (roundPhase === "green") {
        // Valid click
        if (!roundSentRef.current) {
          roundSentRef.current = true;
          const reactionTime = Math.round(performance.now() - greenAtRef.current);
          sendMessage?.({ type: "reaction_click", round: currentRound, time_ms: reactionTime });
          setLastTime(reactionTime);
          setRoundPhase("result");
          setWaitingForResult(true);
        }
      }
    } else {
      // Demo mode
      if (roundPhase === "red") {
        // False start
        if (delayTimerRef.current) clearTimeout(delayTimerRef.current);
        setLastTime(FALSE_START_PENALTY);
        setDemoTimes((prev) => [...prev, FALSE_START_PENALTY]);
        setRoundPhase("false_start_result");

        resultTimerRef.current = setTimeout(() => {
          const nextRound = currentRound + 1;
          if (nextRound > TOTAL_ROUNDS) {
            setGameState("ended");
          } else {
            startDemoRound(nextRound);
          }
        }, 2000);
      } else if (roundPhase === "green") {
        // Valid click
        const reactionTime = Math.round(performance.now() - greenAtRef.current);
        setLastTime(reactionTime);
        setDemoTimes((prev) => [...prev, reactionTime]);
        setRoundPhase("result");

        resultTimerRef.current = setTimeout(() => {
          const nextRound = currentRound + 1;
          if (nextRound > TOTAL_ROUNDS) {
            setGameState("ended");
          } else {
            startDemoRound(nextRound);
          }
        }, 2000);
      }
    }
  }, [gameMode, roundPhase, currentRound, sendMessage]);

  // ── Demo mode: start a round ───────────────────────────────────────────
  const startDemoRound = useCallback((round: number) => {
    setCurrentRound(round);
    setRoundPhase("red");
    roundSentRef.current = false;

    const delay = MIN_DELAY + Math.floor(Math.random() * (MAX_DELAY - MIN_DELAY + 1));
    delayTimerRef.current = setTimeout(() => {
      greenAtRef.current = performance.now();
      setRoundPhase("green");
    }, delay);
  }, []);

  // ── Start demo game ────────────────────────────────────────────────────
  const startDemoGame = useCallback(() => {
    setGameState("playing");
    setDemoTimes([]);
    setRoundResults([]);
    setIsNewBest(false);
    startDemoRound(1);
  }, [startDemoRound]);

  // ── Calculate averages ─────────────────────────────────────────────────
  const demoAvg = demoTimes.length > 0
    ? Math.round(demoTimes.reduce((a, b) => a + b, 0) / demoTimes.length)
    : 0;

  const pvpYourAvg = roundResults.length > 0
    ? Math.round(roundResults.reduce((a, r) => a + r.yourTime, 0) / roundResults.length)
    : 0;

  const pvpOpponentAvg = roundResults.length > 0
    ? Math.round(roundResults.reduce((a, r) => a + r.opponentTime, 0) / roundResults.length)
    : 0;

  // ── Check best average on demo end ─────────────────────────────────────
  useEffect(() => {
    if (gameState === "ended" && gameMode === "demo" && demoTimes.length === TOTAL_ROUNDS) {
      const avg = Math.round(demoTimes.reduce((a, b) => a + b, 0) / demoTimes.length);
      if (bestAvg === null || avg < bestAvg) {
        setBestAvg(avg);
        setIsNewBest(true);
        localStorage.setItem(BEST_RT_KEY, avg.toString());
      }
    }
  }, [gameState, gameMode, demoTimes, bestAvg]);

  // ── Color coding for reaction time ─────────────────────────────────────
  const timeColor = (ms: number) => {
    if (ms < 200) return "#22c55e";
    if (ms < 300) return "#84cc16";
    if (ms < 400) return "#fbbf24";
    if (ms < 600) return "#f97316";
    return "#ef4444";
  };

  const timeLabel = (ms: number, wasFalseStart?: boolean) => {
    if (wasFalseStart) return l("Zu früh!", "Too early!");
    if (ms >= 9999) return l("Timeout", "Timeout");
    if (ms >= 1000) return l("Zu langsam!", "Too slow!");
    if (ms < 200) return l("Unglaublich!", "Incredible!");
    if (ms < 250) return l("Sehr gut!", "Very fast!");
    if (ms < 350) return l("Gut", "Good");
    if (ms < 500) return l("OK", "OK");
    return l("Langsam", "Slow");
  };

  // For round-by-round: highlight the winner of each round in green
  const roundWinnerColor = (yourTime: number, opponentTime: number, isYours: boolean) => {
    const myTime = isYours ? yourTime : opponentTime;
    const theirTime = isYours ? opponentTime : yourTime;
    if (myTime < theirTime) return "#22c55e"; // winner
    if (myTime > theirTime) return "#ef4444"; // loser
    return "#fbbf24"; // tie
  };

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
        <div style={{ width: "100px", height: "100px", borderRadius: "50%", background: "linear-gradient(135deg, #0088ff, #00c8ff)", margin: "0 auto 24px", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 40px rgba(0,200,255,0.3)" }}>
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12,6 12,12 16,14" />
          </svg>
        </div>
        <h2 style={{ fontSize: "24px", fontWeight: 900, color: "#fff", fontFamily: "var(--font-barlow-condensed)", marginBottom: "12px" }}>
          Reaction Time
        </h2>
        <p style={{ fontSize: "14px", color: "#6b8aaa", maxWidth: "400px", margin: "0 auto 8px", lineHeight: 1.6 }}>
          {l("Warte auf den grünen Bildschirm und klicke so schnell wie möglich! Best of 5 Runden.", "Wait for the green screen and click as fast as you can! Best of 5 rounds.")}
        </p>
        <p style={{ fontSize: "12px", color: "#6b8aaa", marginBottom: "24px" }}>
          {l("Zu früh klicken = 1000ms Strafe", "Clicking too early = 1000ms penalty")}
        </p>
        {bestAvg !== null && (
          <p style={{ fontSize: "13px", color: "#00c8ff", marginBottom: "20px" }}>
            {l("Persönlicher Rekord", "Personal Best")}: {bestAvg}ms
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
      <div style={{ width: "100%", userSelect: "none" }}>
        {/* Round indicators */}
        <div style={{ display: "flex", justifyContent: "center", gap: "8px", padding: "16px 0" }}>
          {Array.from({ length: TOTAL_ROUNDS }, (_, i) => {
            const roundNum = i + 1;
            const result = isPvP
              ? roundResults.find((r) => r.round === roundNum)
              : demoTimes[i] !== undefined ? { yourTime: demoTimes[i] } : null;
            const isActive = roundNum === currentRound;
            return (
              <div
                key={i}
                style={{
                  width: "32px", height: "32px", borderRadius: "50%",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "13px", fontWeight: 700,
                  background: isActive ? "#1e3a5f" : result ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.02)",
                  border: isActive ? "2px solid #00c8ff" : result ? `2px solid ${timeColor(result.yourTime)}` : "2px solid #1e3a5f",
                  color: isActive ? "#00c8ff" : result ? timeColor(result.yourTime) : "#4a5a6a",
                }}
              >
                {roundNum}
              </div>
            );
          })}
        </div>

        {/* Main clickable area */}
        <div
          onClick={handleAreaClick}
          style={{
            width: "100%",
            minHeight: "340px",
            borderRadius: "12px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            cursor: roundPhase === "red" || roundPhase === "green" ? "pointer" : "default",
            transition: "background 0.15s",
            background:
              roundPhase === "waiting" ? "#0f1729" :
              roundPhase === "red" ? "linear-gradient(135deg, #dc2626, #991b1b)" :
              roundPhase === "green" ? "linear-gradient(135deg, #16a34a, #15803d)" :
              roundPhase === "false_start_result" ? "linear-gradient(135deg, #7f1d1d, #450a0a)" :
              "#0f1729",
            padding: "40px 20px",
          }}
        >
          {roundPhase === "waiting" && (
            <>
              <p style={{ fontSize: "20px", fontWeight: 700, color: "#6b8aaa" }}>
                {l("Warte auf Runde...", "Waiting for round...")}
              </p>
            </>
          )}

          {roundPhase === "red" && (
            <>
              <p style={{ fontSize: "48px", fontWeight: 900, color: "#fff", fontFamily: "var(--font-barlow-condensed)", marginBottom: "12px", textTransform: "uppercase" }}>
                {l("WARTE...", "WAIT...")}
              </p>
              <p style={{ fontSize: "16px", color: "rgba(255,255,255,0.7)" }}>
                {l("Klicke NICHT, bis der Bildschirm grün wird!", "Do NOT click until the screen turns green!")}
              </p>
            </>
          )}

          {roundPhase === "green" && (
            <>
              <style>{`@keyframes rtPulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.05); } }`}</style>
              <p style={{ fontSize: "56px", fontWeight: 900, color: "#fff", fontFamily: "var(--font-barlow-condensed)", marginBottom: "12px", textTransform: "uppercase", animation: "rtPulse 0.6s ease-in-out infinite" }}>
                {l("KLICK!", "CLICK!")}
              </p>
              <p style={{ fontSize: "16px", color: "rgba(255,255,255,0.9)" }}>
                {l("JETZT klicken!", "Click NOW!")}
              </p>
            </>
          )}

          {(roundPhase === "result" || roundPhase === "false_start_result") && (
            <>
              <p style={{ fontSize: "64px", fontWeight: 900, color: roundPhase === "false_start_result" ? "#ef4444" : timeColor(lastTime), fontFamily: "var(--font-barlow-condensed)", marginBottom: "8px" }}>
                {roundPhase === "false_start_result" ? l("ZU FRÜH!", "TOO EARLY!") : `${lastTime}ms`}
              </p>
              <p style={{ fontSize: "16px", color: roundPhase === "false_start_result" ? "#ef4444" : timeColor(lastTime), fontWeight: 600 }}>
                {timeLabel(lastTime, roundPhase === "false_start_result")}
              </p>
              {roundPhase === "false_start_result" && (
                <p style={{ fontSize: "14px", color: "rgba(255,255,255,0.6)", marginTop: "8px" }}>
                  {l("1000ms Strafe", "1000ms penalty")}
                </p>
              )}
              {isPvP && waitingForResult && (
                <p style={{ fontSize: "13px", color: "#6b8aaa", marginTop: "16px" }}>
                  {l("Warte auf Ergebnis...", "Waiting for result...")}
                </p>
              )}
            </>
          )}
        </div>

        {/* Scoreboard for PvP */}
        {isPvP && roundResults.length > 0 && (
          <div style={{ marginTop: "16px", background: "rgba(255,255,255,0.03)", border: "1px solid #1e3a5f", borderRadius: "12px", padding: "16px", overflow: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
              <thead>
                <tr>
                  <th style={{ textAlign: "left", color: "#4a5a6a", fontWeight: 600, paddingBottom: "8px", fontSize: "11px", textTransform: "uppercase" }}>{l("Runde", "Round")}</th>
                  <th style={{ textAlign: "center", color: "#00c8ff", fontWeight: 600, paddingBottom: "8px", fontSize: "11px", textTransform: "uppercase" }}>{l("Du", "You")}</th>
                  <th style={{ textAlign: "center", color: "#ff6b00", fontWeight: 600, paddingBottom: "8px", fontSize: "11px", textTransform: "uppercase" }}>{opponentName}</th>
                </tr>
              </thead>
              <tbody>
                {roundResults.map((r) => (
                  <tr key={r.round}>
                    <td style={{ padding: "6px 0", color: "#6b8aaa" }}>#{r.round}</td>
                    <td style={{ textAlign: "center", fontWeight: 700, color: timeColor(r.yourTime), fontFamily: "var(--font-barlow-condensed)" }}>{r.yourTime}ms</td>
                    <td style={{ textAlign: "center", fontWeight: 700, color: timeColor(r.opponentTime), fontFamily: "var(--font-barlow-condensed)" }}>{r.opponentTime}ms</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Demo times list */}
        {!isPvP && demoTimes.length > 0 && (
          <div style={{ marginTop: "16px", display: "flex", justifyContent: "center", gap: "12px", flexWrap: "wrap" }}>
            {demoTimes.map((t, i) => (
              <div key={i} style={{ textAlign: "center" }}>
                <span style={{ fontSize: "11px", color: "#4a5a6a", display: "block" }}>R{i + 1}</span>
                <span style={{ fontSize: "16px", fontWeight: 700, color: timeColor(t), fontFamily: "var(--font-barlow-condensed)" }}>{t}ms</span>
              </div>
            ))}
          </div>
        )}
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
          scoreLabel="ms"
          onPlayAgain={() => { setGameState("ready"); setRoundResults([]); }}
        />
      );
    }

    // Demo ended
    return (
      <div style={{ width: "100%", padding: "40px 20px", textAlign: "center" }}>
        {isNewBest && <Confetti />}

        <h2 style={{ fontSize: "28px", fontWeight: 900, color: "#fff", fontFamily: "var(--font-barlow-condensed)", marginBottom: "8px" }}>
          {l("Ergebnis", "Result")}
        </h2>

        <p style={{ fontSize: "56px", fontWeight: 900, color: timeColor(demoAvg), fontFamily: "var(--font-barlow-condensed)", marginBottom: "4px" }}>
          {demoAvg}ms
        </p>
        <p style={{ fontSize: "14px", color: "#6b8aaa", marginBottom: "4px" }}>
          {l("Durchschnitt aus 5 Runden", "Average of 5 rounds")}
        </p>
        {isNewBest && (
          <p style={{ fontSize: "14px", color: "#22c55e", fontWeight: 700, marginBottom: "16px" }}>
            {l("Neuer persönlicher Rekord!", "New personal best!")}
          </p>
        )}

        {/* Individual times */}
        <div style={{ display: "flex", justifyContent: "center", gap: "16px", marginBottom: "24px", flexWrap: "wrap" }}>
          {demoTimes.map((t, i) => (
            <div key={i} style={{ textAlign: "center" }}>
              <span style={{ fontSize: "11px", color: "#4a5a6a", display: "block" }}>{l("Runde", "Round")} {i + 1}</span>
              <span style={{ fontSize: "20px", fontWeight: 700, color: timeColor(t), fontFamily: "var(--font-barlow-condensed)" }}>{t}ms</span>
            </div>
          ))}
        </div>

        {bestAvg !== null && !isNewBest && (
          <p style={{ fontSize: "13px", color: "#6b8aaa", marginBottom: "20px" }}>
            {l("Persönlicher Rekord", "Personal Best")}: {bestAvg}ms
          </p>
        )}

        <button
          onClick={() => { setGameState("ready"); setDemoTimes([]); setIsNewBest(false); }}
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

// ── Page export with Suspense ────────────────────────────────────────────────
export default function ReactionTimePage() {
  return (
    <Suspense
      fallback={
        <div style={{ display: "flex", justifyContent: "center", padding: "100px 0" }}>
          <div style={{ width: "32px", height: "32px", border: "3px solid #1e3a5f", borderTopColor: "#00c8ff", borderRadius: "50%", animation: "rtSpin 0.6s linear infinite" }} />
          <style>{`@keyframes rtSpin { to { transform: rotate(360deg) } }`}</style>
        </div>
      }
    >
      <GameLayout gameId="reaction-time" gameName="Reaction Time">
        {(props) => <ReactionTimeContent {...props} />}
      </GameLayout>
    </Suspense>
  );
}
