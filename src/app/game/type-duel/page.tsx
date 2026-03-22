"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";

const GAME_DURATION = 60;
const BET_OPTIONS = [1, 2, 5, 10, 25];

const WORDS = [
  "gaming", "skill", "winner", "duel", "arena", "player", "champion", "victory",
  "speed", "master", "quick", "fast", "type", "keyboard", "compete", "battle",
  "challenge", "score", "points", "level", "game", "play", "win", "beat",
  "typing", "words", "letter", "race", "sprint", "rush", "blitz", "action",
];

type GameState = "betting" | "ready" | "playing" | "ended";

export default function TypeDuelGame() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [gameState, setGameState] = useState<GameState>("betting");
  const [selectedBet, setSelectedBet] = useState(5);
  const [playerScore, setPlayerScore] = useState(0);
  const [botScore, setBotScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [winner, setWinner] = useState<"player" | "bot" | "draw" | null>(null);
  const [currentWord, setCurrentWord] = useState("");
  const [inputValue, setInputValue] = useState("");
  const [playerWPM, setPlayerWPM] = useState(0);
  const [botWPM, setBotWPM] = useState(0);

  const timerRef = useRef<number | null>(null);
  const botIntervalRef = useRef<number | null>(null);
  const wordsTypedRef = useRef(0);
  const startTimeRef = useRef(0);

  const getRandomWord = useCallback(() => {
    return WORDS[Math.floor(Math.random() * WORDS.length)];
  }, []);

  const nextWord = useCallback(() => {
    setCurrentWord(getRandomWord());
    setInputValue("");
  }, [getRandomWord]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.toLowerCase();
    setInputValue(value);

    if (value === currentWord) {
      setPlayerScore(s => s + 1);
      wordsTypedRef.current++;

      // Calculate WPM
      const elapsed = (Date.now() - startTimeRef.current) / 1000 / 60;
      if (elapsed > 0) {
        setPlayerWPM(Math.round(wordsTypedRef.current / elapsed));
      }

      nextWord();
    }
  }, [currentWord, nextWord]);

  const startGame = useCallback(() => {
    setPlayerScore(0);
    setBotScore(0);
    setTimeLeft(GAME_DURATION);
    setWinner(null);
    setPlayerWPM(0);
    setBotWPM(0);
    wordsTypedRef.current = 0;
    startTimeRef.current = Date.now();
    nextWord();

    setGameState("playing");
    setTimeout(() => inputRef.current?.focus(), 100);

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

    // Bot types words (variable speed, 40-70 WPM equivalent)
    const botType = () => {
      setBotScore(s => s + 1);
      const elapsed = (Date.now() - startTimeRef.current) / 1000 / 60;
      const botWords = Math.floor(elapsed * (40 + Math.random() * 30));
      setBotWPM(Math.max(botWords, Math.floor(35 + Math.random() * 25)));
    };

    botIntervalRef.current = window.setInterval(botType, 1200 + Math.random() * 600);
  }, [nextWord]);

  const endGame = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (botIntervalRef.current) clearInterval(botIntervalRef.current);
    timerRef.current = null;
    botIntervalRef.current = null;
    setGameState("ended");
  }, []);

  useEffect(() => {
    if (gameState === "ended") {
      if (playerScore > botScore) setWinner("player");
      else if (botScore > playerScore) setWinner("bot");
      else setWinner("draw");
    }
  }, [gameState, playerScore, botScore]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (botIntervalRef.current) clearInterval(botIntervalRef.current);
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
          <h1 className="text-2xl font-barlow-condensed font-bold text-white">TYPE DUEL</h1>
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
                  <p className="text-xs text-[#888]">Du ({playerWPM} WPM)</p>
                  <p className="text-lg font-bold text-white">{playerScore}</p>
                </div>
              </div>
              <div className="text-center">
                <p className="text-xs text-[#888]">Zeit</p>
                <p className={`text-2xl font-bold ${timeLeft <= 10 ? "text-[#ef4444]" : "text-white"}`}>{timeLeft}s</p>
              </div>
              <div className="flex items-center gap-3">
                <div>
                  <p className="text-xs text-[#888] text-right">Bot ({botWPM} WPM)</p>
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
            <div className="relative">
              <div className="bg-[#091520] border border-[#1a2f4a] rounded-lg p-8 text-center min-h-[200px] flex flex-col items-center justify-center">
                {gameState === "playing" && (
                  <>
                    <p className="text-4xl font-bold text-white mb-6 font-mono tracking-wider">
                      {currentWord}
                    </p>
                    <input
                      ref={inputRef}
                      type="text"
                      value={inputValue}
                      onChange={handleInputChange}
                      className="w-full max-w-xs bg-[#0b1828] border-2 border-[#1a2f4a] rounded-lg px-4 py-3 text-2xl text-center text-white font-mono focus:outline-none focus:border-[#00c8ff]"
                      autoComplete="off"
                      autoCapitalize="off"
                      spellCheck="false"
                    />
                    <p className="text-[#555] text-sm mt-4">Tippe das Wort und drücke Enter</p>
                  </>
                )}

                {gameState === "ready" && (
                  <div className="text-center">
                    <p className="text-[#888] mb-4">Tippe die Wörter so schnell wie möglich!</p>
                    <button
                      onClick={startGame}
                      className="px-8 py-3 bg-[#00c8ff] text-black font-bold rounded-lg hover:bg-[#33d4ff] transition-colors"
                    >
                      START
                    </button>
                  </div>
                )}

                {gameState === "ended" && (
                  <div className="text-center">
                    <p className={`text-3xl font-bold mb-2 ${
                      winner === "player" ? "text-[#22c55e]" :
                      winner === "bot" ? "text-[#ef4444]" : "text-[#888]"
                    }`}>
                      {winner === "player" ? "GEWONNEN!" : winner === "bot" ? "VERLOREN" : "UNENTSCHIEDEN"}
                    </p>
                    <p className="text-[#888] mb-2">Deine WPM: {playerWPM}</p>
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
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
