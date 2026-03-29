"use client";

import {
  useState,
  useEffect,
  useRef,
  useCallback,
  useImperativeHandle,
  forwardRef,
} from "react";
import { useAuth } from "@/context/auth-context";
import { useLang } from "@/context/language-context";

// ── Types ──────────────────────────────────────────────────────────────────
export type MatchState =
  | "idle"
  | "searching"
  | "countdown"
  | "playing"
  | "ended";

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

export interface MatchmakingSidebarRef {
  sendWordCompleted: (word: string, index: number) => void;
  sendMessage: (msg: Record<string, unknown>) => void;
  startSearch: (wagerCents: number) => void;
  cancelSearch: () => void;
}

export interface MatchmakingSidebarProps {
  gameId: string;
  selectedBet: number;
  onMatchStateChange: (state: MatchState) => void;
  onMatchStart: (words: string[], matchId: string, opponent: string, duration: number) => void;
  onOpponentProgress: (wordsCompleted: number, wpm: number) => void;
  onGameEnd: (result: GameEndData) => void;
  onGameMessage?: (msg: Record<string, unknown>) => void;
  onError?: (message: string) => void;
}

// ── Constants ──────────────────────────────────────────────────────────────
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

// ── Confetti ───────────────────────────────────────────────────────────────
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
        @keyframes mmConfettiFall {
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
            animation: `mmConfettiFall 3s ease-in ${p.delay}s forwards`,
            ...({ "--drift": `${p.drift}px` } as React.CSSProperties),
          }}
        />
      ))}
    </div>
  );
}

// ── Component ──────────────────────────────────────────────────────────────
export const MatchmakingSidebar = forwardRef<
  MatchmakingSidebarRef,
  MatchmakingSidebarProps
