"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";

const COLS = 10;
const ROWS = 16;
const CELL_SIZE = 25;
const GAME_DURATION = 90;
const BET_OPTIONS = [1, 2, 5, 10, 25];

type GameState = "betting" | "ready" | "playing" | "ended";
type Grid = (string | null)[][];

const SHAPES = [
  { shape: [[1, 1, 1, 1]], color: "#00c8ff" }, // I
  { shape: [[1, 1], [1, 1]], color: "#eab308" }, // O
  { shape: [[0, 1, 0], [1, 1, 1]], color: "#a855f7" }, // T
  { shape: [[1, 0], [1, 0], [1, 1]], color: "#f97316" }, // L
  { shape: [[0, 1], [0, 1], [1, 1]], color: "#3b82f6" }, // J
  { shape: [[1, 1, 0], [0, 1, 1]], color: "#22c55e" }, // S
  { shape: [[0, 1, 1], [1, 1, 0]], color: "#ef4444" }, // Z
];

function createGrid(): Grid {
  return Array(ROWS).fill(null).map(() => Array(COLS).fill(null));
}

function rotateShape(shape: number[][]): number[][] {
  const rows = shape.length;
  const cols = shape[0].length;
  const rotated: number[][] = [];
  for (let c = 0; c < cols; c++) {
    rotated.push([]);
    for (let r = rows - 1; r >= 0; r--) {
      rotated[c].push(shape[r][c]);
    }
  }
  return rotated;
}

