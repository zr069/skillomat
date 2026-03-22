"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";

const ROUNDS = 10;
const BET_OPTIONS = [1, 2, 5, 10, 25];

type GameState = "betting" | "ready" | "playing" | "ended";
type RoundState = "waiting" | "green" | "clicked" | "too_early";

export default function ReflexRushGame() {
  const [gameState, setGameState] = useState<GameState>("betting");
  const [selectedBet, setSelectedBet] = useState(5);
  const [playerWins, setPlayerWins] = useState(0);
  const [botWins, setBotWins] = useState(0);
  const [currentRound, setCurrentRound] = useState(0);
  const [winner, setWinner] = useState<"player" | "bot" | "draw" | null>(null);
  const [roundState, setRoundState] = useState<RoundState>("waiting");
  const [reactionTime, setReactionTime] = useState<number | null>(null);
  const [botReactionTime, setBotReactionTime] = useState<number | null>(null);
  const [roundWinner, setRoundWinner] = useState<"player" | "bot" | null>(null);

  const greenTimeRef = useRef<number>(0);
  const waitTimeoutRef = useRef<number | null>(null);
  const nextRoundTimeoutRef = useRef<number | null>(null);
  const playerWinsRef = useRef(0);
  const botWinsRef = useRef(0);

  const startRound = useCallback(() => {
    setRoundState("waiting");
    setReactionTime(null);
    setBotReactionTime(null);
    setRoundWinner(null);

    // Random wait time between 1-4 seconds
    const waitTime = 1000 + Math.random() * 3000;

    waitTimeoutRef.current = window.setTimeout(() => {
      greenTimeRef.current = Date.now();
      setRoundState("green");

      // Bot reacts after random time (150-350ms)
      const botTime = 150 + Math.random() * 200;
      waitTimeoutRef.current = window.setTimeout(() => {
        if (roundState === "green") {
          setBotReactionTime(Math.round(botTime));
        }
      }, botTime);
    }, waitTime);
  }, [roundState]);

  const handleClick = useCallback(() => {
    if (gameState !== "playing") return;

    if (roundState === "waiting") {
      // Clicked too early
      if (waitTimeoutRef.current) clearTimeout(waitTimeoutRef.current);
      setRoundState("too_early");
      botWinsRef.current++;
      setBotWins(botWinsRef.current);
      setRoundWinner("bot");

      // Next round after delay
      nextRoundTimeoutRef.current = window.setTimeout(() => {
        if (currentRound < ROUNDS - 1) {
          setCurrentRound(r => r + 1);
          startRound();
        } else {
          endGame();
        }
      }, 1500);
    } else if (roundState === "green") {
      // Valid click
      if (waitTimeoutRef.current) clearTimeout(waitTimeoutRef.current);
      const playerTime = Date.now() - greenTimeRef.current;
      setReactionTime(playerTime);
      setRoundState("clicked");

      // Simulate bot time if not already set
      const botTime = botReactionTime || Math.round(150 + Math.random() * 200);
      setBotReactionTime(botTime);

      // Determine round winner
      if (playerTime < botTime) {
        playerWinsRef.current++;
        setPlayerWins(playerWinsRef.current);
        setRoundWinner("player");
      } else {
        botWinsRef.current++;
        setBotWins(botWinsRef.current);
        setRoundWinner("bot");
      }

      // Next round after delay
      nextRoundTimeoutRef.current = window.setTimeout(() => {
        if (currentRound < ROUNDS - 1) {
          setCurrentRound(r => r + 1);
          startRound();
        } else {
          endGame();
        }
      }, 1500);
    }
  }, [gameState, roundState, currentRound, botReactionTime, startRound]);

  const startGame = useCallback(() => {
    setPlayerWins(0);
    setBotWins(0);
    setCurrentRound(0);
    setWinner(null);
    playerWinsRef.current = 0;
    botWinsRef.current = 0;

    setGameState("playing");
    startRound();
  }, [startRound]);

  const endGame = useCallback(() => {
    if (waitTimeoutRef.current) clearTimeout(waitTimeoutRef.current);
    if (nextRoundTimeoutRef.current) clearTimeout(nextRoundTimeoutRef.current);
    waitTimeoutRef.current = null;
    nextRoundTimeoutRef.current = null;
    setGameState("ended");
  }, []);

  // Determine winner when game ends
  useEffect(() => {
    if (gameState === "ended") {
      if (playerWinsRef.current > botWinsRef.current) setWinner("player");
      else if (botWinsRef.current > playerWinsRef.current) setWinner("bot");
      else setWinner("draw");
    }
  }, [gameState]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (waitTimeoutRef.current) clearTimeout(waitTimeoutRef.current);
      if (nextRoundTimeoutRef.current) clearTimeout(nextRoundTimeoutRef.current);
    };
  }, []);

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
          <h1 className="text-2xl font-barlow-condensed font-bold text-white">REFLEX RUSH</h1>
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
                  <p className="text-lg font-bold text-white">{playerWins} Siege</p>
                </div>
              </div>
              <div className="text-center">
                <p className="text-xs text-[#888]">Runde</p>
                <p className="text-2xl font-bold text-white">{currentRound + 1}/{ROUNDS}</p>
              </div>
              <div className="flex items-center gap-3">
                <div>
                  <p className="text-xs text-[#888] text-right">Bot</p>
                  <p className="text-lg font-bold text-white text-right">{botWins} Siege</p>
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
              <button
                onClick={handleClick}
                disabled={gameState !== "playing" || roundState === "clicked" || roundState === "too_early"}
                className={`w-full h-64 rounded-lg text-center transition-colors flex flex-col items-center justify-center ${
                  roundState === "waiting"
                    ? "bg-[#ef4444] cursor-pointer"
                    : roundState === "green"
                    ? "bg-[#22c55e] cursor-pointer"
                    : roundState === "too_early"
                    ? "bg-[#f97316]"
                    : roundState === "clicked"
                    ? "bg-[#1a2f4a]"
                    : "bg-[#091520]"
                }`}
              >
                {roundState === "waiting" && (
                  <>
                    <p className="text-white text-2xl font-bold mb-2">WARTE...</p>
                    <p className="text-white/70 text-sm">Klicke wenn es grün wird!</p>
                  </>
                )}

                {roundState === "green" && (
                  <>
                    <p className="text-white text-3xl font-bold mb-2">JETZT!</p>
                    <p className="text-white/70 text-sm">KLICKEN!</p>
                  </>
                )}

                {roundState === "too_early" && (
                  <>
                    <p className="text-white text-2xl font-bold mb-2">ZU FRÜH!</p>
                    <p className="text-white/70 text-sm">Bot gewinnt diese Runde</p>
                  </>
                )}

                {roundState === "clicked" && (
                  <>
                    <p className={`text-2xl font-bold mb-4 ${roundWinner === "player" ? "text-[#22c55e]" : "text-[#ef4444]"}`}>
                      {roundWinner === "player" ? "DU GEWINNST!" : "BOT GEWINNT!"}
                    </p>
                    <div className="flex gap-8">
                      <div className="text-center">
                        <p className="text-[#888] text-xs">Deine Zeit</p>
                        <p className={`text-xl font-bold ${roundWinner === "player" ? "text-[#00c8ff]" : "text-white"}`}>
                          {reactionTime}ms
                        </p>
                      </div>
                      <div className="text-center">
                        <p className="text-[#888] text-xs">Bot Zeit</p>
                        <p className={`text-xl font-bold ${roundWinner === "bot" ? "text-[#f97316]" : "text-white"}`}>
                          {botReactionTime}ms
                        </p>
                      </div>
                    </div>
                  </>
                )}
              </button>

              {/* Ready Overlay */}
              {gameState === "ready" && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/70 rounded-lg">
                  <div className="text-center">
                    <p className="text-[#888] mb-2">Warte bis der Bildschirm grün wird,</p>
                    <p className="text-[#888] mb-4">dann klicke so schnell wie möglich!</p>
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
                      {playerWins} vs {botWins} Runden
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