>(function MatchmakingSidebar(
  {
    gameId,
    selectedBet,
    onMatchStateChange,
    onMatchStart,
    onOpponentProgress,
    onGameEnd,
    onGameMessage,
    onError,
  },
  ref
) {
  const { user } = useAuth();
  const { lang } = useLang();
  const l = useCallback(
    (de: string, en: string) => (lang === "de" ? de : en),
    [lang]
  );

  // ── State ──────────────────────────────────────────────────────────────
  const [matchState, setMatchState] = useState<MatchState>("idle");
  const [selectedWager, setSelectedWager] = useState(
    Math.round(selectedBet * 100)
  );
  const [opponentName, setOpponentName] = useState("");
  const [countdownValue, setCountdownValue] = useState(5);
  const [opponentProgress, setOpponentProgress] = useState<OpponentProgress>({
    words_completed: 0,
    wpm: 0,
  });
  const [gameEndData, setGameEndData] = useState<GameEndData | null>(null);
  const [wsError, setWsError] = useState("");
  const [opponentDisconnected, setOpponentDisconnected] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  // ── Refs ────────────────────────────────────────────────────────────────
  const wsRef = useRef<WebSocket | null>(null);
  const heartbeatRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const matchIdRef = useRef("");
  const liveWpmRef = useRef(0);

  // Keep callbacks in refs to avoid stale closures
  const onMatchStartRef = useRef(onMatchStart);
  const onOpponentProgressRef = useRef(onOpponentProgress);
  const onGameEndRef = useRef(onGameEnd);
  const onMatchStateChangeRef = useRef(onMatchStateChange);
  const onGameMessageRef = useRef(onGameMessage);
  const onErrorRef = useRef(onError);

  useEffect(() => {
    onMatchStartRef.current = onMatchStart;
  }, [onMatchStart]);
  useEffect(() => {
    onOpponentProgressRef.current = onOpponentProgress;
  }, [onOpponentProgress]);
  useEffect(() => {
    onGameEndRef.current = onGameEnd;
  }, [onGameEnd]);
  useEffect(() => {
    onMatchStateChangeRef.current = onMatchStateChange;
  }, [onMatchStateChange]);
  useEffect(() => {
    onGameMessageRef.current = onGameMessage;
  }, [onGameMessage]);
  useEffect(() => {
    onErrorRef.current = onError;
  }, [onError]);

  // Sync selectedBet prop to wager (convert euros to cents)
  useEffect(() => {
    if (matchState === "idle") {
      setSelectedWager(Math.round(selectedBet * 100));
    }
  }, [selectedBet, matchState]);

  // Notify parent of state changes
  useEffect(() => {
    onMatchStateChangeRef.current(matchState);
  }, [matchState]);

  // ── Expose sendWordCompleted and sendMessage to parent ──────────────
  useImperativeHandle(ref, () => ({
    sendWordCompleted(word: string, index: number) {
      wsSend({ type: "word_completed", word, index });
    },
    sendMessage(msg: Record<string, unknown>) {
      wsSend(msg);
    },
    startSearch(wagerCents: number) {
      connectAndQueue(wagerCents);
    },
    cancelSearch() {
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({ type: "leave_queue" }));
        wsRef.current.close();
      }
      wsRef.current = null;
      cleanupTimers();
      setMatchState("idle");
      onMatchStateChange("idle");
    },
  }));

  // ── Cleanup ────────────────────────────────────────────────────────────
  const cleanupTimers = useCallback(() => {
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

  // ── WS Send helper ────────────────────────────────────────────────────
  const wsSend = useCallback((msg: Record<string, unknown>) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(msg));
    }
  }, []);

  // ── Handle WS messages ────────────────────────────────────────────────
  const handleWsMessage = useCallback(
    (msg: Record<string, unknown>) => {
      switch (msg.type) {
        case "queue_joined":
          break;

        case "match_found":
          matchIdRef.current = msg.match_id as string;
          setOpponentName(msg.opponent as string);
          setCountdownValue(msg.countdown as number);
          setMatchState("countdown");
          // Pass opponent name early so countdown screen can show it
          onMatchStartRef.current([], matchIdRef.current, msg.opponent as string, 0);
          break;

        case "countdown":
          setCountdownValue(msg.seconds as number);
          break;

        case "game_start":
          setMatchState("playing");
          setOpponentProgress({ words_completed: 0, wpm: 0 });
          onMatchStartRef.current(
            msg.words as string[],
            matchIdRef.current,
            opponentName,
            (msg.duration as number) || 60
          );
          // Forward game_start to game page (for games that need extra fields like questions)
          onGameMessageRef.current?.(msg);
          break;

        case "opponent_progress": {
          const prog = {
            words_completed: msg.words_completed as number,
            wpm: msg.wpm as number,
          };
          setOpponentProgress(prog);
          onOpponentProgressRef.current(prog.words_completed, prog.wpm);
          break;
        }

        case "game_end": {
          cleanupTimers();
          const endData = msg as unknown as GameEndData;
          setGameEndData(endData);
          setMatchState("ended");
          onGameEndRef.current(endData);
          if (endData.winner === "player1") {
            setShowConfetti(true);
            setTimeout(() => setShowConfetti(false), 4000);
          }
          break;
        }

        case "opponent_disconnected":
          setOpponentDisconnected(true);
          break;

        case "opponent_reconnected":
          setOpponentDisconnected(false);
          break;

        case "forfeit_win": {
          cleanupTimers();
          const forfeitData: GameEndData = {
            winner: "player1",
            your_score: 0,
            opponent_score: 0,
            your_wpm: liveWpmRef.current,
            opponent_wpm: 0,
            winnings: ((selectedWager / 100) * 1.9).toFixed(2),
          };
          setGameEndData(forfeitData);
          setMatchState("ended");
          onGameEndRef.current(forfeitData);
          setShowConfetti(true);
          setTimeout(() => setShowConfetti(false), 4000);
          break;
        }

        case "reaction_round":
        case "reaction_result":
        case "color_progress":
        case "target_progress":
        case "ttt_round_start":
        case "ttt_move":
        case "ttt_timeout":
        case "ttt_round_end":
        case "tow_state":
          // Forward game-specific messages to the game page
          onGameMessageRef.current?.(msg);
          break;

        case "error":
          setWsError(msg.message as string);
          onErrorRef.current?.(msg.message as string);
          cleanupTimers();
          setMatchState("idle");
          onMatchStateChangeRef.current("idle");
          break;
      }
    },
    [cleanupTimers, opponentName, selectedWager]
  );

  // Keep onmessage handler in sync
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

  // ── Connect WebSocket ─────────────────────────────────────────────────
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
        ws.send(
          JSON.stringify({ type: "join_queue", wager: wagerCents, game: gameId })
        );
        setMatchState("searching");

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
          // ignore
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
        setMatchState("idle");
      };

      ws.onclose = () => {
        if (heartbeatRef.current) {
          clearInterval(heartbeatRef.current);
          heartbeatRef.current = null;
        }
      };
    },
    [gameId, l, cleanupTimers, handleWsMessage]
  );

  // ── Actions ───────────────────────────────────────────────────────────
  const findOpponent = useCallback(() => {
    connectAndQueue(selectedWager);
  }, [selectedWager, connectAndQueue]);

  const cancelMatchmaking = useCallback(() => {
    wsSend({ type: "leave_queue" });
    cleanupWs();
    setMatchState("idle");
  }, [wsSend, cleanupWs]);

  const playAgain = useCallback(() => {
    cleanupWs();
    setGameEndData(null);
    setOpponentName("");
    setOpponentDisconnected(false);
    setWsError("");
    setMatchState("idle");
  }, [cleanupWs]);

  // ── Determine result ──────────────────────────────────────────────────
  const getResult = (): "won" | "lost" | "draw" => {
    if (!gameEndData) return "draw";
    if (gameEndData.winner === "draw") return "draw";
    if (gameEndData.winner === "player1") return "won";
    return "lost";
  };

  // ── Render ────────────────────────────────────────────────────────────
  const wagerEuros = selectedWager / 100;

  // ── IDLE: Wager Selection ─────────────────────────────────────────────
  if (matchState === "idle") {
    return (
      <>
        {wsError && (
          <div
            style={{
              background: "rgba(239,68,68,0.1)",
              border: "1px solid rgba(239,68,68,0.3)",
              borderRadius: "10px",
              padding: "10px 14px",
              marginBottom: "16px",
              fontSize: "12px",
              color: "#ef4444",
            }}
          >
            {wsError}
          </div>
        )}

        <p
          style={{
            fontSize: "12px",
            color: "#6b8aaa",
            textTransform: "uppercase",
            letterSpacing: "1px",
            fontWeight: 600,
            marginBottom: "12px",
          }}
        >
          {l("Einsatz wählen", "Select Wager")}
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: "8px",
            marginBottom: "20px",
          }}
        >
          {WAGER_OPTIONS.map((opt) => (
            <button
              key={opt.cents}
              onClick={() => setSelectedWager(opt.cents)}
              style={{
                padding: "12px 0",
                borderRadius: "10px",
                fontSize: "14px",
                fontWeight: 700,
                border:
                  selectedWager === opt.cents
                    ? "1px solid #00c8ff"
                    : "1px solid #1e3a5f",
                background:
                  selectedWager === opt.cents
                    ? "rgba(0,200,255,0.12)"
                    : "rgba(255,255,255,0.02)",
                color: selectedWager === opt.cents ? "#00c8ff" : "#6b8aaa",
                cursor: "pointer",
                transition: "all 0.15s",
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Fee & potential win */}
        <div style={{ height: "1px", background: "#1e3a5f", marginBottom: "14px" }} />

        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
          <span style={{ fontSize: "13px", color: "#6b8aaa" }}>{l("Einsatz", "Bet")}</span>
          <span style={{ fontSize: "15px", fontWeight: 700, color: "#fff" }}>
            {wagerEuros.toFixed(2)}€
          </span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
          <span style={{ fontSize: "13px", color: "#6b8aaa" }}>
            {l("Gebühr (5%)", "Fee (5%)")}
          </span>
          <span style={{ fontSize: "13px", color: "#ef4444" }}>
            -{(wagerEuros * 0.05).toFixed(2)}€
          </span>
        </div>
        <div style={{ height: "1px", background: "#1e3a5f", marginBottom: "10px" }} />
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "20px" }}>
          <span style={{ fontSize: "13px", color: "#6b8aaa", fontWeight: 600 }}>
            {l("Möglicher Gewinn", "Potential Win")}
          </span>
          <span
            style={{
              fontSize: "20px",
              fontWeight: 900,
              color: "#22c55e",
              fontFamily: "var(--font-barlow-condensed)",
            }}
          >
            {(wagerEuros * 1.9).toFixed(2)}€
          </span>
        </div>

        {/* Balance */}
        {user && (
          <div
            style={{
              background: "rgba(0,200,255,0.06)",
              border: "1px solid rgba(0,200,255,0.12)",
              borderRadius: "10px",
              padding: "12px 16px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "16px",
            }}
          >
            <span style={{ fontSize: "12px", color: "#6b8aaa" }}>
              {l("Guthaben", "Balance")}
            </span>
            <span style={{ fontSize: "15px", fontWeight: 700, color: "#00c8ff" }}>
              {user.balance.toFixed(2)}€
            </span>
          </div>
        )}

        {/* Find opponent button */}
        <button
          onClick={findOpponent}
          disabled={!user || (user.balance < wagerEuros)}
          style={{
            width: "100%",
            padding: "14px",
            borderRadius: "12px",
            fontSize: "15px",
            fontWeight: 800,
            fontFamily: "var(--font-barlow-condensed)",
            border: "none",
            cursor: user && user.balance >= wagerEuros ? "pointer" : "not-allowed",
            background:
              user && user.balance >= wagerEuros
                ? "linear-gradient(135deg, #00c8ff, #0090cc)"
                : "#1e3a5f",
            color: user && user.balance >= wagerEuros ? "#000" : "#4a5a6a",
            transition: "all 0.2s",
            letterSpacing: "0.5px",
            textTransform: "uppercase",
          }}
        >
          {!user
            ? l("Bitte einloggen", "Please log in")
            : user.balance < wagerEuros
              ? l("Guthaben zu niedrig", "Insufficient balance")
              : l("Gegner suchen", "Find Opponent")}
        </button>
      </>
    );
  }

  // ── SEARCHING ─────────────────────────────────────────────────────────
  if (matchState === "searching") {
    return (
      <div style={{ textAlign: "center", padding: "20px 0" }}>
        <style>{`
          @keyframes mmPulse { 0%, 100% { transform: scale(1); opacity: 0.6; } 50% { transform: scale(1.15); opacity: 1; } }
          @keyframes mmSpin { to { transform: rotate(360deg); } }
        `}</style>
        <div
          style={{
            width: "56px",
            height: "56px",
            borderRadius: "50%",
            border: "3px solid #1e3a5f",
            borderTopColor: "#00c8ff",
            animation: "mmSpin 0.8s linear infinite",
            margin: "0 auto 20px",
          }}
        />
        <p
          style={{
            fontSize: "16px",
            fontWeight: 700,
            color: "#fff",
            fontFamily: "var(--font-barlow-condensed)",
            marginBottom: "8px",
          }}
        >
          {l("Suche Gegner...", "Searching for opponent...")}
        </p>
        <p style={{ fontSize: "12px", color: "#6b8aaa", marginBottom: "4px" }}>
          {l("Einsatz", "Wager")}: {wagerEuros.toFixed(2)}€
        </p>
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: "6px",
            marginBottom: "24px",
            marginTop: "16px",
          }}
        >
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              style={{
                width: "8px",
                height: "8px",
                borderRadius: "50%",
                background: "#00c8ff",
                animation: `mmPulse 1.2s ease-in-out ${i * 0.2}s infinite`,
              }}
            />
          ))}
        </div>
        <button
          onClick={cancelMatchmaking}
          style={{
            padding: "10px 32px",
            borderRadius: "10px",
            fontSize: "13px",
            fontWeight: 600,
            border: "1px solid #1e3a5f",
            background: "transparent",
            color: "#6b8aaa",
            cursor: "pointer",
            transition: "all 0.15s",
          }}
        >
          {l("Abbrechen", "Cancel")}
        </button>
      </div>
    );
  }

  // ── COUNTDOWN ─────────────────────────────────────────────────────────
  if (matchState === "countdown") {
    return (
      <div style={{ textAlign: "center", padding: "20px 0" }}>
        <style>{`
          @keyframes mmBounce { 0% { transform: scale(0.5); opacity: 0; } 50% { transform: scale(1.2); } 100% { transform: scale(1); opacity: 1; } }
        `}</style>
        <p
          style={{
            fontSize: "12px",
            color: "#22c55e",
            textTransform: "uppercase",
            fontWeight: 700,
            letterSpacing: "1px",
            marginBottom: "8px",
          }}
        >
          {l("Gegner gefunden!", "Opponent found!")}
        </p>
        <p
          style={{
            fontSize: "18px",
            fontWeight: 800,
            color: "#fff",
            fontFamily: "var(--font-barlow-condensed)",
            marginBottom: "24px",
          }}
        >
          vs. {opponentName}
        </p>
        <div
          style={{
            fontSize: "64px",
            fontWeight: 900,
            color: "#00c8ff",
            fontFamily: "var(--font-barlow-condensed)",
            animation: "mmBounce 0.4s ease-out",
            lineHeight: 1,
            marginBottom: "16px",
          }}
          key={countdownValue}
        >
          {countdownValue}
        </div>
        <p style={{ fontSize: "13px", color: "#6b8aaa" }}>
          {l("Mach dich bereit!", "Get ready!")}
        </p>
      </div>
    );
  }

  // ── PLAYING ───────────────────────────────────────────────────────────
  if (matchState === "playing") {
    return (
      <div style={{ padding: "4px 0" }}>
        <p
          style={{
            fontSize: "12px",
            color: "#6b8aaa",
            textTransform: "uppercase",
            letterSpacing: "1px",
            fontWeight: 600,
            marginBottom: "14px",
          }}
        >
          {l("Live-Gegner", "Live Opponent")}
        </p>

        {/* Opponent info */}
        <div
          style={{
            background: "rgba(255,255,255,0.03)",
            border: "1px solid #1e3a5f",
            borderRadius: "12px",
            padding: "16px",
            marginBottom: "16px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "12px",
            }}
          >
            <span style={{ fontSize: "14px", fontWeight: 700, color: "#fff" }}>
              {opponentName}
            </span>
            {opponentDisconnected && (
              <span
                style={{
                  fontSize: "10px",
                  color: "#ef4444",
                  background: "rgba(239,68,68,0.1)",
                  padding: "2px 8px",
                  borderRadius: "6px",
                  fontWeight: 600,
                }}
              >
                {l("Getrennt", "Disconnected")}
              </span>
            )}
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "12px",
            }}
          >
            <div>
              <p style={{ fontSize: "10px", color: "#4a5a6a", textTransform: "uppercase", marginBottom: "4px" }}>
                {l("Wörter", "Words")}
              </p>
              <p style={{ fontSize: "22px", fontWeight: 900, color: "#ff6b00", fontFamily: "var(--font-barlow-condensed)" }}>
                {opponentProgress.words_completed}
              </p>
            </div>
            <div>
              <p style={{ fontSize: "10px", color: "#4a5a6a", textTransform: "uppercase", marginBottom: "4px" }}>
                WPM
              </p>
              <p style={{ fontSize: "22px", fontWeight: 900, color: "#ff6b00", fontFamily: "var(--font-barlow-condensed)" }}>
                {opponentProgress.wpm}
              </p>
            </div>
          </div>
        </div>

        {/* Wager reminder */}
        <div
          style={{
            background: "rgba(0,200,255,0.06)",
            border: "1px solid rgba(0,200,255,0.12)",
            borderRadius: "10px",
            padding: "12px 16px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span style={{ fontSize: "12px", color: "#6b8aaa" }}>
            {l("Einsatz", "Wager")}
          </span>
          <span style={{ fontSize: "15px", fontWeight: 700, color: "#00c8ff" }}>
            {wagerEuros.toFixed(2)}€
          </span>
        </div>
      </div>
    );
  }

  // ── ENDED ─────────────────────────────────────────────────────────────
  if (matchState === "ended" && gameEndData) {
    const result = getResult();
    const resultColor =
      result === "won" ? "#22c55e" : result === "lost" ? "#ef4444" : "#ffd700";
    const resultText =
      result === "won"
        ? l("Gewonnen!", "You Won!")
        : result === "lost"
          ? l("Verloren", "You Lost")
          : l("Unentschieden", "Draw");

    return (
      <div style={{ textAlign: "center", padding: "10px 0" }}>
        {showConfetti && <Confetti />}

        <div
          style={{
            fontSize: "36px",
            fontWeight: 900,
            color: resultColor,
            fontFamily: "var(--font-barlow-condensed)",
            marginBottom: "16px",
            textTransform: "uppercase",
          }}
        >
          {resultText}
        </div>

        {result === "won" && (
          <div
            style={{
              fontSize: "28px",
              fontWeight: 900,
              color: "#22c55e",
              fontFamily: "var(--font-barlow-condensed)",
              marginBottom: "20px",
            }}
          >
            +{gameEndData.winnings}€
          </div>
        )}

        {/* Score comparison */}
        <div
          style={{
            background: "rgba(255,255,255,0.03)",
            border: "1px solid #1e3a5f",
            borderRadius: "12px",
            padding: "16px",
            marginBottom: "16px",
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr auto 1fr",
              gap: "12px",
              alignItems: "center",
            }}
          >
            {/* You */}
            <div>
              <p style={{ fontSize: "10px", color: "#00c8ff", fontWeight: 700, textTransform: "uppercase", marginBottom: "6px" }}>
                {l("Du", "You")}
              </p>
              <p style={{ fontSize: "22px", fontWeight: 900, color: "#fff", fontFamily: "var(--font-barlow-condensed)" }}>
                {gameEndData.your_score}
              </p>
              <p style={{ fontSize: "11px", color: "#6b8aaa" }}>
                {gameEndData.your_wpm} WPM
              </p>
            </div>

            <div style={{ fontSize: "14px", color: "#4a5a6a", fontWeight: 700 }}>VS</div>

            {/* Opponent */}
            <div>
              <p style={{ fontSize: "10px", color: "#ff6b00", fontWeight: 700, textTransform: "uppercase", marginBottom: "6px" }}>
                {opponentName}
              </p>
              <p style={{ fontSize: "22px", fontWeight: 900, color: "#fff", fontFamily: "var(--font-barlow-condensed)" }}>
                {gameEndData.opponent_score}
              </p>
              <p style={{ fontSize: "11px", color: "#6b8aaa" }}>
                {gameEndData.opponent_wpm} WPM
              </p>
            </div>
          </div>
        </div>

        {/* Play again */}
        <button
          onClick={playAgain}
          style={{
            width: "100%",
            padding: "14px",
            borderRadius: "12px",
            fontSize: "15px",
            fontWeight: 800,
            fontFamily: "var(--font-barlow-condensed)",
            border: "none",
            cursor: "pointer",
            background: "linear-gradient(135deg, #00c8ff, #0090cc)",
            color: "#000",
            transition: "all 0.2s",
            letterSpacing: "0.5px",
            textTransform: "uppercase",
          }}
        >
          {l("Nochmal spielen", "Play Again")}
        </button>
      </div>
    );
  }

  return null;
});
