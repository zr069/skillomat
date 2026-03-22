"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";

const GAME_DURATION = 20;
const BET_OPTIONS = [1, 2, 5, 10, 25];

type GameState = "betting" | "ready" | "playing" | "ended";

export default function ClickMasterGame() {
  const [gameState, setGameState] = useState<GameState>("betting");
  const [selectedBet, setSelectedBet] = useState(5);
  const [playerClicks, setPlayerClicks] = useState(0);
  const [botClicks, setBotClicks] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [winner, setWinner] = useState<"player" | "bot" | "draw" | null>(null);
  const [isButtonActive, setIsButtonActive] = useState(false);
  const [buttonPosition, setButtonPosition] = useState({ x: 50, y: 50 });

  const timerRef = useRef<number | null>(null);
  const botIntervalRef = useRef<number | null>(null);
  const buttonTimeoutRef = useRef<number | null>(null);
  const playerClicksRef = useRef(0);
  const botClicksRef = useRef(0);

  const showButton = useCallback(() => {
    setButtonPosition({
      x: 10 + Math.random() * 80,
      y: 10 + Math.random() * 80,
    });
    setIsButtonActive(true);

    // Button disappears after random time
    buttonTimeoutRef.current = window.setTimeout(() => {
      setIsButtonActive(false);
      // Show next button after short delay
      buttonTimeoutRef.current = window.setTimeout(showButton, 200 + Math.random() * 300);
    }, 800 + Math.random() * 400);
  }, []);

  const handleClick = useCallback(() => {
    if (!isButtonActive) return;

    playerClicksRef.current++;
    setPlayerClicks(playerClicksRef.current);
    setIsButtonActive(false);

    if (buttonTimeoutRef.current) clearTimeout(buttonTimeoutRef.current);
    buttonTimeoutRef.current = window.setTimeout(showButton, 200 + Math.random() * 300);
  }, [isButtonActive, showButton]);

  const startGame = useCallback(() => {
    setPlayerClicks(0);
    setBotClicks(0);
    setTimeLeft(GAME_DURATION);
    setWinner(null);
    playerClicksRef.current = 0;
    botClicksRef.current = 0;

    setGameState("playing");
    showButton();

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

    // Bot clicks (simulates 3-5 clicks per second)
    botIntervalRef.current = window.setInterval(() => {
      botClicksRef.current++;
      setBotClicks(botClicksRef.current);
    }, 250 + Math.random() * 150);
  }, [showButton]);

  const endGame = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (botIntervalRef.current) clearInterval(botIntervalRef.current);
    if (buttonTimeoutRef.current) clearTimeout(buttonTimeoutRef.current);
    timerRef.current = null;
    botIntervalRef.current = null;
    buttonTimeoutRef.current = null;
    setIsButtonActive(false);
    setGameState("ended");
  }, []);

  // Determine winner when game ends
  useEffect(() => {
    if (gameState === "ended") {
      if (playerClicksRef.current > botClicksRef.current) setWinner("player");
      else if (botClicksRef.current > playerClicksRef.current) setWinner("bot");
      else setWinner("draw");
    }
  }, [gameState]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (botIntervalRef.current) clearInterval(botIntervalRef.current);
      if (buttonTimeoutRef.current) clearTimeout(buttonTimeoutRef.current);
    };
  }, []);

  const winAmount = winner === "player" ? (selectedBet * 1.9).toFixed(2) : "0.00";
  const playerCPS = timeLeft < GAME_DURATION ? (playerClicks / (GAME_DURATION - timeLeft)).toFixed(1) : "0.0";
  const botCPS = timeLeft < GAME_DURATION ? (botClicks / (GAME_DURATION - timeLeft)).toFixed(1) : "0.0";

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
          <h1 className="text-2xl font-barlow-condensed font-bold text-white">CLICK MASTER</h1>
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
                  <p className="text-xs text-[#888]">Du ({playerCPS}/s)</p>
                  <p className="text-lg font-bold text-white">{playerClicks}</p>
                </div>
              </div>
              <div className="text-center">
                <p className="text-xs text-[#888]">Zeit</p>
                <p className={`text-2xl font-bold ${timeLeft <= 5 ? "text-[#ef4444]" : "text-white"}`}>{timeLeft}s</p>
              </div>
              <div className="flex items-center gap-3">
                <div>
                  <p className="text-xs text-[#888] text-right">Bot ({botCPS}/s)</p>
                  <p className="text-lg font-bold text-white text-right">{botClicks}</p>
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
            <div className="relative">
              <div
                className="relative bg-[#091520] border border-[#1a2f4a] rounded-lg overflow-hidden"
                style={{ height: 350 }}
              >
                {/* Click Button */}
                {gameState === "playing" && isButtonActive && (
                  <button
                    onClick={handleClick}
                    className="absolute w-16 h-16 bg-[#22c55e] hover:bg-[#16a34a] rounded-full transform -translate-x-1/2 -translate-y-1/2 transition-colors shadow-lg shadow-[#22c55e]/30"
                    style={{
                      left: `${buttonPosition.x}%`,
                      top: `${buttonPosition.y}%`,
                    }}
                  >
                    <span className="text-white font-bold text-xl">!</span>
                  </button>
                )}

                {/* Ready Overlay */}
                {gameState === "ready" && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/70">
                    <div className="text-center">
                      <p className="text-[#888] mb-4">Klicke so schnell wie möglich auf die grünen Buttons!</p>
                      <button
                        onClick={startGame}
                        className="px-8 py-3 bg-[#00c8ff] text-black font-bold rounded-lg hover:bg-[#33d4ff] transition-colors"
                      >
                        START
                      </button>
                    </div>
                  </div>
                )}

                {/* Playing hint */}
                {gameState === "playing" && !isButtonActive && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <p className="text-[#555] text-lg">Warte auf den Button...</p>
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
                      <p className="text-[#888] mb-2">
                        {playerClicks} vs {botClicks} Klicks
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
