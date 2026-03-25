"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { GameLayout } from "@/components/games/game-layout";

const GRID_SIZE = 20;
const CELL_SIZE = 20;
const CANVAS_SIZE = GRID_SIZE * CELL_SIZE;
const GAME_SPEED = 120;
const GAME_DURATION = 60;

type Direction = "UP" | "DOWN" | "LEFT" | "RIGHT";
type Position = { x: number; y: number };
type GameState = "ready" | "playing" | "ended";

const BET_OPTIONS = [1, 2, 5, 10, 25];

export default function SnakeProGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameState, setGameState] = useState<GameState>("ready");
  const [selectedBet, setSelectedBet] = useState(5);
  const [playerScore, setPlayerScore] = useState(0);
  const [botScore, setBotScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [winner, setWinner] = useState<"player" | "bot" | "draw" | null>(null);

  // Game state refs (to avoid stale closures)
  const playerSnakeRef = useRef<Position[]>([{ x: 5, y: 10 }]);
  const botSnakeRef = useRef<Position[]>([{ x: 14, y: 10 }]);
  const playerDirRef = useRef<Direction>("RIGHT");
  const botDirRef = useRef<Direction>("LEFT");
  const appleRef = useRef<Position>({ x: 10, y: 10 });
  const gameLoopRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const playerAliveRef = useRef(true);
  const botAliveRef = useRef(true);

  // Spawn apple at random position
  const spawnApple = useCallback(() => {
    let newPos: Position;
    do {
      newPos = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
    } while (
      playerSnakeRef.current.some(p => p.x === newPos.x && p.y === newPos.y) ||
      botSnakeRef.current.some(p => p.x === newPos.x && p.y === newPos.y)
    );
    appleRef.current = newPos;
  }, []);

  // Check collision with walls or self
  const checkCollision = useCallback((head: Position, snake: Position[], otherSnake: Position[]) => {
    // Wall collision
    if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
      return true;
    }
    // Self collision (skip head)
    if (snake.slice(1).some(p => p.x === head.x && p.y === head.y)) {
      return true;
    }
    // Other snake collision
    if (otherSnake.some(p => p.x === head.x && p.y === head.y)) {
      return true;
    }
    return false;
  }, []);

  // Bot AI - simple but not too dumb
  const updateBotDirection = useCallback(() => {
    const head = botSnakeRef.current[0];
    const apple = appleRef.current;
    const currentDir = botDirRef.current;

    const possibleDirs: Direction[] = [];

    // Check each direction
    const directions: { dir: Direction; dx: number; dy: number }[] = [
      { dir: "UP", dx: 0, dy: -1 },
      { dir: "DOWN", dx: 0, dy: 1 },
      { dir: "LEFT", dx: -1, dy: 0 },
      { dir: "RIGHT", dx: 1, dy: 0 },
    ];

    for (const { dir, dx, dy } of directions) {
      // Don't go backwards
      if (
        (currentDir === "UP" && dir === "DOWN") ||
        (currentDir === "DOWN" && dir === "UP") ||
        (currentDir === "LEFT" && dir === "RIGHT") ||
        (currentDir === "RIGHT" && dir === "LEFT")
      ) {
        continue;
      }

      const newHead = { x: head.x + dx, y: head.y + dy };

      // Check if safe
      if (!checkCollision(newHead, botSnakeRef.current, playerSnakeRef.current)) {
        possibleDirs.push(dir);
      }
    }

    if (possibleDirs.length === 0) {
      return; // No safe moves
    }

    // 70% chance to move towards apple, 30% random
    if (Math.random() < 0.7) {
      // Try to move towards apple
      let bestDir = possibleDirs[0];
      let bestDist = Infinity;

      for (const dir of possibleDirs) {
        let newX = head.x;
        let newY = head.y;
        if (dir === "UP") newY--;
        if (dir === "DOWN") newY++;
        if (dir === "LEFT") newX--;
        if (dir === "RIGHT") newX++;

        const dist = Math.abs(newX - apple.x) + Math.abs(newY - apple.y);
        if (dist < bestDist) {
          bestDist = dist;
          bestDir = dir;
        }
      }
      botDirRef.current = bestDir;
    } else {
      // Random safe direction
      botDirRef.current = possibleDirs[Math.floor(Math.random() * possibleDirs.length)];
    }
  }, [checkCollision]);

  // Move snake in direction
  const moveSnake = useCallback((snake: Position[], direction: Direction): Position[] => {
    const head = { ...snake[0] };

    switch (direction) {
      case "UP": head.y--; break;
      case "DOWN": head.y++; break;
      case "LEFT": head.x--; break;
      case "RIGHT": head.x++; break;
    }

    return [head, ...snake.slice(0, -1)];
  }, []);

  // Grow snake
  const growSnake = useCallback((snake: Position[]): Position[] => {
    return [...snake, { ...snake[snake.length - 1] }];
  }, []);

  // Draw game
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = "#0b1828";
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    // Draw grid
    ctx.strokeStyle = "#1a2f4a";
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= GRID_SIZE; i++) {
      ctx.beginPath();
      ctx.moveTo(i * CELL_SIZE, 0);
      ctx.lineTo(i * CELL_SIZE, CANVAS_SIZE);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * CELL_SIZE);
      ctx.lineTo(CANVAS_SIZE, i * CELL_SIZE);
      ctx.stroke();
    }

    // Draw apple
    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.arc(
      appleRef.current.x * CELL_SIZE + CELL_SIZE / 2,
      appleRef.current.y * CELL_SIZE + CELL_SIZE / 2,
      CELL_SIZE / 2 - 2,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Draw player snake (blue)
    if (playerAliveRef.current) {
      playerSnakeRef.current.forEach((segment, i) => {
        ctx.fillStyle = i === 0 ? "#00c8ff" : "#0099cc";
        ctx.fillRect(
          segment.x * CELL_SIZE + 1,
          segment.y * CELL_SIZE + 1,
          CELL_SIZE - 2,
          CELL_SIZE - 2
        );
      });
    }

    // Draw bot snake (red/orange)
    if (botAliveRef.current) {
      botSnakeRef.current.forEach((segment, i) => {
        ctx.fillStyle = i === 0 ? "#f97316" : "#ea580c";
        ctx.fillRect(
          segment.x * CELL_SIZE + 1,
          segment.y * CELL_SIZE + 1,
          CELL_SIZE - 2,
          CELL_SIZE - 2
        );
      });
    }
  }, []);

  // Game loop
  const gameLoop = useCallback(() => {
    if (!playerAliveRef.current && !botAliveRef.current) {
      return;
    }

    // Update bot direction
    if (botAliveRef.current) {
      updateBotDirection();
    }

    // Move player
    if (playerAliveRef.current) {
      const newPlayerSnake = moveSnake(playerSnakeRef.current, playerDirRef.current);
      const playerHead = newPlayerSnake[0];

      if (checkCollision(playerHead, playerSnakeRef.current, botSnakeRef.current)) {
        playerAliveRef.current = false;
      } else {
        playerSnakeRef.current = newPlayerSnake;

        // Check apple
        if (playerHead.x === appleRef.current.x && playerHead.y === appleRef.current.y) {
          playerSnakeRef.current = growSnake(playerSnakeRef.current);
          setPlayerScore(s => s + 1);
          spawnApple();
        }
      }
    }

    // Move bot
    if (botAliveRef.current) {
      const newBotSnake = moveSnake(botSnakeRef.current, botDirRef.current);
      const botHead = newBotSnake[0];

      if (checkCollision(botHead, botSnakeRef.current, playerSnakeRef.current)) {
        botAliveRef.current = false;
      } else {
        botSnakeRef.current = newBotSnake;

        // Check apple
        if (botHead.x === appleRef.current.x && botHead.y === appleRef.current.y) {
          botSnakeRef.current = growSnake(botSnakeRef.current);
          setBotScore(s => s + 1);
          spawnApple();
        }
      }
    }

    // Check for game end
    if (!playerAliveRef.current || !botAliveRef.current) {
      endGame();
      return;
    }

    draw();
  }, [updateBotDirection, moveSnake, checkCollision, growSnake, spawnApple, draw]);

  // End game
  const endGame = useCallback(() => {
    if (gameLoopRef.current) {
      clearInterval(gameLoopRef.current);
      gameLoopRef.current = null;
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    // Determine winner
    if (!playerAliveRef.current && !botAliveRef.current) {
      setWinner("draw");
    } else if (!playerAliveRef.current) {
      setWinner("bot");
    } else if (!botAliveRef.current) {
      setWinner("player");
    } else {
      // Time ran out - compare scores
      const pScore = playerSnakeRef.current.length - 1;
      const bScore = botSnakeRef.current.length - 1;
      if (pScore > bScore) setWinner("player");
      else if (bScore > pScore) setWinner("bot");
      else setWinner("draw");
    }

    setGameState("ended");
    draw();
  }, [draw]);

  // Start game
  const startGame = useCallback(() => {
    // Reset state
    playerSnakeRef.current = [{ x: 5, y: 10 }];
    botSnakeRef.current = [{ x: 14, y: 10 }];
    playerDirRef.current = "RIGHT";
    botDirRef.current = "LEFT";
    playerAliveRef.current = true;
    botAliveRef.current = true;
    setPlayerScore(0);
    setBotScore(0);
    setTimeLeft(GAME_DURATION);
    setWinner(null);
    spawnApple();

    setGameState("playing");

    // Start game loop
    gameLoopRef.current = window.setInterval(gameLoop, GAME_SPEED);

    // Start timer
    timerRef.current = window.setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          endGame();
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    draw();
  }, [gameLoop, spawnApple, draw, endGame]);

  // Handle keyboard input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameState !== "playing") return;

      const currentDir = playerDirRef.current;

      switch (e.key) {
        case "ArrowUp":
        case "w":
        case "W":
          if (currentDir !== "DOWN") playerDirRef.current = "UP";
          break;
        case "ArrowDown":
        case "s":
        case "S":
          if (currentDir !== "UP") playerDirRef.current = "DOWN";
          break;
        case "ArrowLeft":
        case "a":
        case "A":
          if (currentDir !== "RIGHT") playerDirRef.current = "LEFT";
          break;
        case "ArrowRight":
        case "d":
        case "D":
          if (currentDir !== "LEFT") playerDirRef.current = "RIGHT";
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [gameState]);

  // Mobile D-pad handler
  const handleDpad = (dir: Direction) => {
    if (gameState !== "playing") return;
    const currentDir = playerDirRef.current;
    if (dir === "UP" && currentDir !== "DOWN") playerDirRef.current = "UP";
    if (dir === "DOWN" && currentDir !== "UP") playerDirRef.current = "DOWN";
    if (dir === "LEFT" && currentDir !== "RIGHT") playerDirRef.current = "LEFT";
    if (dir === "RIGHT" && currentDir !== "LEFT") playerDirRef.current = "RIGHT";
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // Initial draw
  useEffect(() => {
    if (gameState === "ready") {
      draw();
    }
  }, [gameState, draw]);

  const winAmount = winner === "player" ? (selectedBet * 1.9).toFixed(2) : "0.00";

  return (
    <GameLayout gameId="snake-pro" gameName="Snake Pro" betOptions={BET_OPTIONS}>
      {({ mode, selectedBet: bet }) => {
        // Sync bet from layout
        if (bet !== selectedBet) setSelectedBet(bet);
        return (
          <div style={{ width: "100%", padding: "20px" }}>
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
                <p className={`text-2xl font-bold ${timeLeft <= 10 ? "text-[#ef4444]" : "text-white"}`}>
                  {timeLeft}s
                </p>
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

            {/* Canvas Container */}
            <div className="relative flex justify-center">
              <canvas
                ref={canvasRef}
                width={CANVAS_SIZE}
                height={CANVAS_SIZE}
                className="border border-[#1a2f4a] rounded-lg"
              />

              {/* Ready Overlay */}
              {gameState === "ready" && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/70 rounded-lg">
                  <div style={{ textAlign: "center", padding: "24px" }}>
                    <p className="hidden md:block" style={{ color: "#888", marginBottom: "16px", fontSize: "14px" }}>WASD oder Pfeiltasten zum Steuern</p>
                    <p className="md:hidden" style={{ color: "#888", marginBottom: "16px", fontSize: "14px" }}>Joystick zum Steuern</p>
                    <button
                      onClick={startGame}
                      style={{
                        padding: "14px 40px",
                        background: "#00c8ff",
                        color: "#000",
                        border: "none",
                        borderRadius: "12px",
                        fontSize: "16px",
                        fontWeight: 700,
                        cursor: "pointer",
                        letterSpacing: "1px",
                      }}
                    >
                      START
                    </button>
                  </div>
                </div>
              )}

              {/* End Overlay */}
              {gameState === "ended" && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/80 rounded-lg">
                  <div style={{ textAlign: "center", padding: "24px", maxWidth: "300px" }}>
                    <p style={{
                      fontSize: "28px",
                      fontWeight: 900,
                      marginBottom: "8px",
                      fontFamily: "var(--font-barlow-condensed)",
                      color: winner === "player" ? "#22c55e" : winner === "bot" ? "#ef4444" : "#888",
                    }}>
                      {winner === "player" ? "GEWONNEN!" : winner === "bot" ? "VERLOREN" : "UNENTSCHIEDEN"}
                    </p>
                    <p style={{ fontSize: "14px", color: "#888", marginBottom: "8px" }}>
                      {playerScore} vs {botScore}
                    </p>
                    {winner === "player" && (
                      <p style={{ fontSize: "24px", fontWeight: 900, color: "#22c55e", marginBottom: "20px", fontFamily: "var(--font-barlow-condensed)" }}>
                        +{winAmount}€
                      </p>
                    )}
                    <div style={{ display: "flex", gap: "10px", justifyContent: "center" }}>
                      <button
                        onClick={startGame}
                        style={{
                          flex: 1,
                          padding: "14px",
                          background: "#00c8ff",
                          color: "#000",
                          border: "none",
                          borderRadius: "12px",
                          fontSize: "14px",
                          fontWeight: 700,
                          cursor: "pointer",
                        }}
                      >
                        NOCHMAL
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Controls - keyboard hint on desktop, joystick on mobile */}
            {gameState === "playing" && (
              <>
                <p className="hidden md:block text-center text-[#555] text-xs mt-4">
                  WASD oder Pfeiltasten zum Steuern
                </p>
                <div className="md:hidden flex justify-center mt-6 select-none" style={{ touchAction: "none" }}>
                  <div
                    style={{
                      width: "160px",
                      height: "160px",
                      borderRadius: "50%",
                      background: "rgba(30,58,95,0.5)",
                      border: "2px solid #1e3a5f",
                      position: "relative",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                    onTouchStart={(e) => {
                      e.preventDefault();
                      const rect = e.currentTarget.getBoundingClientRect();
                      const cx = rect.left + rect.width / 2;
                      const cy = rect.top + rect.height / 2;
                      const tx = e.touches[0].clientX - cx;
                      const ty = e.touches[0].clientY - cy;
                      if (Math.abs(tx) > Math.abs(ty)) {
                        handleDpad(tx > 0 ? "RIGHT" : "LEFT");
                      } else {
                        handleDpad(ty > 0 ? "DOWN" : "UP");
                      }
                    }}
                    onTouchMove={(e) => {
                      e.preventDefault();
                      const rect = e.currentTarget.getBoundingClientRect();
                      const cx = rect.left + rect.width / 2;
                      const cy = rect.top + rect.height / 2;
                      const tx = e.touches[0].clientX - cx;
                      const ty = e.touches[0].clientY - cy;
                      if (Math.abs(tx) < 10 && Math.abs(ty) < 10) return;
                      if (Math.abs(tx) > Math.abs(ty)) {
                        handleDpad(tx > 0 ? "RIGHT" : "LEFT");
                      } else {
                        handleDpad(ty > 0 ? "DOWN" : "UP");
                      }
                    }}
                  >
                    {/* Direction indicators */}
                    <svg width="20" height="20" fill="none" stroke="#6b8aaa" viewBox="0 0 24 24" strokeWidth="2" style={{ position: "absolute", top: "12px", left: "50%", transform: "translateX(-50%)" }}><path d="M5 15l7-7 7 7"/></svg>
                    <svg width="20" height="20" fill="none" stroke="#6b8aaa" viewBox="0 0 24 24" strokeWidth="2" style={{ position: "absolute", bottom: "12px", left: "50%", transform: "translateX(-50%)" }}><path d="M19 9l-7 7-7-7"/></svg>
                    <svg width="20" height="20" fill="none" stroke="#6b8aaa" viewBox="0 0 24 24" strokeWidth="2" style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)" }}><path d="M15 19l-7-7 7-7"/></svg>
                    <svg width="20" height="20" fill="none" stroke="#6b8aaa" viewBox="0 0 24 24" strokeWidth="2" style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)" }}><path d="M9 5l7 7-7 7"/></svg>
                    {/* Center dot */}
                    <div style={{ width: "48px", height: "48px", borderRadius: "50%", background: "#1e3a5f", border: "2px solid #2a4a6a" }} />
                  </div>
                </div>
              </>
            )}
          </div>
        );
      }}
    </GameLayout>
  );
}
