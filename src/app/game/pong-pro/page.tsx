"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";

const CANVAS_WIDTH = 600;
const CANVAS_HEIGHT = 400;
const PADDLE_WIDTH = 10;
const PADDLE_HEIGHT = 80;
const BALL_SIZE = 10;
const PADDLE_SPEED = 8;
const BALL_SPEED = 6;
const GAME_DURATION = 60;
const BET_OPTIONS = [1, 2, 5, 10, 25];

type GameState = "betting" | "ready" | "playing" | "ended";

export default function PongProGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameState, setGameState] = useState<GameState>("betting");
  const [selectedBet, setSelectedBet] = useState(5);
  const [playerScore, setPlayerScore] = useState(0);
  const [botScore, setBotScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [winner, setWinner] = useState<"player" | "bot" | "draw" | null>(null);

  const gameLoopRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const keysRef = useRef<Set<string>>(new Set());

  // Game state refs
  const playerYRef = useRef(CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2);
  const botYRef = useRef(CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2);
  const ballRef = useRef({
    x: CANVAS_WIDTH / 2,
    y: CANVAS_HEIGHT / 2,
    dx: BALL_SPEED,
    dy: BALL_SPEED * (Math.random() > 0.5 ? 1 : -1),
  });
  const playerScoreRef = useRef(0);
  const botScoreRef = useRef(0);

  const resetBall = useCallback((direction: number) => {
    ballRef.current = {
      x: CANVAS_WIDTH / 2,
      y: CANVAS_HEIGHT / 2,
      dx: BALL_SPEED * direction,
      dy: BALL_SPEED * (Math.random() > 0.5 ? 1 : -1) * (0.5 + Math.random() * 0.5),
    };
  }, []);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = "#091520";
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw center line
    ctx.setLineDash([10, 10]);
    ctx.strokeStyle = "#1a2f4a";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(CANVAS_WIDTH / 2, 0);
    ctx.lineTo(CANVAS_WIDTH / 2, CANVAS_HEIGHT);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw paddles
    ctx.fillStyle = "#00c8ff";
    ctx.fillRect(20, playerYRef.current, PADDLE_WIDTH, PADDLE_HEIGHT);

    ctx.fillStyle = "#f97316";
    ctx.fillRect(CANVAS_WIDTH - 30, botYRef.current, PADDLE_WIDTH, PADDLE_HEIGHT);

    // Draw ball
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(ballRef.current.x, ballRef.current.y, BALL_SIZE / 2, 0, Math.PI * 2);
    ctx.fill();
  }, []);

  const update = useCallback(() => {
    // Player movement
    if (keysRef.current.has("ArrowUp") || keysRef.current.has("w")) {
      playerYRef.current = Math.max(0, playerYRef.current - PADDLE_SPEED);
    }
    if (keysRef.current.has("ArrowDown") || keysRef.current.has("s")) {
      playerYRef.current = Math.min(CANVAS_HEIGHT - PADDLE_HEIGHT, playerYRef.current + PADDLE_SPEED);
    }

    // Bot AI - follows ball with some delay/error
    const botCenter = botYRef.current + PADDLE_HEIGHT / 2;
    const ballY = ballRef.current.y;
    const diff = ballY - botCenter;
    const botSpeed = PADDLE_SPEED * 0.7; // Slightly slower than player

    if (Math.abs(diff) > 10) {
      if (diff > 0) {
        botYRef.current = Math.min(CANVAS_HEIGHT - PADDLE_HEIGHT, botYRef.current + botSpeed);
      } else {
        botYRef.current = Math.max(0, botYRef.current - botSpeed);
      }
    }

    // Ball movement
    const ball = ballRef.current;
    ball.x += ball.dx;
    ball.y += ball.dy;

    // Top/bottom collision
    if (ball.y <= BALL_SIZE / 2 || ball.y >= CANVAS_HEIGHT - BALL_SIZE / 2) {
      ball.dy = -ball.dy;
      ball.y = Math.max(BALL_SIZE / 2, Math.min(CANVAS_HEIGHT - BALL_SIZE / 2, ball.y));
    }

    // Player paddle collision
    if (
      ball.x - BALL_SIZE / 2 <= 30 &&
      ball.x + BALL_SIZE / 2 >= 20 &&
      ball.y >= playerYRef.current &&
      ball.y <= playerYRef.current + PADDLE_HEIGHT
    ) {
      ball.dx = Math.abs(ball.dx) * 1.05; // Speed up slightly
      const hitPos = (ball.y - playerYRef.current) / PADDLE_HEIGHT - 0.5;
      ball.dy = hitPos * BALL_SPEED * 2;
    }

    // Bot paddle collision
    if (
      ball.x + BALL_SIZE / 2 >= CANVAS_WIDTH - 30 &&
      ball.x - BALL_SIZE / 2 <= CANVAS_WIDTH - 20 &&
      ball.y >= botYRef.current &&
      ball.y <= botYRef.current + PADDLE_HEIGHT
    ) {
      ball.dx = -Math.abs(ball.dx) * 1.05; // Speed up slightly
      const hitPos = (ball.y - botYRef.current) / PADDLE_HEIGHT - 0.5;
      ball.dy = hitPos * BALL_SPEED * 2;
    }

    // Score - ball goes past paddle
    if (ball.x < 0) {
      botScoreRef.current++;
      setBotScore(botScoreRef.current);
      resetBall(1);
    }
    if (ball.x > CANVAS_WIDTH) {
      playerScoreRef.current++;
      setPlayerScore(playerScoreRef.current);
      resetBall(-1);
    }
  }, [resetBall]);

  const gameLoop = useCallback(() => {
    update();
    draw();
    gameLoopRef.current = requestAnimationFrame(gameLoop);
  }, [update, draw]);

  const endGame = useCallback(() => {
    if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
    if (timerRef.current) clearInterval(timerRef.current);
    gameLoopRef.current = null;
    timerRef.current = null;
    setGameState("ended");
  }, []);

  const startGame = useCallback(() => {
    setPlayerScore(0);
    setBotScore(0);
    setTimeLeft(GAME_DURATION);
    setWinner(null);
    playerScoreRef.current = 0;
    botScoreRef.current = 0;
    playerYRef.current = CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2;
    botYRef.current = CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2;
    resetBall(Math.random() > 0.5 ? 1 : -1);

    setGameState("playing");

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

    // Start game loop
    gameLoopRef.current = requestAnimationFrame(gameLoop);
  }, [resetBall, endGame, gameLoop]);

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
      if (["ArrowUp", "ArrowDown", "w", "s"].includes(e.key)) {
        e.preventDefault();
        keysRef.current.add(e.key);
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
  }, []);

  // Cleanup
  useEffect(() => {
    return () => {
      if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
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
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <Link href="/" className="text-[#888] hover:text-white transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
              <path d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
          <h1 className="text-2xl font-barlow-condensed font-bold text-white">PONG PRO</h1>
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
              <canvas
                ref={canvasRef}
                width={CANVAS_WIDTH}
                height={CANVAS_HEIGHT}
                className="border border-[#1a2f4a] rounded-lg"
              />

              {/* Ready Overlay */}
              {gameState === "ready" && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/70 rounded-lg">
                  <div className="text-center">
                    <p className="text-[#888] mb-2">Steuerung: W/S oder Pfeiltasten</p>
                    <p className="text-[#888] mb-4">Erziele mehr Punkte als der Bot!</p>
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
                      {playerScore} : {botScore}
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
