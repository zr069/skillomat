"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";

const CANVAS_WIDTH = 500;
const CANVAS_HEIGHT = 400;
const PLAYER_SIZE = 30;
const COIN_SIZE = 20;
const OBSTACLE_WIDTH = 40;
const OBSTACLE_HEIGHT = 60;
const GAME_DURATION = 45;
const BET_OPTIONS = [1, 2, 5, 10, 25];

type GameState = "betting" | "ready" | "playing" | "ended";
type Coin = { x: number; y: number; collected: boolean };
type Obstacle = { x: number; y: number };

export default function CoinRunnerGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameState, setGameState] = useState<GameState>("betting");
  const [selectedBet, setSelectedBet] = useState(5);
  const [playerScore, setPlayerScore] = useState(0);
  const [botScore, setBotScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [winner, setWinner] = useState<"player" | "bot" | "draw" | null>(null);

  const playerXRef = useRef(CANVAS_WIDTH / 4);
  const playerYRef = useRef(CANVAS_HEIGHT / 2);
  const botXRef = useRef(CANVAS_WIDTH * 3 / 4);
  const botYRef = useRef(CANVAS_HEIGHT / 2);
  const coinsRef = useRef<Coin[]>([]);
  const obstaclesRef = useRef<Obstacle[]>([]);
  const playerScoreRef = useRef(0);
  const botScoreRef = useRef(0);
  const keysRef = useRef<Set<string>>(new Set());
  const gameLoopRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const spawnRef = useRef<number | null>(null);

  const spawnCoin = useCallback(() => {
    coinsRef.current.push({
      x: 50 + Math.random() * (CANVAS_WIDTH - 100),
      y: 50 + Math.random() * (CANVAS_HEIGHT - 100),
      collected: false,
    });
  }, []);

  const spawnObstacle = useCallback(() => {
    obstaclesRef.current.push({
      x: Math.random() * (CANVAS_WIDTH - OBSTACLE_WIDTH),
      y: -OBSTACLE_HEIGHT,
    });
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
      ctx.fillRect(obs.x, obs.y, OBSTACLE_WIDTH, OBSTACLE_HEIGHT);
    });

    // Draw coins
    ctx.fillStyle = "#eab308";
    coinsRef.current.forEach(coin => {
      if (!coin.collected) {
        ctx.beginPath();
        ctx.arc(coin.x, coin.y, COIN_SIZE / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fef08a";
        ctx.beginPath();
        ctx.arc(coin.x - 3, coin.y - 3, COIN_SIZE / 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#eab308";
      }
    });

    // Draw player
    ctx.fillStyle = "#00c8ff";
    ctx.beginPath();
    ctx.arc(playerXRef.current, playerYRef.current, PLAYER_SIZE / 2, 0, Math.PI * 2);
    ctx.fill();

    // Draw bot
    ctx.fillStyle = "#f97316";
    ctx.beginPath();
    ctx.arc(botXRef.current, botYRef.current, PLAYER_SIZE / 2, 0, Math.PI * 2);
    ctx.fill();
  }, []);

  const checkCoinCollision = useCallback((x: number, y: number, isPlayer: boolean) => {
    coinsRef.current.forEach(coin => {
      if (coin.collected) return;
      const dx = coin.x - x;
      const dy = coin.y - y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < (PLAYER_SIZE + COIN_SIZE) / 2) {
        coin.collected = true;
        if (isPlayer) {
          playerScoreRef.current += 10;
          setPlayerScore(playerScoreRef.current);
        } else {
          botScoreRef.current += 10;
          setBotScore(botScoreRef.current);
        }
      }
    });
  }, []);

  const update = useCallback(() => {
    const speed = 5;

    // Player movement
    if (keysRef.current.has("ArrowUp") || keysRef.current.has("w")) {
      playerYRef.current = Math.max(PLAYER_SIZE / 2, playerYRef.current - speed);
    }
    if (keysRef.current.has("ArrowDown") || keysRef.current.has("s")) {
      playerYRef.current = Math.min(CANVAS_HEIGHT - PLAYER_SIZE / 2, playerYRef.current + speed);
    }
    if (keysRef.current.has("ArrowLeft") || keysRef.current.has("a")) {
      playerXRef.current = Math.max(PLAYER_SIZE / 2, playerXRef.current - speed);
    }
    if (keysRef.current.has("ArrowRight") || keysRef.current.has("d")) {
      playerXRef.current = Math.min(CANVAS_WIDTH - PLAYER_SIZE / 2, playerXRef.current + speed);
    }

    // Bot AI - move towards nearest uncollected coin
    const uncollectedCoins = coinsRef.current.filter(c => !c.collected);
    if (uncollectedCoins.length > 0) {
      let nearestCoin = uncollectedCoins[0];
      let nearestDist = Infinity;
      uncollectedCoins.forEach(coin => {
        const dx = coin.x - botXRef.current;
        const dy = coin.y - botYRef.current;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < nearestDist) {
          nearestDist = dist;
          nearestCoin = coin;
        }
      });

      const botSpeed = 3.5; // Slightly slower than player
      const dx = nearestCoin.x - botXRef.current;
      const dy = nearestCoin.y - botYRef.current;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > 1) {
        botXRef.current += (dx / dist) * botSpeed;
        botYRef.current += (dy / dist) * botSpeed;
      }
    }

    // Clamp bot position
    botXRef.current = Math.max(PLAYER_SIZE / 2, Math.min(CANVAS_WIDTH - PLAYER_SIZE / 2, botXRef.current));
    botYRef.current = Math.max(PLAYER_SIZE / 2, Math.min(CANVAS_HEIGHT - PLAYER_SIZE / 2, botYRef.current));

    // Update obstacles
    obstaclesRef.current.forEach(obs => {
      obs.y += 2;
    });
    obstaclesRef.current = obstaclesRef.current.filter(obs => obs.y < CANVAS_HEIGHT + OBSTACLE_HEIGHT);

    // Check coin collisions
    checkCoinCollision(playerXRef.current, playerYRef.current, true);
    checkCoinCollision(botXRef.current, botYRef.current, false);

    // Remove collected coins
    coinsRef.current = coinsRef.current.filter(c => !c.collected);
  }, [checkCoinCollision]);

  const gameLoop = useCallback(() => {
    update();
    draw();
    gameLoopRef.current = requestAnimationFrame(gameLoop);
  }, [update, draw]);

  const endGame = useCallback(() => {
    if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
    if (timerRef.current) clearInterval(timerRef.current);
    if (spawnRef.current) clearInterval(spawnRef.current);
    gameLoopRef.current = null;
    timerRef.current = null;
    spawnRef.current = null;
    setGameState("ended");
  }, []);

  const startGame = useCallback(() => {
    setPlayerScore(0);
    setBotScore(0);
    setTimeLeft(GAME_DURATION);
    setWinner(null);
    playerScoreRef.current = 0;
    botScoreRef.current = 0;
    playerXRef.current = CANVAS_WIDTH / 4;
    playerYRef.current = CANVAS_HEIGHT / 2;
    botXRef.current = CANVAS_WIDTH * 3 / 4;
    botYRef.current = CANVAS_HEIGHT / 2;
    coinsRef.current = [];
    obstaclesRef.current = [];

    // Spawn initial coins
    for (let i = 0; i < 5; i++) {
      spawnCoin();
    }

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

    // Spawn coins periodically
    spawnRef.current = window.setInterval(() => {
      if (coinsRef.current.filter(c => !c.collected).length < 8) {
        spawnCoin();
      }
    }, 1000);

    gameLoopRef.current = requestAnimationFrame(gameLoop);
  }, [spawnCoin, endGame, gameLoop]);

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
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "w", "a", "s", "d"].includes(e.key)) {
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
      if (spawnRef.current) clearInterval(spawnRef.current);
    };
  }, []);

  // Initial draw
  useEffect(() => {
    if (gameState === "ready") {
      playerXRef.current = CANVAS_WIDTH / 4;
      playerYRef.current = CANVAS_HEIGHT / 2;
      botXRef.current = CANVAS_WIDTH * 3 / 4;
      botYRef.current = CANVAS_HEIGHT / 2;
      coinsRef.current = [];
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
          <h1 className="text-2xl font-barlow-condensed font-bold text-white">COIN RUNNER</h1>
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
                <p className="text-xs text-[#888]">Zeit</p>
                <p className={`text-2xl font-bold ${timeLeft <= 10 ? "text-[#ef4444]" : "text-white"}`}>{timeLeft}s</p>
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
                className="border border-[#1a2f4a] rounded-lg"
              />

              {/* Ready Overlay */}
              {gameState === "ready" && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/70 rounded-lg">
                  <div className="text-center">
                    <p className="text-[#888] mb-2">Sammle die goldenen Münzen!</p>
                    <p className="text-[#888] mb-4">WASD oder Pfeiltasten zum Bewegen</p>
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
