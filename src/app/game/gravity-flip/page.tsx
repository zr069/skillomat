"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";

const CANVAS_WIDTH = 500;
const CANVAS_HEIGHT = 400;
const PLAYER_SIZE = 20;
const GRAVITY = 0.4;
const OBSTACLE_SPEED = 4;
const BET_OPTIONS = [1, 2, 5, 10, 25];

type GameState = "betting" | "ready" | "playing" | "ended";
type Obstacle = { x: number; y: number; width: number; height: number };

export default function GravityFlipGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameState, setGameState] = useState<GameState>("betting");
  const [selectedBet, setSelectedBet] = useState(5);
  const [playerScore, setPlayerScore] = useState(0);
  const [botScore, setBotScore] = useState(0);
  const [winner, setWinner] = useState<"player" | "bot" | "draw" | null>(null);

  const playerYRef = useRef(CANVAS_HEIGHT / 2);
  const playerVelRef = useRef(0);
  const gravityDirRef = useRef(1); // 1 = down, -1 = up
  const botYRef = useRef(CANVAS_HEIGHT / 2);
  const botVelRef = useRef(0);
  const botGravityRef = useRef(1);
  const obstaclesRef = useRef<Obstacle[]>([]);
  const playerAliveRef = useRef(true);
  const botAliveRef = useRef(true);
  const playerScoreRef = useRef(0);
  const botScoreRef = useRef(0);
  const gameLoopRef = useRef<number | null>(null);
  const obstacleSpawnRef = useRef<number | null>(null);

  const spawnObstacle = useCallback(() => {
    // Create gap obstacle (top and bottom with gap in middle)
    const gapHeight = 100 + Math.random() * 50;
    const gapY = 50 + Math.random() * (CANVAS_HEIGHT - gapHeight - 100);

    obstaclesRef.current.push(
      { x: CANVAS_WIDTH, y: 0, width: 30, height: gapY },
      { x: CANVAS_WIDTH, y: gapY + gapHeight, width: 30, height: CANVAS_HEIGHT - gapY - gapHeight }
    );
  }, []);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = "#091520";
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw obstacles
    ctx.fillStyle = "#ef4444";
    obstaclesRef.current.forEach(obs => {
      ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
    });

    // Draw player
    if (playerAliveRef.current) {
      ctx.fillStyle = "#00c8ff";
      ctx.fillRect(60 - PLAYER_SIZE / 2, playerYRef.current - PLAYER_SIZE / 2, PLAYER_SIZE, PLAYER_SIZE);

      // Gravity indicator
      ctx.fillStyle = gravityDirRef.current > 0 ? "#22c55e" : "#a855f7";
      ctx.beginPath();
      ctx.moveTo(60, playerYRef.current + (gravityDirRef.current > 0 ? 15 : -15));
      ctx.lineTo(55, playerYRef.current + (gravityDirRef.current > 0 ? 5 : -5));
      ctx.lineTo(65, playerYRef.current + (gravityDirRef.current > 0 ? 5 : -5));
      ctx.fill();
    }

    // Draw bot
    if (botAliveRef.current) {
      ctx.fillStyle = "#f97316";
      ctx.fillRect(60 - PLAYER_SIZE / 2, botYRef.current - PLAYER_SIZE / 2, PLAYER_SIZE, PLAYER_SIZE);
    }

    // Draw scores
    ctx.fillStyle = "#fff";
    ctx.font = "bold 16px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(`Du: ${playerScoreRef.current}`, 10, 25);
    ctx.textAlign = "right";
    ctx.fillText(`Bot: ${botScoreRef.current}`, CANVAS_WIDTH - 10, 25);
  }, []);

  const checkCollision = useCallback((y: number): boolean => {
    // Check bounds
    if (y - PLAYER_SIZE / 2 <= 0 || y + PLAYER_SIZE / 2 >= CANVAS_HEIGHT) {
      return true;
    }

    // Check obstacles
    for (const obs of obstaclesRef.current) {
      if (
        60 + PLAYER_SIZE / 2 > obs.x &&
        60 - PLAYER_SIZE / 2 < obs.x + obs.width &&
        y + PLAYER_SIZE / 2 > obs.y &&
        y - PLAYER_SIZE / 2 < obs.y + obs.height
      ) {
        return true;
      }
    }

    return false;
  }, []);

  const flipGravity = useCallback(() => {
    if (playerAliveRef.current && gameState === "playing") {
      gravityDirRef.current *= -1;
      playerVelRef.current = 0;
    }
  }, [gameState]);

  const update = useCallback(() => {
    // Update player
    if (playerAliveRef.current) {
      playerVelRef.current += GRAVITY * gravityDirRef.current;
      playerYRef.current += playerVelRef.current;

      // Clamp to bounds
      playerYRef.current = Math.max(PLAYER_SIZE / 2, Math.min(CANVAS_HEIGHT - PLAYER_SIZE / 2, playerYRef.current));

      if (checkCollision(playerYRef.current)) {
        playerAliveRef.current = false;
      }
    }

    // Update bot (AI that flips gravity to avoid obstacles)
    if (botAliveRef.current) {
      botVelRef.current += GRAVITY * botGravityRef.current;

      // Find next obstacle gap
      const nextObs = obstaclesRef.current.find(o => o.x + o.width > 60 && o.y === 0);
      if (nextObs) {
        const nextBottom = obstaclesRef.current.find(o => o.x === nextObs.x && o.y > 0);
        if (nextBottom) {
          const gapCenter = (nextObs.height + nextBottom.y) / 2;

          // Flip gravity if heading wrong way
          if (botGravityRef.current > 0 && botYRef.current > gapCenter + 30 && Math.random() < 0.3) {
            botGravityRef.current = -1;
            botVelRef.current = 0;
          } else if (botGravityRef.current < 0 && botYRef.current < gapCenter - 30 && Math.random() < 0.3) {
            botGravityRef.current = 1;
            botVelRef.current = 0;
          }
        }
      }

      botYRef.current += botVelRef.current;
      botYRef.current = Math.max(PLAYER_SIZE / 2, Math.min(CANVAS_HEIGHT - PLAYER_SIZE / 2, botYRef.current));

      if (checkCollision(botYRef.current)) {
        botAliveRef.current = false;
      }
    }

    // Update obstacles
    for (let i = obstaclesRef.current.length - 1; i >= 0; i--) {
      obstaclesRef.current[i].x -= OBSTACLE_SPEED;

      // Score when passing obstacle
      if (obstaclesRef.current[i].x + obstaclesRef.current[i].width < 60 &&
          obstaclesRef.current[i].x + obstaclesRef.current[i].width >= 60 - OBSTACLE_SPEED &&
          obstaclesRef.current[i].y === 0) {
        if (playerAliveRef.current) {
          playerScoreRef.current++;
          setPlayerScore(playerScoreRef.current);
        }
        if (botAliveRef.current) {
          botScoreRef.current++;
          setBotScore(botScoreRef.current);
        }
      }

      // Remove off-screen
      if (obstaclesRef.current[i].x + obstaclesRef.current[i].width < 0) {
        obstaclesRef.current.splice(i, 1);
      }
    }

    // Check game over
    if (!playerAliveRef.current && !botAliveRef.current) {
      endGame();
    }
  }, [checkCollision]);

  const gameLoop = useCallback(() => {
    update();
    draw();
    gameLoopRef.current = requestAnimationFrame(gameLoop);
  }, [update, draw]);

  const endGame = useCallback(() => {
    if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
    if (obstacleSpawnRef.current) clearInterval(obstacleSpawnRef.current);
    gameLoopRef.current = null;
    obstacleSpawnRef.current = null;
    setGameState("ended");
  }, []);

  const startGame = useCallback(() => {
    setPlayerScore(0);
    setBotScore(0);
    setWinner(null);
    playerScoreRef.current = 0;
    botScoreRef.current = 0;
    playerYRef.current = CANVAS_HEIGHT / 2;
    playerVelRef.current = 0;
    gravityDirRef.current = 1;
    botYRef.current = CANVAS_HEIGHT / 2 + 30;
    botVelRef.current = 0;
    botGravityRef.current = 1;
    obstaclesRef.current = [];
    playerAliveRef.current = true;
    botAliveRef.current = true;

    setGameState("playing");

    // Spawn obstacles
    setTimeout(spawnObstacle, 1000);
    obstacleSpawnRef.current = window.setInterval(spawnObstacle, 2000);

    gameLoopRef.current = requestAnimationFrame(gameLoop);
  }, [spawnObstacle, gameLoop]);

  // Determine winner when game ends
  useEffect(() => {
    if (gameState === "ended") {
      if (playerScoreRef.current > botScoreRef.current) setWinner("player");
      else if (botScoreRef.current > playerScoreRef.current) setWinner("bot");
      else setWinner("draw");
    }
  }, [gameState]);

  // Keyboard/touch controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault();
        flipGravity();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [flipGravity]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
      if (obstacleSpawnRef.current) clearInterval(obstacleSpawnRef.current);
    };
  }, []);

  // Initial draw
  useEffect(() => {
    if (gameState === "ready") {
      playerYRef.current = CANVAS_HEIGHT / 2;
      botYRef.current = CANVAS_HEIGHT / 2 + 30;
      obstaclesRef.current = [];
      draw();
    }
  }, [gameState, draw]);

  const winAmount = winner === "player" ? (selectedBet * 1.9).toFixed(2) : "0.00";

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
          <h1 className="text-2xl font-barlow-condensed font-bold text-white">GRAVITY FLIP</h1>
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
                <p className="text-xs text-[#888]">Status</p>
                <p className="text-sm font-bold text-white">
                  {gameState === "playing" ? (playerAliveRef.current ? "Aktiv" : "Raus") : "-"}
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

            {/* Game Area */}
            <div className="relative flex justify-center">
              <canvas
                ref={canvasRef}
                width={CANVAS_WIDTH}
                height={CANVAS_HEIGHT}
                className="border border-[#1a2f4a] rounded-lg cursor-pointer"
                onClick={flipGravity}
              />

              {/* Ready Overlay */}
              {gameState === "ready" && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/70 rounded-lg">
                  <div className="text-center">
                    <p className="text-[#888] mb-2">Drücke SPACE oder klicke um die Schwerkraft umzukehren</p>
                    <p className="text-[#888] mb-4">Überlebe länger als der Bot!</p>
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
                      {playerScore} vs {botScore} Hindernisse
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
