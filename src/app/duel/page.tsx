"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { useAuth } from "@/context/auth-context";
import { useLang } from "@/context/language-context";
import { useAuthModal } from "@/context/auth-modal-context";

// ── Types ────────────────────────────────────────────────────────────────────
type DuelState =
  | "wager"
  | "matchmaking"
  | "countdown"
  | "playing"
  | "gameover";

interface OpponentProgress {
  words_completed: number;
  wpm: number;
}

interface GameEndData {
  winner: "player1" | "player2" | "draw";
  your_score: number;
  opponent_score: number;
  your_wpm: number;
  opponent_wpm: number;
  winnings: string;
}

// ── Constants ────────────────────────────────────────────────────────────────
const WAGER_OPTIONS = [
  { cents: 100, label: "1€" },
  { cents: 200, label: "2€" },
  { cents: 500, label: "5€" },
  { cents: 1000, label: "10€" },
  { cents: 2500, label: "25€" },
  { cents: 5000, label: "50€" },
];

const TOKEN_KEY = "skillomat_access_token";

function getWsUrl(): string {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
  return apiUrl.replace(/^http/, "ws");
}

// ── Confetti ─────────────────────────────────────────────────────────────────
function Confetti() {
  const colors = ["#00c8ff", "#22c55e", "#ffd700", "#ef4444", "#8b5cf6"];
  const particles = Array.from({ length: 40 }, (_, i) => ({
    id: i,
    color: colors[i % colors.length],
    left: Math.random() * 100,
    delay: Math.random() * 2,
    size: 6 + Math.random() * 8,
    drift: (Math.random() - 0.5) * 200,
  }));

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 9999,
        overflow: "hidden",
      }}
    >
      <style>{`
        @keyframes duelConfettiFall {
          0% { transform: translateY(-20px) translateX(0) rotate(0deg); opacity: 1; }
          100% { transform: translateY(100vh) translateX(var(--drift)) rotate(720deg); opacity: 0; }
        }
      `}</style>
      {particles.map((p) => (
        <div
          key={p.id}
          style={{
            position: "absolute",
            top: "-10px",
            left: `${p.left}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            background: p.color,
            borderRadius: p.id % 3 === 0 ? "50%" : "2px",
            animation: `duelConfettiFall 3s ease-in ${p.delay}s forwards`,
            ...({ "--drift": `${p.drift}px` } as React.CSSProperties),
          }}
        />
      ))}
    </div>
  );
}

// ── Main Component ───────────────────────────────────────────────────────────
export default function DuelPage() {
  const { user, loading: authLoading } = useAuth();
  const { lang } = useLang();
  const { openModal } = useAuthModal();

  const l = useCallback(
    (de: string, en: string) => (lang === "de" ? de : en),
    [lang]
  );

  // ── State ────────────────────────────────────────────────────────────────
  const [duelState, setDuelState] = useState<DuelState>("wager");
  const [selectedWager, setSelectedWager] = useState(500); // cents
  const [opponentName, setOpponentName] = useState("");
  const [countdownValue, setCountdownValue] = useState(5);
  const [words, setWords] = useState<string[]>([]);
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [typedChars, setTypedChars] = useState("");
  const [wordsCompleted, setWordsCompleted] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [liveWpm, setLiveWpm] = useState(0);
  const [opponentProgress, setOpponentProgress] = useState<OpponentProgress>({
    words_completed: 0,
    wpm: 0,
  });
  const [gameEndData, setGameEndData] = useState<GameEndData | null>(null);
  const [wsError, setWsError] = useState("");
  const [opponentDisconnected, setOpponentDisconnected] = useState(false);

  // Refs
  const wsRef = useRef<WebSocket | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const wpmTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const heartbeatRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef(0);
  const correctCharsRef = useRef(0);
  const wordDisplayRef = useRef<HTMLDivElement>(null);
  const activeWordRef = useRef<HTMLSpanElement>(null);
  const matchIdRef = useRef("");

  // ── Cleanup ──────────────────────────────────────────────────────────────
  const cleanupTimers = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (wpmTimerRef.current) {
      clearInterval(wpmTimerRef.current);
      wpmTimerRef.current = null;
    }
    if (heartbeatRef.current) {
      clearInterval(heartbeatRef.current);
      heartbeatRef.current = null;
    }
  }, []);

  const cleanupWs = useCallback(() => {
    cleanupTimers();
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
  }, [cleanupTimers]);

  useEffect(() => {
    return () => {
      cleanupWs();
    };
  }, [cleanupWs]);

  // ── Scroll active word into view ─────────────────────────────────────────
  useEffect(() => {
    if (
      duelState === "playing" &&
      wordDisplayRef.current &&
      activeWordRef.current
    ) {
      const container = wordDisplayRef.current;
      const el = activeWordRef.current;
      const elTop = el.offsetTop - container.offsetTop;
      const elHeight = el.offsetHeight;
      const containerHeight = container.clientHeight;
      const scrollTarget = elTop - containerHeight / 2 + elHeight / 2;
      container.scrollTop = Math.max(0, scrollTarget);
    }
  }, [currentWordIndex, duelState]);

  // ── WS Send helper ──────────────────────────────────────────────────────
  const wsSend = useCallback((msg: Record<string, unknown>) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(msg));
    }
  }, []);

  // ── Start local timers when game starts ──────────────────────────────────
  const startLocalGame = useCallback(
    (gameWords: string[], duration: number) => {
      setWords(gameWords);
      setCurrentWordIndex(0);
      setTypedChars("");
      setWordsCompleted(0);
      setTimeLeft(duration);
      setLiveWpm(0);
      correctCharsRef.current = 0;
      startTimeRef.current = Date.now();
      setOpponentProgress({ words_completed: 0, wpm: 0 });
      setDuelState("playing");

      setTimeout(() => inputRef.current?.focus(), 50);

      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) return 0;
          return prev - 1;
        });
      }, 1000);

      wpmTimerRef.current = setInterval(() => {
        const elapsed = (Date.now() - startTimeRef.current) / 60000;
        if (elapsed > 0) {
          setLiveWpm(
            Math.round(correctCharsRef.current / 5 / elapsed)
          );
        }
      }, 1000);
    },
    []
  );

  // ── End game when timer hits 0 ───────────────────────────────────────────
  useEffect(() => {
    if (duelState === "playing" && timeLeft === 0) {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      if (wpmTimerRef.current) {
        clearInterval(wpmTimerRef.current);
        wpmTimerRef.current = null;
      }
      // Server will send game_end
    }
  }, [timeLeft, duelState]);

  // ── Connect WebSocket ────────────────────────────────────────────────────
  const connectAndQueue = useCallback(
    (wagerCents: number) => {
      const token = localStorage.getItem(TOKEN_KEY);
      if (!token) return;

      setWsError("");
      setOpponentDisconnected(false);

      const wsUrl = `${getWsUrl()}/api/ws/game?token=${token}`;
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        wsSend({ type: "join_queue", wager: wagerCents });
        setDuelState("matchmaking");

        // Heartbeat every 30s
        heartbeatRef.current = setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: "heartbeat" }));
          }
        }, 30000);
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          handleWsMessage(msg);
        } catch {
          // ignore parse errors
        }
      };

      ws.onerror = () => {
        setWsError(
          l(
            "Verbindungsfehler. Bitte versuche es erneut.",
            "Connection error. Please try again."
          )
        );
        cleanupTimers();
        setDuelState("wager");
      };

      ws.onclose = () => {
        if (heartbeatRef.current) {
          clearInterval(heartbeatRef.current);
          heartbeatRef.current = null;
        }
      };
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [l, cleanupTimers]
  );

  // ── Handle WS messages ──────────────────────────────────────────────────
  // We use a ref-based approach to avoid stale closures with the message handler
  const handleWsMessage = useCallback(
    (msg: Record<string, unknown>) => {
      switch (msg.type) {
        case "queue_joined":
          // Already in matchmaking state
          break;

        case "match_found":
          matchIdRef.current = msg.match_id as string;
          setOpponentName(msg.opponent as string);
          setCountdownValue(msg.countdown as number);
          setDuelState("countdown");
          break;

        case "countdown":
          setCountdownValue(msg.seconds as number);
          break;

        case "game_start":
          startLocalGame(
            msg.words as string[],
            (msg.duration as number) || 60
          );
          break;

        case "opponent_progress":
          setOpponentProgress({
            words_completed: msg.words_completed as number,
            wpm: msg.wpm as number,
          });
          break;

        case "game_end":
          cleanupTimers();
          setGameEndData(msg as unknown as GameEndData);
          setDuelState("gameover");
          break;

        case "opponent_disconnected":
          setOpponentDisconnected(true);
          break;

        case "opponent_reconnected":
          setOpponentDisconnected(false);
          break;

        case "forfeit_win":
          cleanupTimers();
          setGameEndData({
            winner: "player1",
            your_score: 0,
            opponent_score: 0,
            your_wpm: liveWpm,
            opponent_wpm: 0,
            winnings: ((selectedWager / 100) * 1.9).toFixed(2),
          });
          setDuelState("gameover");
          break;

        case "error":
          setWsError(msg.message as string);
          cleanupTimers();
          setDuelState("wager");
          break;
      }
    },
    [startLocalGame, cleanupTimers, liveWpm, selectedWager]
  );

  // Update the onmessage handler when handleWsMessage changes
  useEffect(() => {
    if (wsRef.current) {
      wsRef.current.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          handleWsMessage(msg);
        } catch {
          // ignore
        }
      };
    }
  }, [handleWsMessage]);

  // ── Input handlers ──────────────────────────────────────────────────────
  const handleInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (duelState !== "playing") return;
      setTypedChars(e.target.value);
    },
    [duelState]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (duelState !== "playing") return;
      if (e.key === " ") {
        e.preventDefault();
        if (typedChars.length === 0) return;

        const currentWord = words[currentWordIndex];
        const isExact = typedChars === currentWord;

        if (isExact) {
          correctCharsRef.current += currentWord.length + 1;
        } else {
          // count correct chars
          let correct = 0;
          const maxLen = Math.max(typedChars.length, currentWord.length);
          for (let i = 0; i < maxLen; i++) {
            if (
              i < typedChars.length &&
              i < currentWord.length &&
              typedChars[i] === currentWord[i]
            ) {
              correct++;
            }
          }
          correctCharsRef.current += correct;
        }

        const newWordsCompleted = wordsCompleted + 1;
        setWordsCompleted(newWordsCompleted);
        setTypedChars("");

        // Send to server
        wsSend({
          type: "word_completed",
          word: currentWord,
          index: currentWordIndex,
        });

        if (currentWordIndex + 1 < words.length) {
          setCurrentWordIndex((p) => p + 1);
        }
      }
    },
    [duelState, words, currentWordIndex, typedChars, wordsCompleted, wsSend]
  );

  // ── Cancel matchmaking ──────────────────────────────────────────────────
  const cancelMatchmaking = useCallback(() => {
    wsSend({ type: "leave_queue" });
    cleanupWs();
    setDuelState("wager");
  }, [wsSend, cleanupWs]);

  // ── Find opponent ───────────────────────────────────────────────────────
  const findOpponent = useCallback(() => {
    if (!user) {
      openModal("login");
      return;
    }
    connectAndQueue(selectedWager);
  }, [user, openModal, selectedWager, connectAndQueue]);

  // ── Play again ──────────────────────────────────────────────────────────
  const playAgain = useCallback(() => {
    cleanupWs();
    setGameEndData(null);
    setOpponentName("");
    setOpponentDisconnected(false);
    setWsError("");
    setDuelState("wager");
  }, [cleanupWs]);

  // ── Determine win/loss ──────────────────────────────────────────────────
  const getResult = (): "won" | "lost" | "draw" => {
    if (!gameEndData) return "draw";
    if (gameEndData.winner === "draw") return "draw";
    // "player1" means "you" based on the spec
    if (gameEndData.winner === "player1") return "won";
    return "lost";
  };

  // ── Auth gate ───────────────────────────────────────────────────────────
  if (authLoading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "#0e1e35",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            width: "40px",
            height: "40px",
            border: "3px solid #1e3a5f",
            borderTopColor: "#00c8ff",
            borderRadius: "50%",
            animation: "duelSpin 0.6s linear infinite",
          }}
        />
        <style>{`@keyframes duelSpin { to { transform: rotate(360deg) } }`}</style>
      </div>
    );
  }

  if (!user) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "#0e1e35",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px",
        }}
      >
        <div
          style={{
            background: "#0a1628",
            border: "1px solid #1e3a5f",
            borderRadius: "20px",
            padding: "48px 40px",
            textAlign: "center",
            maxWidth: "400px",
            width: "100%",
          }}
        >
          <svg
            width="48"
            height="48"
            fill="none"
            stroke="#00c8ff"
            viewBox="0 0 24 24"
            strokeWidth="1.5"
            style={{ marginBottom: "16px" }}
          >
            <path d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4-4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M22 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
          </svg>
          <h2
            style={{
              fontSize: "24px",
              fontWeight: 900,
              color: "#fff",
              fontFamily: "var(--font-barlow-condensed)",
              marginBottom: "12px",
            }}
          >
            {l("Anmeldung erforderlich", "Login Required")}
          </h2>
          <p
            style={{
              fontSize: "14px",
              color: "#6b8aaa",
              marginBottom: "24px",
              lineHeight: 1.6,
            }}
          >
            {l(
              "Du musst eingeloggt sein, um ein PvP-Duell zu spielen.",
              "You must be logged in to play a PvP duel."
            )}
          </p>
          <button
            onClick={() => openModal("login")}
            style={{
              padding: "14px 40px",
              background: "#00c8ff",
              color: "#000",
              border: "none",
              borderRadius: "14px",
              fontSize: "16px",
              fontWeight: 800,
              cursor: "pointer",
              fontFamily: "var(--font-barlow-condensed)",
              marginBottom: "12px",
              width: "100%",
            }}
          >
            {l("Einloggen", "Log In")}
          </button>
          <Link
            href="/"
            style={{
              fontSize: "14px",
              color: "#6b8aaa",
              textDecoration: "none",
            }}
          >
            {l("Zurück zur Startseite", "Back to Home")}
          </Link>
        </div>
      </div>
    );
  }

  // ── WAGER SELECTION ────────────────────────────────────────────────────
  if (duelState === "wager") {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "#0e1e35",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px",
        }}
      >
        <style>{`@keyframes duelSpin { to { transform: rotate(360deg) } }`}</style>
        <div
          style={{
            background: "#0a1628",
            border: "1px solid #1e3a5f",
            borderRadius: "20px",
            padding: "40px 36px",
            maxWidth: "460px",
            width: "100%",
          }}
        >
          {/* Back button */}
          <Link
            href="/"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              color: "#6b8aaa",
              textDecoration: "none",
              fontSize: "14px",
              marginBottom: "24px",
            }}
          >
            <svg
              width="16"
              height="16"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              strokeWidth="2"
            >
              <path d="M15 19l-7-7 7-7" />
            </svg>
            {l("Zurück", "Back")}
          </Link>

          {/* Title */}
          <div style={{ textAlign: "center", marginBottom: "28px" }}>
            <div
              style={{
                fontSize: "14px",
                color: "#00c8ff",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "3px",
                marginBottom: "8px",
              }}
            >
              PVP
            </div>
            <h1
              style={{
                fontSize: "36px",
                fontWeight: 900,
                color: "#fff",
                fontFamily: "var(--font-barlow-condensed)",
                margin: 0,
              }}
            >
              1 vs. 1 Duell
            </h1>
          </div>

          {/* Balance */}
          <div
            style={{
              background: "rgba(0,200,255,0.06)",
              border: "1px solid rgba(0,200,255,0.15)",
              borderRadius: "12px",
              padding: "14px 20px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "28px",
            }}
          >
            <span style={{ fontSize: "13px", color: "#6b8aaa" }}>
              {l("Guthaben", "Balance")}
            </span>
            <span
              style={{ fontSize: "18px", fontWeight: 800, color: "#00c8ff" }}
            >
              {user.balance.toFixed(2)}&#8364;
            </span>
          </div>

          {/* Wager label */}
          <p
            style={{
              fontSize: "12px",
              color: "#6b8aaa",
              textTransform: "uppercase",
              letterSpacing: "1.5px",
              fontWeight: 700,
              marginBottom: "14px",
            }}
          >
            {l("Einsatz wählen", "Select Wager")}
          </p>

          {/* Wager buttons */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: "10px",
              marginBottom: "28px",
            }}
          >
            {WAGER_OPTIONS.map((opt) => (
              <button
                key={opt.cents}
                onClick={() => setSelectedWager(opt.cents)}
                style={{
                  padding: "16px 0",
                  borderRadius: "12px",
                  fontSize: "18px",
                  fontWeight: 800,
                  fontFamily: "var(--font-barlow-condensed)",
                  border:
                    selectedWager === opt.cents
                      ? "2px solid #00c8ff"
                      : "2px solid #1e3a5f",
                  background:
                    selectedWager === opt.cents
                      ? "rgba(0,200,255,0.12)"
                      : "transparent",
                  color:
                    selectedWager === opt.cents ? "#00c8ff" : "#6b8aaa",
                  cursor: "pointer",
                  transition: "all 0.15s",
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Potential win info */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "8px",
            }}
          >
            <span style={{ fontSize: "13px", color: "#6b8aaa" }}>
              {l("Einsatz", "Wager")}
            </span>
            <span style={{ fontSize: "15px", fontWeight: 700, color: "#fff" }}>
              {(selectedWager / 100).toFixed(2)}&#8364;
            </span>
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "8px",
            }}
          >
            <span style={{ fontSize: "13px", color: "#6b8aaa" }}>
              {l("Gebühr (5%)", "Fee (5%)")}
            </span>
            <span style={{ fontSize: "13px", color: "#ef4444" }}>
              -{((selectedWager / 100) * 0.05).toFixed(2)}&#8364;
            </span>
          </div>
          <div
            style={{
              height: "1px",
              background: "#1e3a5f",
              margin: "12px 0",
            }}
          />
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "28px",
            }}
          >
            <span
              style={{
                fontSize: "13px",
                color: "#6b8aaa",
                fontWeight: 600,
              }}
            >
              {l("Möglicher Gewinn", "Potential Win")}
            </span>
            <span
              style={{
                fontSize: "24px",
                fontWeight: 900,
                color: "#22c55e",
                fontFamily: "var(--font-barlow-condensed)",
              }}
            >
              {((selectedWager / 100) * 1.9).toFixed(2)}&#8364;
            </span>
          </div>

          {/* Error message */}
          {wsError && (
            <div
              style={{
                background: "rgba(239,68,68,0.1)",
                border: "1px solid rgba(239,68,68,0.3)",
                borderRadius: "10px",
                padding: "12px 16px",
                marginBottom: "16px",
                fontSize: "13px",
                color: "#ef4444",
                textAlign: "center",
              }}
            >
              {wsError}
            </div>
          )}

          {/* Find opponent button */}
          <button
            onClick={findOpponent}
            style={{
              width: "100%",
              padding: "18px",
              background: "#00c8ff",
              color: "#000",
              border: "none",
              borderRadius: "14px",
              fontSize: "18px",
              fontWeight: 900,
              cursor: "pointer",
              letterSpacing: "1px",
              fontFamily: "var(--font-barlow-condensed)",
              transition: "transform 0.1s",
            }}
            onMouseDown={(e) => {
              e.currentTarget.style.transform = "scale(0.97)";
            }}
            onMouseUp={(e) => {
              e.currentTarget.style.transform = "scale(1)";
            }}
          >
            {l("GEGNER SUCHEN", "FIND OPPONENT")}
          </button>
        </div>
      </div>
    );
  }

  // ── MATCHMAKING ────────────────────────────────────────────────────────
  if (duelState === "matchmaking") {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "#0e1e35",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px",
        }}
      >
        <style>{`
          @keyframes duelSpin { to { transform: rotate(360deg) } }
          @keyframes duelPulse {
            0%, 100% { transform: scale(1); opacity: 0.4; }
            50% { transform: scale(1.3); opacity: 0.1; }
          }
          @keyframes duelRadar {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
        <div style={{ textAlign: "center", maxWidth: "400px" }}>
          {/* Animated radar */}
          <div
            style={{
              position: "relative",
              width: "120px",
              height: "120px",
              margin: "0 auto 32px",
            }}
          >
            {/* Pulse rings */}
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                style={{
                  position: "absolute",
                  inset: 0,
                  border: "2px solid #00c8ff",
                  borderRadius: "50%",
                  animation: `duelPulse 2s ease-in-out ${i * 0.6}s infinite`,
                }}
              />
            ))}
            {/* Center dot */}
            <div
              style={{
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                width: "16px",
                height: "16px",
                background: "#00c8ff",
                borderRadius: "50%",
                boxShadow: "0 0 20px rgba(0,200,255,0.5)",
              }}
            />
            {/* Radar sweep */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                animation: "duelRadar 2s linear infinite",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  width: "50%",
                  height: "2px",
                  background:
                    "linear-gradient(to right, #00c8ff, transparent)",
                  transformOrigin: "left center",
                }}
              />
            </div>
          </div>

          <h2
            style={{
              fontSize: "24px",
              fontWeight: 900,
              color: "#fff",
              fontFamily: "var(--font-barlow-condensed)",
              marginBottom: "12px",
            }}
          >
            {l("Suche nach Gegnern...", "Searching for opponents...")}
          </h2>
          <p
            style={{
              fontSize: "14px",
              color: "#6b8aaa",
              marginBottom: "8px",
            }}
          >
            {l("Einsatz", "Wager")}:{" "}
            <span style={{ color: "#00c8ff", fontWeight: 700 }}>
              {(selectedWager / 100).toFixed(2)}&#8364;
            </span>
          </p>
          <p
            style={{
              fontSize: "13px",
              color: "#4a6a8a",
              marginBottom: "32px",
            }}
          >
            {l(
              "Du wirst automatisch mit einem Gegner auf deinem Einsatzniveau verbunden.",
              "You will be automatically matched with an opponent at your wager level."
            )}
          </p>

          <button
            onClick={cancelMatchmaking}
            style={{
              padding: "14px 40px",
              background: "transparent",
              color: "#ef4444",
              border: "2px solid rgba(239,68,68,0.3)",
              borderRadius: "14px",
              fontSize: "15px",
              fontWeight: 700,
              cursor: "pointer",
              fontFamily: "var(--font-barlow-condensed)",
              transition: "all 0.15s",
            }}
          >
            {l("ABBRECHEN", "CANCEL")}
          </button>
        </div>
      </div>
    );
  }

  // ── COUNTDOWN ──────────────────────────────────────────────────────────
  if (duelState === "countdown") {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "#0e1e35",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px",
        }}
      >
        <style>{`
          @keyframes duelCountPop {
            0% { transform: scale(0.5); opacity: 0; }
            50% { transform: scale(1.2); }
            100% { transform: scale(1); opacity: 1; }
          }
        `}</style>
        <div style={{ textAlign: "center" }}>
          {/* Match found */}
          <div
            style={{
              fontSize: "14px",
              color: "#22c55e",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "3px",
              marginBottom: "12px",
            }}
          >
            {l("GEGNER GEFUNDEN", "MATCH FOUND")}
          </div>

          {/* VS Display */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "24px",
              marginBottom: "32px",
            }}
          >
            <div style={{ textAlign: "center" }}>
              <div
                style={{
                  width: "56px",
                  height: "56px",
                  borderRadius: "50%",
                  background: "rgba(0,200,255,0.15)",
                  border: "2px solid #00c8ff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto 8px",
                  fontSize: "20px",
                  fontWeight: 900,
                  color: "#00c8ff",
                  fontFamily: "var(--font-barlow-condensed)",
                }}
              >
                {user.username[0].toUpperCase()}
              </div>
              <div
                style={{
                  fontSize: "14px",
                  fontWeight: 700,
                  color: "#fff",
                }}
              >
                {user.username}
              </div>
              <div
                style={{ fontSize: "11px", color: "#6b8aaa" }}
              >
                {l("Du", "You")}
              </div>
            </div>

            <div
              style={{
                fontSize: "28px",
                fontWeight: 900,
                color: "#ef4444",
                fontFamily: "var(--font-barlow-condensed)",
              }}
            >
              VS
            </div>

            <div style={{ textAlign: "center" }}>
              <div
                style={{
                  width: "56px",
                  height: "56px",
                  borderRadius: "50%",
                  background: "rgba(239,68,68,0.15)",
                  border: "2px solid #ef4444",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto 8px",
                  fontSize: "20px",
                  fontWeight: 900,
                  color: "#ef4444",
                  fontFamily: "var(--font-barlow-condensed)",
                }}
              >
                {opponentName[0]?.toUpperCase() || "?"}
              </div>
              <div
                style={{
                  fontSize: "14px",
                  fontWeight: 700,
                  color: "#fff",
                }}
              >
                {opponentName}
              </div>
              <div
                style={{ fontSize: "11px", color: "#6b8aaa" }}
              >
                {l("Gegner", "Opponent")}
              </div>
            </div>
          </div>

          {/* Wager info */}
          <div
            style={{
              fontSize: "14px",
              color: "#6b8aaa",
              marginBottom: "32px",
            }}
          >
            {l("Einsatz", "Wager")}:{" "}
            <span style={{ color: "#00c8ff", fontWeight: 700 }}>
              {(selectedWager / 100).toFixed(2)}&#8364;
            </span>
          </div>

          {/* Countdown number */}
          <div
            key={countdownValue}
            style={{
              fontSize: "96px",
              fontWeight: 900,
              color: "#fff",
              fontFamily: "var(--font-barlow-condensed)",
              lineHeight: 1,
              marginBottom: "16px",
              animation: "duelCountPop 0.5s ease-out",
            }}
          >
            {countdownValue}
          </div>

          <p
            style={{
              fontSize: "16px",
              color: "#00c8ff",
              fontWeight: 700,
            }}
          >
            {l("Schreib so schnell du kannst!", "Type as fast as you can!")}
          </p>
        </div>
      </div>
    );
  }

  // ── PLAYING ────────────────────────────────────────────────────────────
  if (duelState === "playing") {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "#0e1e35",
          display: "flex",
          flexDirection: "column",
          padding: "0",
        }}
      >
        <style>{`
          @keyframes duelSpin { to { transform: rotate(360deg) } }
          @keyframes duelTimerPulse {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.05); }
          }
        `}</style>

        {/* Opponent disconnected banner */}
        {opponentDisconnected && (
          <div
            style={{
              background: "rgba(239,68,68,0.15)",
              borderBottom: "1px solid rgba(239,68,68,0.3)",
              padding: "8px 16px",
              textAlign: "center",
              fontSize: "13px",
              color: "#ef4444",
              fontWeight: 600,
            }}
          >
            {l(
              "Gegner hat die Verbindung verloren...",
              "Opponent disconnected..."
            )}
          </div>
        )}

        {/* Score bar */}
        <div
          style={{
            background: "#0a1628",
            borderBottom: "1px solid #1e3a5f",
            padding: "12px 20px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          {/* Your side */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "16px",
            }}
          >
            <div
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "50%",
                background: "rgba(0,200,255,0.15)",
                border: "2px solid #00c8ff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "14px",
                fontWeight: 900,
                color: "#00c8ff",
                fontFamily: "var(--font-barlow-condensed)",
                flexShrink: 0,
              }}
            >
              {user.username[0].toUpperCase()}
            </div>
            <div>
              <div
                style={{
                  fontSize: "13px",
                  fontWeight: 700,
                  color: "#fff",
                }}
              >
                {user.username}
              </div>
              <div style={{ display: "flex", gap: "12px" }}>
                <span
                  style={{
                    fontSize: "12px",
                    color: "#00c8ff",
                    fontWeight: 700,
                  }}
                >
                  {liveWpm} WPM
                </span>
                <span
                  style={{
                    fontSize: "12px",
                    color: "#6b8aaa",
                  }}
                >
                  {wordsCompleted} {l("Wörter", "words")}
                </span>
              </div>
            </div>
          </div>

          {/* Timer */}
          <div
            style={{
              textAlign: "center",
              animation:
                timeLeft <= 10 ? "duelTimerPulse 1s ease-in-out infinite" : "none",
            }}
          >
            <div
              style={{
                fontSize: "36px",
                fontWeight: 900,
                fontFamily: "var(--font-barlow-condensed)",
                color: timeLeft <= 10 ? "#ef4444" : "#fff",
                lineHeight: 1,
                transition: "color 0.3s",
                minWidth: "60px",
              }}
            >
              {timeLeft}
            </div>
            <div
              style={{
                fontSize: "10px",
                color: "#6b8aaa",
                textTransform: "uppercase",
                letterSpacing: "1px",
                fontWeight: 600,
              }}
            >
              {l("Zeit", "Time")}
            </div>
          </div>

          {/* Opponent side */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "16px",
              flexDirection: "row-reverse",
            }}
          >
            <div
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "50%",
                background: "rgba(239,68,68,0.15)",
                border: "2px solid #ef4444",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "14px",
                fontWeight: 900,
                color: "#ef4444",
                fontFamily: "var(--font-barlow-condensed)",
                flexShrink: 0,
                opacity: opponentDisconnected ? 0.4 : 1,
              }}
            >
              {opponentName[0]?.toUpperCase() || "?"}
            </div>
            <div style={{ textAlign: "right" }}>
              <div
                style={{
                  fontSize: "13px",
                  fontWeight: 700,
                  color: "#fff",
                  opacity: opponentDisconnected ? 0.4 : 1,
                }}
              >
                {opponentName}
              </div>
              <div style={{ display: "flex", gap: "12px", justifyContent: "flex-end" }}>
                <span
                  style={{
                    fontSize: "12px",
                    color: "#ef4444",
                    fontWeight: 700,
                  }}
                >
                  {opponentProgress.wpm} WPM
                </span>
                <span
                  style={{
                    fontSize: "12px",
                    color: "#6b8aaa",
                  }}
                >
                  {opponentProgress.words_completed} {l("Wörter", "words")}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Game area */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            padding: "20px",
            maxWidth: "800px",
            width: "100%",
            margin: "0 auto",
            gap: "16px",
            boxSizing: "border-box",
          }}
        >
          {/* Word display */}
          <div
            ref={wordDisplayRef}
            style={{
              lineHeight: "2.4",
              fontSize: "18px",
              fontFamily: "'Courier New', Courier, monospace",
              maxHeight: "200px",
              overflow: "hidden",
              padding: "16px 20px",
              background: "rgba(0,0,0,0.3)",
              borderRadius: "14px",
              border: "1px solid #1e3a5f",
              scrollbarWidth: "thin",
              scrollbarColor: "#1e3a5f transparent",
              flex: "1 1 auto",
            }}
          >
            {words.map((word, wordIdx) => {
              const isCurrent = wordIdx === currentWordIndex;
              const isCompleted = wordIdx < currentWordIndex;

              if (isCurrent) {
                return (
                  <span
                    key={wordIdx}
                    ref={activeWordRef}
                    style={{
                      borderBottom: "2px solid #00c8ff",
                      paddingBottom: "2px",
                      marginRight: "10px",
                      display: "inline-block",
                    }}
                  >
                    {word.split("").map((char, ci) => {
                      let color = "#fff";
                      let bg = "transparent";
                      if (ci < typedChars.length) {
                        if (typedChars[ci] === char) {
                          color = "#22c55e";
                        } else {
                          color = "#fff";
                          bg = "rgba(239,68,68,0.4)";
                        }
                      }
                      return (
                        <span
                          key={ci}
                          style={{ color, background: bg, borderRadius: "2px" }}
                        >
                          {char}
                        </span>
                      );
                    })}
                    {typedChars.length > word.length && (
                      <span
                        style={{
                          color: "#fff",
                          background: "rgba(239,68,68,0.4)",
                          borderRadius: "2px",
                        }}
                      >
                        {typedChars.slice(word.length)}
                      </span>
                    )}
                  </span>
                );
              }

              return (
                <span
                  key={wordIdx}
                  style={{
                    color: isCompleted ? "#22c55e" : "#6b8aaa",
                    marginRight: "10px",
                    display: "inline-block",
                  }}
                >
                  {word}
                </span>
              );
            })}
          </div>

          {/* Input */}
          <input
            ref={inputRef}
            type="text"
            value={typedChars}
            onChange={handleInput}
            onKeyDown={handleKeyDown}
            autoFocus
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            placeholder={l("Tippe hier...", "Start typing...")}
            style={{
              width: "100%",
              padding: "18px 24px",
              fontSize: "20px",
              fontFamily: "'Courier New', Courier, monospace",
              background: "#111827",
              border: "2px solid #1e3a5f",
              borderRadius: "14px",
              color: "#fff",
              outline: "none",
              boxSizing: "border-box",
              caretColor: "#00c8ff",
            }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = "#00c8ff";
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = "#1e3a5f";
            }}
          />

          <p
            style={{
              textAlign: "center",
              fontSize: "12px",
              color: "#4a6a8a",
              margin: 0,
            }}
          >
            {l(
              "Drücke Leertaste nach jedem Wort",
              "Press Space after each word"
            )}
          </p>
        </div>
      </div>
    );
  }

  // ── GAME OVER ──────────────────────────────────────────────────────────
  const result = getResult();
  const resultColor =
    result === "won" ? "#22c55e" : result === "lost" ? "#ef4444" : "#6b8aaa";
  const resultText =
    result === "won"
      ? l("GEWONNEN!", "YOU WON!")
      : result === "lost"
        ? l("VERLOREN", "YOU LOST")
        : l("UNENTSCHIEDEN", "DRAW");

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0e1e35",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
      }}
    >
      <style>{`
        @keyframes duelResultPop {
          0% { transform: scale(0.3); opacity: 0; }
          60% { transform: scale(1.15); }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes duelWinningsSlide {
          0% { transform: translateY(20px); opacity: 0; }
          100% { transform: translateY(0); opacity: 1; }
        }
      `}</style>

      {result === "won" && <Confetti />}

      <div style={{ textAlign: "center", maxWidth: "440px", width: "100%" }}>
        {/* Result text */}
        <div
          style={{
            fontSize: "48px",
            fontWeight: 900,
            color: resultColor,
            fontFamily: "var(--font-barlow-condensed)",
            marginBottom: "8px",
            animation: "duelResultPop 0.6s ease-out",
          }}
        >
          {resultText}
        </div>

        {/* Winnings */}
        {result === "won" && gameEndData?.winnings && (
          <div
            style={{
              fontSize: "32px",
              fontWeight: 900,
              color: "#22c55e",
              fontFamily: "var(--font-barlow-condensed)",
              marginBottom: "24px",
              animation: "duelWinningsSlide 0.5s ease-out 0.3s both",
            }}
          >
            +{gameEndData.winnings}&#8364;
          </div>
        )}

        {result !== "won" && <div style={{ marginBottom: "24px" }} />}

        {/* VS comparison card */}
        <div
          style={{
            background: "#0a1628",
            border: "1px solid #1e3a5f",
            borderRadius: "16px",
            padding: "24px",
            marginBottom: "28px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "20px",
            }}
          >
            {/* Your stats */}
            <div style={{ textAlign: "center", flex: 1 }}>
              <div
                style={{
                  width: "44px",
                  height: "44px",
                  borderRadius: "50%",
                  background: "rgba(0,200,255,0.15)",
                  border: "2px solid #00c8ff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto 8px",
                  fontSize: "16px",
                  fontWeight: 900,
                  color: "#00c8ff",
                  fontFamily: "var(--font-barlow-condensed)",
                }}
              >
                {user.username[0].toUpperCase()}
              </div>
              <div
                style={{
                  fontSize: "13px",
                  fontWeight: 700,
                  color: "#fff",
                  marginBottom: "4px",
                }}
              >
                {user.username}
              </div>
              <div
                style={{
                  fontSize: "36px",
                  fontWeight: 900,
                  color: "#00c8ff",
                  fontFamily: "var(--font-barlow-condensed)",
                  lineHeight: 1,
                }}
              >
                {gameEndData?.your_wpm
                  ? Math.round(gameEndData.your_wpm)
                  : liveWpm}
              </div>
              <div
                style={{
                  fontSize: "12px",
                  color: "#6b8aaa",
                  fontWeight: 600,
                }}
              >
                WPM
              </div>
            </div>

            {/* VS */}
            <div
              style={{
                fontSize: "20px",
                fontWeight: 900,
                color: "#4a6a8a",
                fontFamily: "var(--font-barlow-condensed)",
                padding: "0 8px",
              }}
            >
              VS
            </div>

            {/* Opponent stats */}
            <div style={{ textAlign: "center", flex: 1 }}>
              <div
                style={{
                  width: "44px",
                  height: "44px",
                  borderRadius: "50%",
                  background: "rgba(239,68,68,0.15)",
                  border: "2px solid #ef4444",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto 8px",
                  fontSize: "16px",
                  fontWeight: 900,
                  color: "#ef4444",
                  fontFamily: "var(--font-barlow-condensed)",
                }}
              >
                {opponentName[0]?.toUpperCase() || "?"}
              </div>
              <div
                style={{
                  fontSize: "13px",
                  fontWeight: 700,
                  color: "#fff",
                  marginBottom: "4px",
                }}
              >
                {opponentName || l("Gegner", "Opponent")}
              </div>
              <div
                style={{
                  fontSize: "36px",
                  fontWeight: 900,
                  color: "#ef4444",
                  fontFamily: "var(--font-barlow-condensed)",
                  lineHeight: 1,
                }}
              >
                {gameEndData?.opponent_wpm
                  ? Math.round(gameEndData.opponent_wpm)
                  : 0}
              </div>
              <div
                style={{
                  fontSize: "12px",
                  color: "#6b8aaa",
                  fontWeight: 600,
                }}
              >
                WPM
              </div>
            </div>
          </div>

          {/* Score comparison */}
          {gameEndData && (
            <div
              style={{
                borderTop: "1px solid #1e3a5f",
                paddingTop: "16px",
                display: "flex",
                justifyContent: "space-around",
              }}
            >
              <div style={{ textAlign: "center" }}>
                <div
                  style={{
                    fontSize: "20px",
                    fontWeight: 800,
                    color: "#fff",
                    fontFamily: "var(--font-barlow-condensed)",
                  }}
                >
                  {gameEndData.your_score}
                </div>
                <div style={{ fontSize: "11px", color: "#6b8aaa" }}>
                  {l("Deine Wörter", "Your Words")}
                </div>
              </div>
              <div
                style={{
                  width: "1px",
                  background: "#1e3a5f",
                }}
              />
              <div style={{ textAlign: "center" }}>
                <div
                  style={{
                    fontSize: "20px",
                    fontWeight: 800,
                    color: "#fff",
                    fontFamily: "var(--font-barlow-condensed)",
                  }}
                >
                  {gameEndData.opponent_score}
                </div>
                <div style={{ fontSize: "11px", color: "#6b8aaa" }}>
                  {l("Gegner Wörter", "Opponent Words")}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Action buttons */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "12px",
          }}
        >
          <button
            onClick={playAgain}
            style={{
              padding: "16px",
              background: "#00c8ff",
              color: "#000",
              border: "none",
              borderRadius: "14px",
              fontSize: "16px",
              fontWeight: 900,
              cursor: "pointer",
              fontFamily: "var(--font-barlow-condensed)",
              letterSpacing: "1px",
              transition: "transform 0.1s",
            }}
            onMouseDown={(e) => {
              e.currentTarget.style.transform = "scale(0.97)";
            }}
            onMouseUp={(e) => {
              e.currentTarget.style.transform = "scale(1)";
            }}
          >
            {l("NOCHMAL SPIELEN", "PLAY AGAIN")}
          </button>
          <Link
            href="/"
            style={{
              padding: "14px",
              background: "transparent",
              color: "#6b8aaa",
              border: "1px solid #1e3a5f",
              borderRadius: "14px",
              fontSize: "14px",
              fontWeight: 700,
              textDecoration: "none",
              textAlign: "center",
              fontFamily: "var(--font-barlow-condensed)",
              display: "block",
            }}
          >
            {l("ZURÜCK", "BACK TO HOME")}
          </Link>
        </div>
      </div>
    </div>
  );
}
