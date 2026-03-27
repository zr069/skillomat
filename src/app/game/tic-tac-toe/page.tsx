"use client";

import { useState, useEffect, useRef, useCallback, Suspense } from "react";
import { GameLayout } from "@/components/games/game-layout";
import { SearchingScreen, CountdownScreen, WagerScreen, PvPResultScreen } from "@/components/games/matchmaking-states";
import { useLang } from "@/context/language-context";

// ── Constants ────────────────────────────────────────────────────────────────
const BEST_KEY = "ttt-best-wins";
const MOVE_TIME = 3; // seconds
const TOTAL_ROUNDS = 5;

type CellValue = "" | "X" | "O";
type Board = CellValue[];

// ── Win check helper ────────────────────────────────────────────────────────
const WIN_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function checkWinLocal(board: Board): { winner: CellValue; line: number[] | null } {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[b] === board[c]) {
      return { winner: board[a], line };
    }
  }
  return { winner: "", line: null };
}

function isBoardFull(board: Board): boolean {
  return board.every((c) => c !== "");
}

function getEmptyCells(board: Board): number[] {
  return board.reduce<number[]>((acc, c, i) => (c === "" ? [...acc, i] : acc), []);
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
        @keyframes tttConfettiFall {
          0% { transform: translateY(-20px) translateX(0) rotate(0deg); opacity: 1; }
          100% { transform: translateY(100vh) translateX(var(--ttt-drift)) rotate(720deg); opacity: 0; }
        }
      `}</style>
      {particles.map((p) => (
        <div
          key={p.id}
          style={{
            position: "absolute", top: "-10px", left: `${p.left}%`,
            width: `${p.size}px`, height: `${p.size}px`,
            background: p.color, borderRadius: p.id % 3 === 0 ? "50%" : "2px",
            animation: `tttConfettiFall 3s ease-in ${p.delay}s forwards`,
            ...({ "--ttt-drift": `${p.drift}px` } as React.CSSProperties),
          }}
        />
      ))}
    </div>
  );
}

// ── X and O SVGs ─────────────────────────────────────────────────────────────
function XMark({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40">
      <line x1="8" y1="8" x2="32" y2="32" stroke="#00c8ff" strokeWidth="5" strokeLinecap="round" />
      <line x1="32" y1="8" x2="8" y2="32" stroke="#00c8ff" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

function OMark({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40">
      <circle cx="20" cy="20" r="13" fill="none" stroke="#ef4444" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

// ── Main Game Component ──────────────────────────────────────────────────────
interface TicTacToeContentProps {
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

function TicTacToeContent(props: TicTacToeContentProps) {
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
  const [board, setBoard] = useState<Board>(["", "", "", "", "", "", "", "", ""]);
  const [mySymbol, setMySymbol] = useState<"X" | "O">("X");
  const [myTurn, setMyTurn] = useState(false);
  const [round, setRound] = useState(1);
  const [myScore, setMyScore] = useState(0);
  const [oppScore, setOppScore] = useState(0);
  const [winLine, setWinLine] = useState<number[] | null>(null);
  const [roundOverlay, setRoundOverlay] = useState<string | null>(null);
  const [timerStart, setTimerStart] = useState(0);
  const [timerWidth, setTimerWidth] = useState(100);

  // Demo mode state
  const [bestWins, setBestWins] = useState<number | null>(null);
  const [isNewBest, setIsNewBest] = useState(false);
  const [demoBoard, setDemoBoard] = useState<Board>(["", "", "", "", "", "", "", "", ""]);
  const [demoMySymbol, setDemoMySymbol] = useState<"X" | "O">("X");
  const [demoMyTurn, setDemoMyTurn] = useState(true);
  const [demoRound, setDemoRound] = useState(1);
  const [demoMyScore, setDemoMyScore] = useState(0);
  const [demoOppScore, setDemoOppScore] = useState(0);
  const [demoWinLine, setDemoWinLine] = useState<number[] | null>(null);
  const [demoRoundOverlay, setDemoRoundOverlay] = useState<string | null>(null);
  const [demoGameActive, setDemoGameActive] = useState(false);
  const [demoTimerStart, setDemoTimerStart] = useState(0);

  // PvP state
  const [pvpWager, setPvpWager] = useState(5);

  // Refs
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const demoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const demoAiRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const demoMoveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load best score
  useEffect(() => {
    const stored = localStorage.getItem(BEST_KEY);
    if (stored) setBestWins(parseInt(stored, 10));
  }, []);

  // Cleanup timers
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (demoTimerRef.current) clearTimeout(demoTimerRef.current);
      if (demoAiRef.current) clearTimeout(demoAiRef.current);
      if (demoMoveTimerRef.current) clearTimeout(demoMoveTimerRef.current);
    };
  }, []);

  // ── Timer animation ────────────────────────────────────────────────────
  useEffect(() => {
    if (gameMode === "real" && gameState === "playing" && myTurn && timerStart > 0) {
      if (timerRef.current) clearInterval(timerRef.current);
      setTimerWidth(100);
      timerRef.current = setInterval(() => {
        const elapsed = (Date.now() - timerStart) / 1000;
        const remaining = Math.max(0, 100 - (elapsed / MOVE_TIME) * 100);
        setTimerWidth(remaining);
        if (remaining <= 0 && timerRef.current) {
          clearInterval(timerRef.current);
        }
      }, 50);
      return () => {
        if (timerRef.current) clearInterval(timerRef.current);
      };
    } else {
      setTimerWidth(100);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  }, [gameMode, gameState, myTurn, timerStart]);

  // ── Demo timer animation ───────────────────────────────────────────────
  const [demoTimerWidth, setDemoTimerWidth] = useState(100);
  useEffect(() => {
    if (gameMode === "demo" && demoGameActive && demoMyTurn && demoTimerStart > 0) {
      if (timerRef.current) clearInterval(timerRef.current);
      setDemoTimerWidth(100);
      timerRef.current = setInterval(() => {
        const elapsed = (Date.now() - demoTimerStart) / 1000;
        const remaining = Math.max(0, 100 - (elapsed / MOVE_TIME) * 100);
        setDemoTimerWidth(remaining);
        if (remaining <= 0 && timerRef.current) {
          clearInterval(timerRef.current);
        }
      }, 50);
      return () => {
        if (timerRef.current) clearInterval(timerRef.current);
      };
    } else if (gameMode === "demo") {
      setDemoTimerWidth(100);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  }, [gameMode, demoGameActive, demoMyTurn, demoTimerStart]);

  // ── Register game message handler for PvP ──────────────────────────────
  useEffect(() => {
    if (!onGameMessage) return;
    onGameMessage((msg: Record<string, unknown>) => {
      switch (msg.type) {
        case "ttt_round_start": {
          setBoard((msg.board as string[]).map(v => v as CellValue) || ["", "", "", "", "", "", "", "", ""]);
          setMySymbol(msg.your_symbol as "X" | "O");
          setMyTurn(msg.your_turn as boolean);
          setRound(msg.round as number);
          setMyScore(msg.your_score_ttt as number || 0);
          setOppScore(msg.opponent_score_ttt as number || 0);
          setWinLine(null);
          setRoundOverlay(null);
          setTimerStart(msg.your_turn ? Date.now() : 0);
          break;
        }
        case "ttt_move": {
          const newBoard = (msg.board as string[]).map(v => v as CellValue);
          setBoard(newBoard);
          setMyTurn(msg.your_turn as boolean);
          if (msg.win_line) {
            setWinLine(msg.win_line as number[]);
          }
          setTimerStart(msg.your_turn ? Date.now() : 0);
          break;
        }
        case "ttt_timeout": {
          const newBoard = (msg.board as string[]).map(v => v as CellValue);
          setBoard(newBoard);
          setMyTurn(msg.your_turn as boolean);
          setTimerStart(msg.your_turn ? Date.now() : 0);
          break;
        }
        case "ttt_round_end": {
          const winner = msg.winner as string;
          setMyScore(msg.your_score_ttt as number || 0);
          setOppScore(msg.opponent_score_ttt as number || 0);
          let overlayText = "";
          if (winner === "draw") {
            overlayText = lang === "de" ? "Unentschieden" : "Draw";
          } else {
            // Check if I won
            const myS = mySymbol; // captured from state
            if (winner === myS) {
              overlayText = lang === "de" ? "Du gewinnst die Runde!" : "You win the round!";
            } else {
              overlayText = lang === "de" ? "Gegner gewinnt die Runde!" : "Opponent wins the round!";
            }
          }
          setRoundOverlay(overlayText);
          setTimeout(() => setRoundOverlay(null), 2000);
          break;
        }
      }
    });
  }, [onGameMessage, lang, mySymbol]);

  // ── Handle PvP matchState transitions ──────────────────────────────────
  useEffect(() => {
    if (gameMode !== "real") return;

    if (matchState === "countdown") {
      setGameState("ready");
    } else if (matchState === "playing") {
      setGameState("playing");
      setBoard(["", "", "", "", "", "", "", "", ""]);
      setMyScore(0);
      setOppScore(0);
      setRound(1);
      setWinLine(null);
      setRoundOverlay(null);
    } else if (matchState === "ended") {
      setGameState("ended");
    } else if (matchState === "idle") {
      setGameState("ready");
      setMyScore(0);
      setOppScore(0);
    }
  }, [matchState, gameMode]);

  // ── PvP cell click ────────────────────────────────────────────────────
  const handlePvPCellClick = useCallback((pos: number) => {
    if (!myTurn || board[pos] !== "" || winLine) return;
    if (sendMessage) {
      sendMessage({ type: "ttt_move", position: pos });
    }
  }, [myTurn, board, winLine, sendMessage]);

  // ── Demo mode logic ───────────────────────────────────────────────────
  const startDemoRound = useCallback((roundNum: number, p1Score: number, p2Score: number) => {
    const newBoard: Board = ["", "", "", "", "", "", "", "", ""];
    setDemoBoard(newBoard);
    setDemoWinLine(null);
    setDemoRoundOverlay(null);
    setDemoRound(roundNum);
    setDemoMyScore(p1Score);
    setDemoOppScore(p2Score);
    // Player is X in odd rounds, O in even rounds
    const sym: "X" | "O" = roundNum % 2 === 1 ? "X" : "O";
    setDemoMySymbol(sym);
    setDemoMyTurn(sym === "X"); // X always goes first
    setDemoTimerStart(sym === "X" ? Date.now() : 0);

    // If AI goes first (player is O), schedule AI move
    if (sym === "O") {
      const aiDelay = 1000 + Math.random() * 1000;
      demoAiRef.current = setTimeout(() => {
        demoAiMove(newBoard, "X", roundNum, p1Score, p2Score, sym);
      }, aiDelay);
    } else {
      // Start player move timer
      demoMoveTimerRef.current = setTimeout(() => {
        // Player timeout - skip turn
        handleDemoTimeout(newBoard, "X", roundNum, p1Score, p2Score, sym);
      }, MOVE_TIME * 1000);
    }
  }, []);

  const demoAiMove = useCallback((currentBoard: Board, aiSymbol: string, roundNum: number, p1Score: number, p2Score: number, playerSymbol: string) => {
    const empty = getEmptyCells(currentBoard);
    if (empty.length === 0) return;

    const pos = empty[Math.floor(Math.random() * empty.length)];
    const newBoard = [...currentBoard] as Board;
    newBoard[pos] = aiSymbol as CellValue;
    setDemoBoard(newBoard);

    const result = checkWinLocal(newBoard);
    if (result.winner) {
      setDemoWinLine(result.line);
      finishDemoRound(result.winner, roundNum, p1Score, p2Score, playerSymbol);
      return;
    }
    if (isBoardFull(newBoard)) {
      finishDemoRound("draw", roundNum, p1Score, p2Score, playerSymbol);
      return;
    }

    setDemoMyTurn(true);
    setDemoTimerStart(Date.now());

    // Start player move timer
    demoMoveTimerRef.current = setTimeout(() => {
      handleDemoTimeout(newBoard, playerSymbol, roundNum, p1Score, p2Score, playerSymbol);
    }, MOVE_TIME * 1000);
  }, []);

  const handleDemoTimeout = useCallback((currentBoard: Board, currentTurnSymbol: string, roundNum: number, p1Score: number, p2Score: number, playerSymbol: string) => {
    // Turn passes to other player
    const nextTurn = currentTurnSymbol === "X" ? "O" : "X";
    const isPlayerNext = nextTurn === playerSymbol;

    if (isBoardFull(currentBoard)) {
      finishDemoRound("draw", roundNum, p1Score, p2Score, playerSymbol);
      return;
    }

    if (isPlayerNext) {
      setDemoMyTurn(true);
      setDemoTimerStart(Date.now());
      demoMoveTimerRef.current = setTimeout(() => {
        handleDemoTimeout(currentBoard, nextTurn, roundNum, p1Score, p2Score, playerSymbol);
      }, MOVE_TIME * 1000);
    } else {
      setDemoMyTurn(false);
      setDemoTimerStart(0);
      const aiDelay = 1000 + Math.random() * 1000;
      demoAiRef.current = setTimeout(() => {
        demoAiMove(currentBoard, nextTurn, roundNum, p1Score, p2Score, playerSymbol);
      }, aiDelay);
    }
  }, [demoAiMove]);

  const handleDemoCellClick = useCallback((pos: number) => {
    if (!demoMyTurn || !demoGameActive) return;

    setDemoBoard((prev) => {
      if (prev[pos] !== "") return prev;

      // Clear move timer
      if (demoMoveTimerRef.current) clearTimeout(demoMoveTimerRef.current);

      const newBoard = [...prev] as Board;
      newBoard[pos] = demoMySymbol;

      const result = checkWinLocal(newBoard);
      if (result.winner) {
        setDemoWinLine(result.line);
        finishDemoRound(result.winner, demoRound, demoMyScore, demoOppScore, demoMySymbol);
        return newBoard;
      }
      if (isBoardFull(newBoard)) {
        finishDemoRound("draw", demoRound, demoMyScore, demoOppScore, demoMySymbol);
        return newBoard;
      }

      // AI's turn
      setDemoMyTurn(false);
      setDemoTimerStart(0);
      const aiSymbol = demoMySymbol === "X" ? "O" : "X";
      const aiDelay = 1000 + Math.random() * 1000;
      demoAiRef.current = setTimeout(() => {
        demoAiMove(newBoard, aiSymbol, demoRound, demoMyScore, demoOppScore, demoMySymbol);
      }, aiDelay);

      return newBoard;
    });
  }, [demoMyTurn, demoGameActive, demoMySymbol, demoRound, demoMyScore, demoOppScore, demoAiMove]);

  const finishDemoRound = useCallback((winner: string | CellValue, roundNum: number, p1Score: number, p2Score: number, playerSymbol: string) => {
    if (demoAiRef.current) clearTimeout(demoAiRef.current);
    if (demoMoveTimerRef.current) clearTimeout(demoMoveTimerRef.current);

    let newP1 = p1Score;
    let newP2 = p2Score;

    if (winner === "draw") {
      setDemoRoundOverlay(lang === "de" ? "Unentschieden" : "Draw");
    } else if (winner === playerSymbol) {
      newP1 = p1Score + 1;
      setDemoRoundOverlay(lang === "de" ? "Du gewinnst die Runde!" : "You win the round!");
    } else {
      newP2 = p2Score + 1;
      setDemoRoundOverlay(lang === "de" ? "Gegner gewinnt die Runde!" : "Opponent wins the round!");
    }

    setDemoMyScore(newP1);
    setDemoOppScore(newP2);
    setDemoMyTurn(false);
    setDemoTimerStart(0);

    // Check if game should end
    const nextRound = roundNum + 1;
    const gameOver = newP1 >= 3 || newP2 >= 3 || roundNum >= TOTAL_ROUNDS;

    setTimeout(() => {
      setDemoRoundOverlay(null);
      if (gameOver) {
        // Handle tiebreaker
        if (roundNum >= TOTAL_ROUNDS && newP1 === newP2) {
          // Tiebreaker round
          startDemoRound(nextRound, newP1, newP2);
        } else {
          setDemoGameActive(false);
          setGameState("ended");
          // Check best
          if (newP1 > (bestWins ?? 0)) {
            setBestWins(newP1);
            setIsNewBest(true);
            localStorage.setItem(BEST_KEY, newP1.toString());
          }
        }
      } else {
        startDemoRound(nextRound, newP1, newP2);
      }
    }, 2000);
  }, [lang, bestWins, startDemoRound]);

  const startDemoGame = useCallback(() => {
    setIsNewBest(false);
    setDemoGameActive(true);
    setGameState("playing");
    startDemoRound(1, 0, 0);
  }, [startDemoRound]);

  // ── Shared board rendering ─────────────────────────────────────────────
  const renderBoard = (
    currentBoard: Board,
    currentWinLine: number[] | null,
    isMyTurn: boolean,
    onCellClick: (pos: number) => void,
    currentTimerWidth: number,
    currentMySymbol: "X" | "O",
    currentRound: number,
    currentMyScore: number,
    currentOppScore: number,
    currentRoundOverlay: string | null,
    isPvP: boolean,
  ) => {
    return (
      <div style={{ width: "100%", padding: "20px", userSelect: "none", position: "relative" }}>
        <style>{`
          @keyframes tttGlow { 0%, 100% { box-shadow: 0 0 8px rgba(34,197,94,0.4); } 50% { box-shadow: 0 0 20px rgba(34,197,94,0.8); } }
          @keyframes tttPulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.05); } }
          @keyframes tttTimerPulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.6; } }
        `}</style>

        {/* Score bar */}
        <div style={{
          display: "flex", justifyContent: "space-between", alignItems: "center",
          marginBottom: "16px", padding: "12px 16px",
          background: "rgba(255,255,255,0.03)", borderRadius: "12px", border: "1px solid #1e3a5f",
        }}>
          <div style={{ textAlign: "center" }}>
            <p style={{ fontSize: "11px", color: "#4a5a6a", textTransform: "uppercase", marginBottom: "2px" }}>
              {l("Du", "You")}
            </p>
            <p style={{ fontSize: "28px", fontWeight: 900, fontFamily: "var(--font-barlow-condensed)", color: "#00c8ff" }}>
              {currentMyScore}
            </p>
          </div>
          <div style={{ textAlign: "center" }}>
            <p style={{ fontSize: "13px", color: "#6b8aaa", fontWeight: 700 }}>
              {l(`Runde ${currentRound}/${TOTAL_ROUNDS}`, `Round ${currentRound}/${TOTAL_ROUNDS}`)}
            </p>
            <p style={{ fontSize: "11px", color: "#4a5a6a", marginTop: "2px" }}>
              {l(`Du bist ${currentMySymbol}`, `You are ${currentMySymbol}`)}
            </p>
          </div>
          <div style={{ textAlign: "center" }}>
            <p style={{ fontSize: "11px", color: "#4a5a6a", textTransform: "uppercase", marginBottom: "2px" }}>
              {isPvP ? (opponentName || l("Gegner", "Opponent")) : "AI"}
            </p>
            <p style={{ fontSize: "28px", fontWeight: 900, fontFamily: "var(--font-barlow-condensed)", color: "#ef4444" }}>
              {currentOppScore}
            </p>
          </div>
        </div>

        {/* Turn indicator */}
        <div style={{ textAlign: "center", marginBottom: "12px" }}>
          <p style={{
            fontSize: "16px", fontWeight: 800, fontFamily: "var(--font-barlow-condensed)",
            color: isMyTurn ? "#00c8ff" : "#6b8aaa",
            animation: isMyTurn ? "tttPulse 1s ease-in-out infinite" : "none",
          }}>
            {isMyTurn ? l("Dein Zug!", "Your move!") : l("Gegner am Zug...", "Opponent's move...")}
          </p>
        </div>

        {/* Timer bar */}
        <div style={{
          width: "100%", height: "6px", background: "#1e3a5f", borderRadius: "3px",
          marginBottom: "16px", overflow: "hidden",
        }}>
          <div style={{
            width: `${isMyTurn ? currentTimerWidth : 100}%`,
            height: "100%",
            background: isMyTurn
              ? currentTimerWidth < 30 ? "#ef4444" : "#00c8ff"
              : "#4a5a6a",
            borderRadius: "3px",
            transition: isMyTurn ? "none" : "width 0.3s",
            animation: isMyTurn && currentTimerWidth < 30 ? "tttTimerPulse 0.5s ease-in-out infinite" : "none",
          }} />
        </div>

        {/* 3x3 Grid */}
        <div style={{
          display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "6px",
          maxWidth: "380px", margin: "0 auto",
        }}>
          {currentBoard.map((cell, i) => {
            const isWinCell = currentWinLine?.includes(i);
            const canClick = isMyTurn && cell === "" && !currentWinLine;

            return (
              <button
                key={i}
                onClick={() => onCellClick(i)}
                disabled={!canClick}
                style={{
                  width: "100%",
                  aspectRatio: "1",
                  minHeight: "80px",
                  borderRadius: "12px",
                  border: isWinCell
                    ? "2px solid #22c55e"
                    : cell !== ""
                      ? "1px solid #1e3a5f"
                      : canClick
                        ? "1px solid rgba(0,200,255,0.3)"
                        : "1px solid #1e3a5f",
                  background: isWinCell
                    ? "rgba(34,197,94,0.15)"
                    : cell !== ""
                      ? "rgba(255,255,255,0.02)"
                      : canClick
                        ? "rgba(0,200,255,0.05)"
                        : "rgba(255,255,255,0.02)",
                  cursor: canClick ? "pointer" : "default",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  transition: "all 0.15s",
                  animation: isWinCell ? "tttGlow 1.5s ease-in-out infinite" : "none",
                }}
                onPointerEnter={(e) => {
                  if (canClick) {
                    (e.currentTarget as HTMLElement).style.background = "rgba(0,200,255,0.12)";
                    (e.currentTarget as HTMLElement).style.borderColor = "rgba(0,200,255,0.5)";
                  }
                }}
                onPointerLeave={(e) => {
                  if (canClick) {
                    (e.currentTarget as HTMLElement).style.background = "rgba(0,200,255,0.05)";
                    (e.currentTarget as HTMLElement).style.borderColor = "rgba(0,200,255,0.3)";
                  }
                }}
              >
                {cell === "X" && <XMark size={48} />}
                {cell === "O" && <OMark size={48} />}
              </button>
            );
          })}
        </div>

        {/* Round overlay */}
        {currentRoundOverlay && (
          <div style={{
            position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center",
            background: "rgba(10,22,40,0.85)", borderRadius: "16px", zIndex: 10,
          }}>
            <p style={{
              fontSize: "28px", fontWeight: 900, fontFamily: "var(--font-barlow-condensed)",
              color: currentRoundOverlay.includes("Du") || currentRoundOverlay.includes("You") ? "#22c55e"
                : currentRoundOverlay.includes("Unentschieden") || currentRoundOverlay.includes("Draw") ? "#6b8aaa"
                  : "#ef4444",
              textAlign: "center", padding: "20px",
            }}>
              {currentRoundOverlay}
            </p>
          </div>
        )}
      </div>
    );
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
        <div style={{
          width: "100px", height: "100px", borderRadius: "50%",
          background: "linear-gradient(135deg, #0ea5e9, #0369a1)",
          margin: "0 auto 24px", display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: "0 0 40px rgba(14,165,233,0.3)",
        }}>
          <svg width="48" height="48" viewBox="0 0 48 48">
            <line x1="16" y1="16" x2="22" y2="22" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
            <line x1="22" y1="16" x2="16" y2="22" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
            <circle cx="33" cy="19" r="4" fill="none" stroke="#fff" strokeWidth="3" />
            <line x1="16" y1="30" x2="22" y2="36" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
            <line x1="22" y1="30" x2="16" y2="36" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
            <circle cx="33" cy="33" r="4" fill="none" stroke="#fff" strokeWidth="3" />
          </svg>
        </div>
        <h2 style={{ fontSize: "24px", fontWeight: 900, color: "#fff", fontFamily: "var(--font-barlow-condensed)", marginBottom: "12px" }}>
          Tic Tac Toe
        </h2>
        <p style={{ fontSize: "14px", color: "#6b8aaa", maxWidth: "400px", margin: "0 auto 8px", lineHeight: 1.6 }}>
          {l(
            "Klassisches Tic Tac Toe mit 3-Sekunden-Timer pro Zug. Best of 5 Runden!",
            "Classic Tic Tac Toe with a 3-second timer per move. Best of 5 rounds!"
          )}
        </p>
        <p style={{ fontSize: "12px", color: "#6b8aaa", marginBottom: "24px" }}>
          {l("Schnelle Entscheidungen gewinnen", "Quick decisions win")}
        </p>
        {bestWins !== null && (
          <p style={{ fontSize: "13px", color: "#00c8ff", marginBottom: "20px" }}>
            {l("Bester Score", "Best Score")}: {bestWins} {l("Siege", "Wins")}
          </p>
        )}
        <button onClick={startDemoGame} style={{
          padding: "14px 48px", borderRadius: "12px", fontSize: "16px", fontWeight: 800,
          fontFamily: "var(--font-barlow-condensed)", border: "none", cursor: "pointer",
          background: "linear-gradient(135deg, #0088ff, #00c8ff)", color: "#fff",
          textTransform: "uppercase", letterSpacing: "1px",
        }}>
          {l("START", "START")}
        </button>
      </div>
    );
  }

  // ── PLAYING state ──────────────────────────────────────────────────────
  if (gameState === "playing") {
    if (gameMode === "real") {
      return renderBoard(board, winLine, myTurn, handlePvPCellClick, timerWidth, mySymbol, round, myScore, oppScore, roundOverlay, true);
    }
    // Demo mode
    return renderBoard(demoBoard, demoWinLine, demoMyTurn, handleDemoCellClick, demoTimerWidth, demoMySymbol, demoRound, demoMyScore, demoOppScore, demoRoundOverlay, false);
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
          onPlayAgain={() => { setGameState("ready"); setMyScore(0); setOppScore(0); }}
        />
      );
    }

    // Demo ended
    const demoWon = demoMyScore > demoOppScore;
    const demoDraw = demoMyScore === demoOppScore;

    return (
      <div style={{ width: "100%", padding: "40px 20px", textAlign: "center" }}>
        {demoWon && isNewBest && <Confetti />}

        <h2 style={{ fontSize: "28px", fontWeight: 900, color: "#fff", fontFamily: "var(--font-barlow-condensed)", marginBottom: "8px" }}>
          {l("Ergebnis", "Result")}
        </h2>

        <p style={{
          fontSize: "42px", fontWeight: 900, fontFamily: "var(--font-barlow-condensed)",
          color: demoWon ? "#22c55e" : demoDraw ? "#6b8aaa" : "#ef4444",
          marginBottom: "8px",
        }}>
          {demoWon ? l("GEWONNEN!", "YOU WIN!") : demoDraw ? l("UNENTSCHIEDEN", "DRAW") : l("VERLOREN", "YOU LOSE")}
        </p>

        <div style={{ display: "flex", justifyContent: "center", gap: "40px", marginBottom: "20px", marginTop: "16px" }}>
          <div style={{ textAlign: "center" }}>
            <p style={{ fontSize: "11px", color: "#4a5a6a", textTransform: "uppercase" }}>{l("Du", "You")}</p>
            <p style={{ fontSize: "36px", fontWeight: 900, color: "#00c8ff", fontFamily: "var(--font-barlow-condensed)" }}>{demoMyScore}</p>
            <p style={{ fontSize: "11px", color: "#4a5a6a" }}>{l("Siege", "Wins")}</p>
          </div>
          <div style={{ fontSize: "20px", fontWeight: 900, color: "#1e3a5f", alignSelf: "center" }}>VS</div>
          <div style={{ textAlign: "center" }}>
            <p style={{ fontSize: "11px", color: "#4a5a6a", textTransform: "uppercase" }}>AI</p>
            <p style={{ fontSize: "36px", fontWeight: 900, color: "#ef4444", fontFamily: "var(--font-barlow-condensed)" }}>{demoOppScore}</p>
            <p style={{ fontSize: "11px", color: "#4a5a6a" }}>{l("Siege", "Wins")}</p>
          </div>
        </div>

        {isNewBest && (
          <p style={{ fontSize: "14px", color: "#22c55e", fontWeight: 700, marginBottom: "16px" }}>
            {l("Neuer persoenlicher Rekord!", "New personal best!")}
          </p>
        )}

        {bestWins !== null && !isNewBest && (
          <p style={{ fontSize: "13px", color: "#6b8aaa", marginBottom: "20px" }}>
            {l("Bester Score", "Best Score")}: {bestWins} {l("Siege", "Wins")}
          </p>
        )}

        <button
          onClick={() => {
            setGameState("ready");
            setDemoMyScore(0);
            setDemoOppScore(0);
            setDemoGameActive(false);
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

// ── Page export with Suspense ────────────────────────────────────────────────
export default function TicTacToePage() {
  return (
    <Suspense
      fallback={
        <div style={{ display: "flex", justifyContent: "center", padding: "100px 0" }}>
          <div style={{ width: "32px", height: "32px", border: "3px solid #1e3a5f", borderTopColor: "#00c8ff", borderRadius: "50%", animation: "tttSpin 0.6s linear infinite" }} />
          <style>{`@keyframes tttSpin { to { transform: rotate(360deg) } }`}</style>
        </div>
      }
    >
      <GameLayout gameId="tic-tac-toe" gameName="Tic Tac Toe">
        {(props) => <TicTacToeContent {...props} />}
      </GameLayout>
    </Suspense>
  );
}
