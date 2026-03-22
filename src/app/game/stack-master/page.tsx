"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";

const CANVAS_WIDTH = 400;
const CANVAS_HEIGHT = 500;
const INITIAL_BLOCK_WIDTH = 200;
const BLOCK_HEIGHT = 30;
const BLOCK_SPEED = 4;
const BET_OPTIONS = [1, 2, 5, 10, 25];

type GameState = "betting" | "ready" | "playing" | "ended";
type Block = { x: number; width: number; color: string };

const COLORS = ["#00c8ff", "#22c55e", "#f97316", "#a855f7", "#eab308", "#ef4444", "#3b82f6"];

export default function StackMasterGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameState, setGameState] = useState<GameState>("betting");
  const [selectedBet, setSelectedBet] = useState(5);
  const [playerScore, setPlayerScore] = useState(0);
  const [botScore, setBotScore] = useState(0);
  const [winner, setWinner] = useState<"player" | "bot" | "draw" | null>(null);

  const blocksRef = useRef<Block[]>([]);
  const currentBlockRef = useRef<Block | null>(null);
  const directionRef = useRef(1);
  const gameLoopRef = useRef<number | null>(null);
  const isPlayerTurnRef = useRef(true);
  const gameOverRef = useRef(false);
  const playerScoreRef = useRef(0);
  const botScoreRef = useRef(0);

  const getBlockY = useCallback((index: number) => {
    return CANVAS_HEIGHT - (index + 1) * BLOCK_HEIGHT;
  }, []);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = "#091520";
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw stacked blocks
    blocksRef.current.forEach((block, index) => {
      ctx.fillStyle = block.color;
      ctx.fillRect(block.x, getBlockY(index), block.width, BLOCK_HEIGHT - 2);
    });

    // Draw current moving block
    if (currentBlockRef.current) {
      const y = getBlockY(blocksRef.current.length);
      ctx.fillStyle = currentBlockRef.current.color;
      ctx.fillRect(currentBlockRef.current.x, y, currentBlockRef.current.width, BLOCK_HEIGHT - 2);
    }

    // Draw turn indicator
    ctx.fillStyle = "#888";
    ctx.font = "14px sans-serif";
    ctx.textAlign = "center";
    if (!gameOverRef.current && currentBlockRef.current) {
      ctx.fillText(
        isPlayerTurnRef.current ? "Dein Zug - Drücke SPACE" : "Bot ist dran...",
        CANVAS_WIDTH / 2,
        30
      );
    }
  }, [getBlockY]);

  const spawnBlock = useCallback(() => {
    const prevBlock = blocksRef.current[blocksRef.current.length - 1];
    const width = prevBlock ? prevBlock.width : INITIAL_BLOCK_WIDTH;
    const color = COLORS[blocksRef.current.length % COLORS.length];

    currentBlockRef.current = {
      x: directionRef.current > 0 ? -width : CANVAS_WIDTH,
      width,
      color,
    };
    directionRef.current *= -1;
  }, []);

  const placeBlock = useCallback(() => {
    if (!currentBlockRef.current || gameOverRef.current) return;

    const current = currentBlockRef.current;
    const prevBlock = blocksRef.current[blocksRef.current.length - 1];

    if (!prevBlock) {
      // First block - just place it
      blocksRef.current.push({ ...current });
      if (isPlayerTurnRef.current) {
        playerScoreRef.current++;
        setPlayerScore(playerScoreRef.current);
      } else {
        botScoreRef.current++;
        setBotScore(botScoreRef.current);
      }
    } else {
      // Calculate overlap
      const overlapStart = Math.max(current.x, prevBlock.x);
      const overlapEnd = Math.min(current.x + current.width, prevBlock.x + prevBlock.width);
      const overlapWidth = overlapEnd - overlapStart;

      if (overlapWidth <= 0) {
        // No overlap - game over for current player
        gameOverRef.current = true;
        endGame();
        return;
      }

      // Add the overlapping portion
      blocksRef.current.push({
        x: overlapStart,
        width: overlapWidth,
        color: current.color,
      });

      if (isPlayerTurnRef.current) {
        playerScoreRef.current++;
        setPlayerScore(playerScoreRef.current);
      } else {
        botScoreRef.current++;
        setBotScore(botScoreRef.current);
      }

      // Check if block is too small
      if (overlapWidth < 10) {
        gameOverRef.current = true;
        endGame();
        return;
      }
    }

    // Switch turns
    isPlayerTurnRef.current = !isPlayerTurnRef.current;
    currentBlockRef.current = null;

    // Check if tower is complete
    if (blocksRef.current.length >= 15) {
      gameOverRef.current = true;
      endGame();
      return;
    }

    // Spawn next block after delay
    setTimeout(() => {
      if (!gameOverRef.current) {
        spawnBlock();

        // Bot places after delay
        if (!isPlayerTurnRef.current) {
          const botDelay = 500 + Math.random() * 1000;
          setTimeout(() => {
            if (!gameOverRef.current && !isPlayerTurnRef.current) {
              placeBlock();
            }
          }, botDelay);
        }
      }
    }, 300);
  }, [spawnBlock]);

  const update = useCallback(() => {
    if (!currentBlockRef.current || gameOverRef.current) return;

    const block = currentBlockRef.current;
    block.x += BLOCK_SPEED * directionRef.current;

    // Bounce off walls
    if (block.x <= -block.width) {
      directionRef.current = 1;
    } else if (block.x >= CANVAS_WIDTH) {
      directionRef.current = -1;
    }
  }, []);

  const gameLoop = useCallback(() => {
    update();
    draw();
    gameLoopRef.current = requestAnimationFrame(gameLoop);
  }, [update, draw]);

  const endGame = useCallback(() => {
    if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
    gameLoopRef.current = null;
    setGameState("ended");
  }, []);

  const startGame = useCallback(() => {
    setPlayerScore(0);
    setBotScore(0);
    setWinner(null);
    playerScoreRef.current = 0;
    botScoreRef.current = 0;
    blocksRef.current = [];
    currentBlockRef.current = null;
    directionRef.current = 1;
    isPlayerTurnRef.current = true;
    gameOverRef.current = false;

    setGameState("playing");
    spawnBlock();
    gameLoopRef.current = requestAnimationFrame(gameLoop);
  }, [spawnBlock, gameLoop]);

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
      if (e.code === "Space" && gameState === "playing" && isPlayerTurnRef.current && !gameOverRef.current) {
        e.preventDefault();
        placeBlock();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [gameState, placeBlock]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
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
          <h1 className="text-2xl font-barlow-condensed font-bold text-white">STACK MASTER</h1>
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
                <p className="text-xs text-[#888]">Blöcke</p>
                <p className="text-2xl font-bold text-white">{blocksRef.current.length}/15</p>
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
                onClick={() => {
                  if (gameState === "playing" && isPlayerTurnRef.current && !gameOverRef.current) {
                    placeBlock();
                  }
                }}
              />

              {/* Ready Overlay */}
              {gameState === "ready" && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/70 rounded-lg">
                  <div className="text-center">
                    <p className="text-[#888] mb-2">Stapel die Blöcke präzise!</p>
                    <p className="text-[#888] mb-4">Drücke SPACE oder klicke zum Platzieren</p>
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
                      {playerScore} vs {botScore} Blöcke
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