export default function TetrisDuelGame() {
  const [gameState, setGameState] = useState<GameState>("betting");
  const [selectedBet, setSelectedBet] = useState(5);
  const [playerScore, setPlayerScore] = useState(0);
  const [botScore, setBotScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [winner, setWinner] = useState<"player" | "bot" | "draw" | null>(null);
  const [playerGrid, setPlayerGrid] = useState<Grid>(createGrid());

  const playerScoreRef = useRef(0);
  const botScoreRef = useRef(0);
  const timerRef = useRef<number | null>(null);
  const gameLoopRef = useRef<number | null>(null);
  const botLoopRef = useRef<number | null>(null);

  const playerGridRef = useRef<Grid>(createGrid());
  const currentPieceRef = useRef<{ shape: number[][]; color: string; x: number; y: number } | null>(null);
  const keysRef = useRef<Set<string>>(new Set());
  const lastDropRef = useRef(0);
  const lastMoveRef = useRef(0);
  const gameOverRef = useRef(false);

  const spawnPiece = useCallback(() => {
    const piece = SHAPES[Math.floor(Math.random() * SHAPES.length)];
    currentPieceRef.current = {
      shape: piece.shape,
      color: piece.color,
      x: Math.floor(COLS / 2) - Math.floor(piece.shape[0].length / 2),
      y: 0,
    };
  }, []);

  const canMove = useCallback((shape: number[][], x: number, y: number, grid: Grid): boolean => {
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (shape[r][c]) {
          const newX = x + c;
          const newY = y + r;
          if (newX < 0 || newX >= COLS || newY >= ROWS) return false;
          if (newY >= 0 && grid[newY][newX]) return false;
        }
      }
    }
    return true;
  }, []);

  const placePiece = useCallback(() => {
    const piece = currentPieceRef.current;
    if (!piece) return;

    const grid = playerGridRef.current;
    for (let r = 0; r < piece.shape.length; r++) {
      for (let c = 0; c < piece.shape[r].length; c++) {
        if (piece.shape[r][c]) {
          const y = piece.y + r;
          if (y < 0) {
            gameOverRef.current = true;
            return;
          }
          grid[y][piece.x + c] = piece.color;
        }
      }
    }

    // Clear lines
    let linesCleared = 0;
    for (let r = ROWS - 1; r >= 0; r--) {
      if (grid[r].every(cell => cell !== null)) {
        grid.splice(r, 1);
        grid.unshift(Array(COLS).fill(null));
        linesCleared++;
        r++;
      }
    }

    if (linesCleared > 0) {
      const points = [0, 100, 300, 500, 800][linesCleared] || 0;
      playerScoreRef.current += points;
      setPlayerScore(playerScoreRef.current);
    }

    setPlayerGrid([...grid]);
    spawnPiece();
  }, [spawnPiece]);

  const update = useCallback(() => {
    if (gameOverRef.current || !currentPieceRef.current) return;

    const now = Date.now();
    const piece = currentPieceRef.current;

    // Handle horizontal movement
    if (now - lastMoveRef.current > 100) {
      if (keysRef.current.has("ArrowLeft") || keysRef.current.has("a")) {
        if (canMove(piece.shape, piece.x - 1, piece.y, playerGridRef.current)) {
          piece.x--;
          lastMoveRef.current = now;
        }
      }
      if (keysRef.current.has("ArrowRight") || keysRef.current.has("d")) {
        if (canMove(piece.shape, piece.x + 1, piece.y, playerGridRef.current)) {
          piece.x++;
          lastMoveRef.current = now;
        }
      }
    }

    // Soft drop
    const dropSpeed = keysRef.current.has("ArrowDown") || keysRef.current.has("s") ? 50 : 500;

    // Auto drop
    if (now - lastDropRef.current > dropSpeed) {
      if (canMove(piece.shape, piece.x, piece.y + 1, playerGridRef.current)) {
        piece.y++;
      } else {
        placePiece();
      }
      lastDropRef.current = now;
    }

    setPlayerGrid([...playerGridRef.current]);
  }, [canMove, placePiece]);

  const handleRotate = useCallback(() => {
    const piece = currentPieceRef.current;
    if (!piece) return;

    const rotated = rotateShape(piece.shape);
    if (canMove(rotated, piece.x, piece.y, playerGridRef.current)) {
      piece.shape = rotated;
    }
  }, [canMove]);

  const gameLoop = useCallback(() => {
    update();
    gameLoopRef.current = requestAnimationFrame(gameLoop);
  }, [update]);

  const endGame = useCallback(() => {
    if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
    if (timerRef.current) clearInterval(timerRef.current);
    if (botLoopRef.current) clearInterval(botLoopRef.current);
    gameLoopRef.current = null;
    timerRef.current = null;
    botLoopRef.current = null;
    setGameState("ended");
  }, []);

  const startGame = useCallback(() => {
    setPlayerScore(0);
    setBotScore(0);
    setTimeLeft(GAME_DURATION);
    setWinner(null);
    playerScoreRef.current = 0;
    botScoreRef.current = 0;
    playerGridRef.current = createGrid();
    setPlayerGrid(createGrid());
    gameOverRef.current = false;
    lastDropRef.current = Date.now();

    setGameState("playing");
    spawnPiece();

    // Timer
    timerRef.current = window.setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          endGame();
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    // Bot scores periodically (simulates playing)
    botLoopRef.current = window.setInterval(() => {
      const points = Math.random() < 0.3 ? 100 : Math.random() < 0.1 ? 300 : 0;
      if (points > 0) {
        botScoreRef.current += points;
        setBotScore(botScoreRef.current);
      }
    }, 2000);

    gameLoopRef.current = requestAnimationFrame(gameLoop);
  }, [spawnPiece, endGame, gameLoop]);

  // Determine winner when game ends
  useEffect(() => {
    if (gameState === "ended") {
      if (playerScoreRef.current > botScoreRef.current) setWinner("player");
      else if (botScoreRef.current > playerScoreRef.current) setWinner("bot");
      else setWinner("draw");
    }
  }, [gameState]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "w", "a", "s", "d", " "].includes(e.key)) {
        e.preventDefault();
        if (e.key === "ArrowUp" || e.key === "w" || e.key === " ") {
          handleRotate();
        } else {
          keysRef.current.add(e.key);
        }
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key);
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [handleRotate]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
      if (timerRef.current) clearInterval(timerRef.current);
      if (botLoopRef.current) clearInterval(botLoopRef.current);
    };
  }, []);

  const winAmount = winner === "player" ? (selectedBet * 1.9).toFixed(2) : "0.00";

  // Render grid with current piece
  const renderGrid = () => {
    const displayGrid = playerGrid.map(row => [...row]);
    const piece = currentPieceRef.current;
    if (piece && gameState === "playing") {
      for (let r = 0; r < piece.shape.length; r++) {
        for (let c = 0; c < piece.shape[r].length; c++) {
          if (piece.shape[r][c]) {
            const y = piece.y + r;
            const x = piece.x + c;
            if (y >= 0 && y < ROWS && x >= 0 && x < COLS) {
              displayGrid[y][x] = piece.color;
            }
          }
        }
      }
    }
    return displayGrid;
  };

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <Link href="/" className="text-[#888] hover:text-white transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
              <path d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
          <h1 className="text-2xl font-barlow-condensed font-bold text-white">TETRIS DUEL</h1>
          <div className="w-6" />
        </div>

        {/* Betting Screen */}
        {gameState === "betting" && (
          <div className="bg-[#0b1828] border border-[#1a2f4a] rounded-xl p-6">
            <h2 className="text-xl font-bold text-white mb-4 text-center">Wähle deinen Einsatz</h2>
            <div className="grid grid-cols-5 gap-2 mb-6">
              {BET_OPTIONS.map(bet => (
                <button
                  key={bet}
                  onClick={() => setSelectedBet(bet)}
                  className={`py-3 rounded-lg font-bold transition-all ${
                    selectedBet === bet ? "bg-[#00c8ff] text-black" : "bg-[#1a2f4a] text-white hover:bg-[#2a4060]"
                  }`}
                >
                  {bet}€
                </button>
              ))}
            </div>
            <div className="text-center mb-6">
              <p className="text-[#888] text-sm">Möglicher Gewinn</p>
              <p className="text-[#22c55e] text-2xl font-bold">{(selectedBet * 1.9).toFixed(2)}€</p>
            </div>
            <button
              onClick={() => setGameState("ready")}
              className="w-full py-4 bg-[#00c8ff] text-black font-bold rounded-lg hover:bg-[#33d4ff] transition-colors"
            >
              SPIEL STARTEN
            </button>
          </div>
        )}

        {/* Game Screen */}
        {(gameState === "ready" || gameState === "playing" || gameState === "ended") && (
          <div className="bg-[#0b1828] border border-[#1a2f4a] rounded-xl p-6">
            {/* Score Bar */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 bg-[#00c8ff] rounded" />
                <div>
                  <p className="text-xs text-[#888]">Du</p>
                  <p className="text-lg font-bold text-white">{playerScore}</p>
                </div>
              </div>
              <div className="text-center">
                <p className="text-xs text-[#888]">Zeit</p>
                <p className={`text-2xl font-bold ${timeLeft <= 10 ? "text-[#ef4444]" : "text-white"}`}>{timeLeft}s</p>
              </div>
              <div className="flex items-center gap-3">
                <div>
                  <p className="text-xs text-[#888] text-right">Bot</p>
                  <p className="text-lg font-bold text-white text-right">{botScore}</p>
                </div>
                <div className="w-4 h-4 bg-[#f97316] rounded" />
              </div>
            </div>

            {/* Bet Display */}
            <div className="text-center mb-4">
              <span className="px-3 py-1 bg-[#1a2f4a] rounded-full text-sm text-[#00c8ff] font-semibold">
                Einsatz: {selectedBet}€
              </span>
            </div>

            {/* Game Area */}
            <div className="relative flex justify-center">
              <div
                className="border border-[#1a2f4a] rounded-lg overflow-hidden bg-[#091520]"
                style={{ width: COLS * CELL_SIZE + 2, height: ROWS * CELL_SIZE + 2 }}
              >
                {renderGrid().map((row, r) => (
                  <div key={r} className="flex">
                    {row.map((cell, c) => (
                      <div
                        key={c}
                        className="border border-[#1a2f4a]/30"
                        style={{
                          width: CELL_SIZE,
                          height: CELL_SIZE,
                          backgroundColor: cell || "transparent",
                        }}
                      />
                    ))}
                  </div>
                ))}
              </div>

              {/* Ready Overlay */}
              {gameState === "ready" && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/70 rounded-lg">
                  <div className="text-center">
                    <p className="text-[#888] mb-2">Pfeiltasten: Bewegen / Rotieren</p>
                    <p className="text-[#888] mb-4">Räume mehr Reihen als der Bot!</p>
                    <button
                      onClick={startGame}
                      className="px-8 py-3 bg-[#00c8ff] text-black font-bold rounded-lg hover:bg-[#33d4ff] transition-colors"
                    >
                      START
                    </button>
                  </div>
                </div>
              )}

              {/* End Overlay */}
              {gameState === "ended" && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/80 rounded-lg">
                  <div className="text-center">
                    <p className={`text-3xl font-bold mb-2 ${
                      winner === "player" ? "text-[#22c55e]" :
                      winner === "bot" ? "text-[#ef4444]" : "text-[#888]"
                    }`}>
                      {winner === "player" ? "GEWONNEN!" : winner === "bot" ? "VERLOREN" : "UNENTSCHIEDEN"}
                    </p>
                    <p className="text-[#888] mb-2">
                      {playerScore} vs {botScore} Punkte
                    </p>
                    {winner === "player" && (
                      <p className="text-[#22c55e] text-xl font-bold mb-4">+{winAmount}€</p>
                    )}
                    <div className="flex gap-3 justify-center">
                      <button
                        onClick={() => setGameState("betting")}
                        className="px-6 py-2 bg-[#1a2f4a] text-white font-bold rounded-lg hover:bg-[#2a4060] transition-colors"
                      >
                        EINSATZ ÄNDERN
                      </button>
                      <button
                        onClick={startGame}
                        className="px-6 py-2 bg-[#00c8ff] text-black font-bold rounded-lg hover:bg-[#33d4ff] transition-colors"
                      >
                        NOCHMAL
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
