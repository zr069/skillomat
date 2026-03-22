"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";

const GAME_DURATION = 30;
const TARGET_SIZE_MIN = 30;
const TARGET_SIZE_MAX = 60;
const ARENA_WIDTH = 500;
const ARENA_HEIGHT = 400;
const BET_OPTIONS = [1, 2, 5, 10, 25];

type GameState = "betting" | "ready" | "playing" | "ended";
type Target = { x: number; y: number; size: number; id: number };

export default function AimArenaGame() {
  const arenaRef = useRef<HTMLDivElement>(null);
  const [gameState, setGameState] = useState<GameState>("betting");
  const [selectedBet, setSelectedBet] = useState(5);
  const [playerScore, setPlayerScore] = useState(0);
  const [botScore, setBotScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [winner, setWinner] = useState<"player" | "bot" | "draw" | null>(null);
  const [targets, setTargets] = useState<Target[]>([]);

  const timerRef = useRef<number | null>(null);
  const targetIdRef = useRef(0);
  const botIntervalRef = useRef<number | null>(null);

  const spawnTarget = useCallback(() => {
    const size = Math.random() * (TARGET_SIZE_MAX - TARGET_SIZE_MIN) + TARGET_SIZE_MIN;
    const newTarget: Target = {
      id: targetIdRef.current++,
      x: Math.random() * (ARENA_WIDTH - size),
      y: Math.random() * (ARENA_HEIGHT - size),
      size,
    };
    setTargets(prev => [...prev.slice(-4), newTarget]); // Keep max 5 targets
  }, []);

  const handleTargetClick = useCallback((targetId: number) => {
    setTargets(prev => prev.filter(t => t.id !== targetId));
    setPlayerScore(s => s + 1);
    spawnTarget();
  }, [spawnTarget]);

  // Bot hits targets randomly
  const botHit = useCallback(() => {
    setTargets(prev => {
      if (prev.length === 0) return prev;
      // Bot has 60% chance to hit
      if (Math.random() < 0.6) {
        const randomIndex = Math.floor(Math.random() * prev.length);
        setBotScore(s => s + 1);
        setTimeout(spawnTarget, 100);
        return prev.filter((_, i) => i !== randomIndex);
      }
      return prev;
    });
  }, [spawnTarget]);

  const startGame = useCallback(() => {
    setPlayerScore(0);
    setBotScore(0);
    setTimeLeft(GAME_DURATION);
    setWinner(null);
    setTargets([]);
    targetIdRef.current = 0;

    // Spawn initial targets
    for (let i = 0; i < 3; i++) {
      setTimeout(() => spawnTarget(), i * 200);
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

    // Bot interval
    botIntervalRef.current = window.setInterval(botHit, 800);
  }, [spawnTarget, botHit]);

  const endGame = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (botIntervalRef.current) clearInterval(botIntervalRef.current);
    timerRef.current = null;
    botIntervalRef.current = null;

    setGameState("ended");
  }, []);

  // Determine winner when game ends
  useEffect(() => {
    if (gameState === "ended") {
      if (playerScore > botScore) setWinner("player");
      else if (botScore > playerScore) setWinner("bot");
      else setWinner("draw");
    }
  }, [gameState, playerScore, botScore]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (botIntervalRef.current) clearInterval(botIntervalRef.current);
    };
  }, []);

  // Spawn targets periodically
  useEffect(() => {
    if (gameState !== "playing") return;
    const interval = setInterval(spawnTarget, 1500);
    return () => clearInterval(interval);
  }, [gameState, spawnTarget]);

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
          <h1 className="text-2xl font-barlow-condensed font-bold text-white">AIM ARENA</h1>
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

            {/* Arena */}
            <div className="relative flex justify-center">
              <div
                ref={arenaRef}
                className="relative border border-[#1a2f4a] rounded-lg bg-[#091520] overflow-hidden cursor-crosshair"
                style={{ width: ARENA_WIDTH, height: ARENA_HEIGHT }}
              >
                {/* Targets */}
                {targets.map(target => (
                  <button
                    key={target.id}
                    onClick={() => handleTargetClick(target.id)}
                    className="absolute rounded-full bg-[#ef4444] hover:bg-[#f87171] transition-colors flex items-center justify-center"
                    style={{
                      left: target.x,
                      top: target.y,
                      width: target.size,
                      height: target.size,
                    }}
                  >
                    <div
                      className="rounded-full bg-white"
                      style={{ width: target.size * 0.3, height: target.size * 0.3 }}
                    />
                  </button>
                ))}

                {/* Ready Overlay */}
                {gameState === "ready" && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/70">
                    <div className="text-center">
                      <p className="text-[#888] mb-4">Klicke auf die Ziele!</p>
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
                  <div className="absolute inset-0 flex items-center justify-center bg-black/80">
                    <div className="text-center">
                      <p className={`text-3xl font-bold mb-2 ${
                        winner === "player" ? "text-[#22c55e]" :
                        winner === "bot" ? "text-[#ef4444]" : "text-[#888]"
                      }`}>
                        {winner === "player" ? "GEWONNEN!" : winner === "bot" ? "VERLOREN" : "UNENTSCHIEDEN"}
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
          </div>
        )}
      </div>
    </div>
  );
}
