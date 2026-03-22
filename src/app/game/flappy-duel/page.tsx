"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";

const CANVAS_WIDTH = 400;
const CANVAS_HEIGHT = 500;
const BIRD_SIZE = 20;
const GRAVITY = 0.5;
const JUMP_FORCE = -8;
const PIPE_WIDTH = 50;
const PIPE_GAP = 150;
const PIPE_SPEED = 3;
const BET_OPTIONS = [1, 2, 5, 10, 25];

type GameState = "betting" | "ready" | "playing" | "ended";
type Pipe = { x: number; topHeight: number };

export default function FlappyDuelGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameState, setGameState] = useState<GameState>("betting");
  const [selectedBet, setSelectedBet] = useState(5);
  const [playerScore, setPlayerScore] = useState(0);
  const [botScore, setBotScore] = useState(0);
  const [winner, setWinner] = useState<"player" | "bot" | "draw" | null>(null);

  const playerYRef = useRef(CANVAS_HEIGHT / 2);
  const playerVelRef = useRef(0);
  const botYRef = useRef(CANVAS_HEIGHT / 2);
  const botVelRef = useRef(0);
  const pipesRef = useRef<Pipe[]>([]);
  const playerAliveRef = useRef(true);
  const botAliveRef = useRef(true);
  const playerScoreRef = useRef(0);
  const botScoreRef = useRef(0);
  const gameLoopRef = useRef<number | null>(null);
  const pipeSpawnRef = useRef<number | null>(null);

  const spawnPipe = useCallback(() => {
    const topHeight = 50 + Math.random() * (CANVAS_HEIGHT - PIPE_GAP - 100);
    pipesRef.current.push({ x: CANVAS_WIDTH, topHeight });
  }, []);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = "#091520";
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw pipes
    ctx.fillStyle = "#22c55e";
    pipesRef.current.forEach(pipe => {
      // Top pipe
      ctx.fillRect(pipe.x, 0, PIPE_WIDTH, pipe.topHeight);
      // Bottom pipe
      const bottomY = pipe.topHeight + PIPE_GAP;
      ctx.fillRect(pipe.x, bottomY, PIPE_WIDTH, CANVAS_HEIGHT - bottomY);
    });

    // Draw player bird
    if (playerAliveRef.current) {
      ctx.fillStyle = "#00c8ff";
      ctx.beginPath();
      ctx.arc(80, playerYRef.current, BIRD_SIZE / 2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw bot bird
    if (botAliveRef.current) {
      ctx.fillStyle = "#f97316";
      ctx.beginPath();
      ctx.arc(80, botYRef.current, BIRD_SIZE / 2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw scores
    ctx.fillStyle = "#fff";
    ctx.font = "bold 20px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(`Du: ${playerScoreRef.current}`, 10, 30);
    ctx.textAlign = "right";
    ctx.fillText(`Bot: ${botScoreRef.current}`, CANVAS_WIDTH - 10, 30);
  }, []);

  const checkCollision = useCallback((y: number): boolean => {
    // Check ceiling/floor
    if (y - BIRD_SIZE / 2 <= 0 || y + BIRD_SIZE / 2 >= CANVAS_HEIGHT) {
      return true;
    }

    // Check pipes
    for (const pipe of pipesRef.current) {
      if (pipe.x < 80 + BIRD_SIZE / 2 && pipe.x + PIPE_WIDTH > 80 - BIRD_SIZE / 2) {
        if (y - BIRD_SIZE / 2 < pipe.topHeight || y + BIRD_SIZE / 2 > pipe.topHeight + PIPE_GAP) {
          return true;
        }
      }
    }

    return false;
  }, []);

  const update = useCallback(() => {
    // Update player
    if (playerAliveRef.current) {
      playerVelRef.current += GRAVITY;
      playerYRef.current += playerVelRef.current;

      if (checkCollision(playerYRef.current)) {
        playerAliveRef.current = false;
      }
    }

    // Update bot (AI that tries to stay in the middle of gaps)
    if (botAliveRef.current) {
      botVelRef.current += GRAVITY;

      // Find next pipe
      const nextPipe = pipesRef.current.find(p => p.x + PIPE_WIDTH > 80);
      if (nextPipe) {
        const targetY = nextPipe.topHeight + PIPE_GAP / 2;
        // Jump if below target (with some tolerance and randomness)
        if (botYRef.current > targetY + 20 && Math.random() < 0.8) {
          botVelRef.current = JUMP_FORCE;
        }
      } else if (botYRef.current > CANVAS_HEIGHT / 2 + 30) {
        botVelRef.current = JUMP_FORCE;
      }

      botYRef.current += botVelRef.current;

      if (checkCollision(botYRef.current)) {
        botAliveRef.current = false;
      }
    }

    // Update pipes
    for (let i = pipesRef.current.length - 1; i >= 0; i--) {
      pipesRef.current[i].x -= PIPE_SPEED;

      // Score when passing pipe
      if (pipesRef.current[i].x + PIPE_WIDTH < 80 && pipesRef.current[i].x + PIPE_WIDTH >= 80 - PIPE_SPEED) {
        if (playerAliveRef.current) {
          playerScoreRef.current++;
          setPlayerScore(playerScoreRef.current);
        }
        if (botAliveRef.current) {
          botScoreRef.current++;
          setBotScore(botScoreRef.current);
        }
      }

      // Remove off-screen pipes
      if (pipesRef.current[i].x + PIPE_WIDTH < 0) {
        pipesRef.current.splice(i, 1);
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

  const jump = useCallback(() => {
    if (playerAliveRef.current && gameState === "playing") {
      playerVelRef.current = JUMP_FORCE;
    }
  }, [gameState]);

  const endGame = useCallback(() => {
    if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
    if (pipeSpawnRef.current) clearInterval(pipeSpawnRef.current);
    gameLoopRef.current = null;
    pipeSpawnRef.current = null;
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
    botYRef.current = CANVAS_HEIGHT / 2 + 40;
    botVelRef.current = 0;
    pipesRef.current = [];
    playerAliveRef.current = true;
    botAliveRef.current = true;

    setGameState("playing");

    // Spawn pipes periodically
    spawnPipe();
    pipeSpawnRef.current = window.setInterval(spawnPipe, 1800);

    gameLoopRef.current = requestAnimationFrame(gameLoop);
  }, [spawnPipe, gameLoop]);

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
        jump();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [jump]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
      if (pipeSpawnRef.current) clearInterval(pipeSpawnRef.current);
    };
  }, []);

  // Initial draw
  useEffect(() => {
    if (gameState === "ready") {
      playerYRef.current = CANVAS_HEIGHT / 2;
      botYRef.current = CANVAS_HEIGHT / 2 + 40;
      pipesRef.current = [];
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
          <h1 className="text-2xl font-barlow-condensed font-bold text-white">FLAPPY DUEL</h1>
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
                <div className="w-4 h-4 bg-[#00c8ff] rounded-full" />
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
                <div className="w-4 h-4 bg-[#f97316] rounded-full" />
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
                onClick={jump}
              />

              {/* Ready Overlay */}
              {gameState === "ready" && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/70 rounded-lg">
                  <div className="text-center">
                    <p className="text-[#888] mb-2">Drücke SPACE oder klicke zum Springen</p>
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
                      {playerScore} vs {botScore} Pipes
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
