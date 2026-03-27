"use client";

import { useState, useEffect, useRef, useCallback, Suspense } from "react";
import { GameLayout } from "@/components/games/game-layout";
import { SearchingScreen, CountdownScreen, WagerScreen, PvPResultScreen } from "@/components/games/matchmaking-states";
import { useLang } from "@/context/language-context";

// ── Constants ────────────────────────────────────────────────────────────────
const GAME_DURATION = 30;
const BEST_KEY = "color-match-best";
const TOTAL_QUESTIONS = 100;
const MIN_ANSWER_INTERVAL = 200; // ms

const COLORS = ["red", "blue", "green", "yellow"] as const;
type GameColor = (typeof COLORS)[number];

interface ColorQuestion {
  word: string;
  color: string;
}

const COLOR_LABELS: Record<string, Record<GameColor, string>> = {
  de: { red: "ROT", blue: "BLAU", green: "GRUN", yellow: "GELB" },
  en: { red: "RED", blue: "BLUE", green: "GREEN", yellow: "YELLOW" },
};

const COLOR_HEX: Record<GameColor, string> = {
  red: "#ef4444",
  blue: "#3b82f6",
  green: "#22c55e",
  yellow: "#eab308",
};

// ── Generate local questions (same algorithm as server) ─────────────────────
function generateQuestions(n: number): ColorQuestion[] {
  const questions: ColorQuestion[] = [];
  for (let i = 0; i < n; i++) {
    const wordIdx = Math.floor(Math.random() * COLORS.length);
    let colorIdx = wordIdx;
    while (colorIdx === wordIdx) {
      colorIdx = Math.floor(Math.random() * COLORS.length);
    }
    questions.push({ word: COLORS[wordIdx], color: COLORS[colorIdx] });
  }
  return questions;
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
        @keyframes cmConfettiFall {
          0% { transform: translateY(-20px) translateX(0) rotate(0deg); opacity: 1; }
          100% { transform: translateY(100vh) translateX(var(--cm-drift)) rotate(720deg); opacity: 0; }
        }
      `}</style>
      {particles.map((p) => (
        <div
          key={p.id}
          style={{
            position: "absolute", top: "-10px", left: `${p.left}%`,
            width: `${p.size}px`, height: `${p.size}px`,
            background: p.color, borderRadius: p.id % 3 === 0 ? "50%" : "2px",
            animation: `cmConfettiFall 3s ease-in ${p.delay}s forwards`,
            ...({ "--cm-drift": `${p.drift}px` } as React.CSSProperties),
          }}
        />
      ))}
    </div>
  );
}

// ── Main Game Component ──────────────────────────────────────────────────────
interface ColorMatchContentProps {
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

function ColorMatchContent(props: ColorMatchContentProps) {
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
  const [questions, setQuestions] = useState<ColorQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [totalAnswered, setTotalAnswered] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [flash, setFlash] = useState<"correct" | "wrong" | null>(null);
  const [opponentScore, setOpponentScore] = useState(0);

  // Demo mode state
  const [bestScore, setBestScore] = useState<number | null>(null);
  const [isNewBest, setIsNewBest] = useState(false);

  // PvP state
  const [pvpWager, setPvpWager] = useState(5);

  // Timing refs
  const lastAnswerTimeRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const gameStartTimeRef = useRef(0);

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
          const serverQuestions = msg.questions as ColorQuestion[] | undefined;
          if (serverQuestions && serverQuestions.length > 0) {
            setQuestions(serverQuestions);
          }
          break;
        }
        case "color_progress": {
          const correct = msg.correct as number;
          setOpponentScore(correct);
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
      // Game starts — timer is managed by server (30s), but we run a local countdown for display
      setGameState("playing");
      setCurrentIndex(0);
      setScore(0);
      setTotalAnswered(0);
      setOpponentScore(0);
      setTimeLeft(GAME_DURATION);
      gameStartTimeRef.current = Date.now();
      lastAnswerTimeRef.current = 0;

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
      setCurrentIndex(0);
      setTotalAnswered(0);
    }
  }, [matchState, gameMode]);

  // ── Start demo game ────────────────────────────────────────────────────
  const startDemoGame = useCallback(() => {
    const q = generateQuestions(TOTAL_QUESTIONS);
    setQuestions(q);
    setCurrentIndex(0);
    setScore(0);
    setTotalAnswered(0);
    setTimeLeft(GAME_DURATION);
    setIsNewBest(false);
    setGameState("playing");
    gameStartTimeRef.current = Date.now();
    lastAnswerTimeRef.current = 0;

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

  // ── Handle color button tap ────────────────────────────────────────────
  const handleAnswer = useCallback((answer: GameColor) => {
    if (gameState !== "playing") return;
    if (currentIndex >= questions.length) return;

    // Anti-cheat: minimum interval between answers
    const now = Date.now();
    if (lastAnswerTimeRef.current && now - lastAnswerTimeRef.current < MIN_ANSWER_INTERVAL) return;
    lastAnswerTimeRef.current = now;

    const question = questions[currentIndex];
    const isCorrect = answer === question.color;

    if (isCorrect) {
      setScore((prev) => prev + 1);
      setFlash("correct");
    } else {
      setFlash("wrong");
    }
    setTotalAnswered((prev) => prev + 1);

    // Send answer to server in PvP
    if (gameMode === "real" && sendMessage) {
      sendMessage({ type: "color_answer", index: currentIndex, answer });
    }

    setCurrentIndex((prev) => prev + 1);

    // Clear flash after brief moment
    setTimeout(() => setFlash(null), 150);
  }, [gameState, currentIndex, questions, gameMode, sendMessage]);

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

  const currentQuestion = questions[currentIndex] || null;
  const accuracy = totalAnswered > 0 ? Math.round((score / totalAnswered) * 100) : 0;
  const labels = COLOR_LABELS[lang] || COLOR_LABELS.en;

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
        <div style={{ width: "100px", height: "100px", borderRadius: "50%", background: "linear-gradient(135deg, #8b5cf6, #6d28d9)", margin: "0 auto 24px", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 40px rgba(139,92,246,0.3)" }}>
          <span style={{ fontSize: "32px", fontWeight: 900, color: "#3b82f6", fontFamily: "var(--font-barlow-condensed)" }}>ROT</span>
        </div>
        <h2 style={{ fontSize: "24px", fontWeight: 900, color: "#fff", fontFamily: "var(--font-barlow-condensed)", marginBottom: "12px" }}>
          Color Match
        </h2>
        <p style={{ fontSize: "14px", color: "#6b8aaa", maxWidth: "400px", margin: "0 auto 8px", lineHeight: 1.6 }}>
          {l("Tippe die FARBE des Textes, nicht das Wort! 30 Sekunden, so viele richtige Antworten wie moglich.", "Tap the COLOR of the text, not the word! 30 seconds, as many correct answers as possible.")}
        </p>
        <p style={{ fontSize: "12px", color: "#6b8aaa", marginBottom: "24px" }}>
          {l("Stroop-Test auf Speed", "Stroop test on speed")}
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
          @keyframes cmPulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.05); } }
          @keyframes cmPress { 0% { transform: scale(1); } 50% { transform: scale(0.93); } 100% { transform: scale(1); } }
        `}</style>

        {/* Header: Timer + Score */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
          {/* Timer */}
          <div style={{ textAlign: "center" }}>
            <p style={{ fontSize: "12px", color: "#4a5a6a", textTransform: "uppercase", marginBottom: "2px" }}>{l("Zeit", "Time")}</p>
            <p style={{
              fontSize: "36px", fontWeight: 900, fontFamily: "var(--font-barlow-condensed)",
              color: timeLeft <= 5 ? "#ef4444" : "#00c8ff",
              animation: timeLeft <= 5 ? "cmPulse 0.5s ease-in-out infinite" : "none",
            }}>
              {timeLeft}s
            </p>
          </div>

          {/* Score */}
          <div style={{ textAlign: "center" }}>
            <p style={{ fontSize: "12px", color: "#4a5a6a", textTransform: "uppercase", marginBottom: "2px" }}>{l("Punkte", "Score")}</p>
            <p style={{ fontSize: "36px", fontWeight: 900, fontFamily: "var(--font-barlow-condensed)", color: "#22c55e" }}>
              {score}
            </p>
          </div>

          {/* Opponent score (PvP) or accuracy (demo) */}
          <div style={{ textAlign: "center" }}>
            {isPvP ? (
              <>
                <p style={{ fontSize: "12px", color: "#4a5a6a", textTransform: "uppercase", marginBottom: "2px" }}>{opponentName || l("Gegner", "Opponent")}</p>
                <p style={{ fontSize: "36px", fontWeight: 900, fontFamily: "var(--font-barlow-condensed)", color: "#ef4444" }}>
                  {opponentScore}
                </p>
              </>
            ) : (
              <>
                <p style={{ fontSize: "12px", color: "#4a5a6a", textTransform: "uppercase", marginBottom: "2px" }}>{l("Genauigkeit", "Accuracy")}</p>
                <p style={{ fontSize: "36px", fontWeight: 900, fontFamily: "var(--font-barlow-condensed)", color: "#8aa4c0" }}>
                  {accuracy}%
                </p>
              </>
            )}
          </div>
        </div>

        {/* Question display */}
        <div style={{
          width: "100%", minHeight: "160px", display: "flex", alignItems: "center", justifyContent: "center",
          borderRadius: "16px", marginBottom: "20px", position: "relative",
          background: flash === "correct" ? "rgba(34,197,94,0.1)" : flash === "wrong" ? "rgba(239,68,68,0.1)" : "rgba(255,255,255,0.03)",
          border: flash === "correct" ? "2px solid rgba(34,197,94,0.3)" : flash === "wrong" ? "2px solid rgba(239,68,68,0.3)" : "2px solid #1e3a5f",
          transition: "all 0.1s",
        }}>
          {currentQuestion ? (
            <p style={{
              fontSize: "64px", fontWeight: 900, fontFamily: "var(--font-barlow-condensed)",
              color: COLOR_HEX[currentQuestion.color as GameColor],
              textTransform: "uppercase", letterSpacing: "2px",
              textShadow: `0 0 30px ${COLOR_HEX[currentQuestion.color as GameColor]}40`,
            }}>
              {(labels[currentQuestion.word as GameColor] || currentQuestion.word).toUpperCase()}
            </p>
          ) : (
            <p style={{ fontSize: "24px", color: "#6b8aaa" }}>
              {l("Fertig!", "Done!")}
            </p>
          )}
        </div>

        {/* Color buttons 2x2 grid */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
          {COLORS.map((color) => (
            <button
              key={color}
              onClick={() => handleAnswer(color)}
              style={{
                minHeight: "70px", borderRadius: "14px", fontSize: "18px", fontWeight: 800,
                fontFamily: "var(--font-barlow-condensed)", border: "none", cursor: "pointer",
                background: COLOR_HEX[color], color: "#fff", textTransform: "uppercase",
                letterSpacing: "1px", transition: "transform 0.1s",
                boxShadow: `0 4px 16px ${COLOR_HEX[color]}40`,
              }}
              onPointerDown={(e) => { (e.currentTarget as HTMLElement).style.transform = "scale(0.93)"; }}
              onPointerUp={(e) => { (e.currentTarget as HTMLElement).style.transform = "scale(1)"; }}
              onPointerLeave={(e) => { (e.currentTarget as HTMLElement).style.transform = "scale(1)"; }}
            >
              {labels[color]}
            </button>
          ))}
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
          onPlayAgain={() => { setGameState("ready"); setScore(0); setCurrentIndex(0); setTotalAnswered(0); }}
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

        <p style={{ fontSize: "56px", fontWeight: 900, color: "#22c55e", fontFamily: "var(--font-barlow-condensed)", marginBottom: "4px" }}>
          {score}
        </p>
        <p style={{ fontSize: "16px", color: "#6b8aaa", marginBottom: "4px" }}>
          {l("Richtige Antworten", "Correct Answers")}
        </p>

        <div style={{ display: "flex", justifyContent: "center", gap: "32px", marginBottom: "20px", marginTop: "16px" }}>
          <div style={{ textAlign: "center" }}>
            <p style={{ fontSize: "11px", color: "#4a5a6a", textTransform: "uppercase" }}>{l("Genauigkeit", "Accuracy")}</p>
            <p style={{ fontSize: "24px", fontWeight: 700, color: "#8aa4c0", fontFamily: "var(--font-barlow-condensed)" }}>{accuracy}%</p>
          </div>
          <div style={{ textAlign: "center" }}>
            <p style={{ fontSize: "11px", color: "#4a5a6a", textTransform: "uppercase" }}>{l("Beantwortet", "Answered")}</p>
            <p style={{ fontSize: "24px", fontWeight: 700, color: "#8aa4c0", fontFamily: "var(--font-barlow-condensed)" }}>{totalAnswered}</p>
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
          onClick={() => { setGameState("ready"); setScore(0); setCurrentIndex(0); setTotalAnswered(0); setIsNewBest(false); }}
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
export default function ColorMatchPage() {
  return (
    <Suspense
      fallback={
        <div style={{ display: "flex", justifyContent: "center", padding: "100px 0" }}>
          <div style={{ width: "32px", height: "32px", border: "3px solid #1e3a5f", borderTopColor: "#00c8ff", borderRadius: "50%", animation: "cmSpin 0.6s linear infinite" }} />
          <style>{`@keyframes cmSpin { to { transform: rotate(360deg) } }`}</style>
        </div>
      }
    >
      <GameLayout gameId="color-match" gameName="Color Match">
        {(props) => <ColorMatchContent {...props} />}
      </GameLayout>
    </Suspense>
  );
}
