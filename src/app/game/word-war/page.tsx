"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";

const GAME_DURATION = 60;
const BET_OPTIONS = [1, 2, 5, 10, 25];

const WORDS = [
  "SPIELER", "GEWINNER", "PUNKTE", "SCHNELL", "REAKTION",
  "DUELL", "ARENA", "MEISTER", "SIEGER", "TURNIER",
  "KAMPF", "WETTE", "PREIS", "SKILL", "LEVEL",
  "BONUS", "PUNKT", "ZEIT", "START", "ZIEL",
  "SPEED", "POWER", "FLASH", "BLITZ", "STORM",
];

type GameState = "betting" | "ready" | "playing" | "ended";

function shuffleWord(word: string): string {
  const arr = word.split("");
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  // Make sure it's actually shuffled
  const shuffled = arr.join("");
  return shuffled === word ? shuffleWord(word) : shuffled;
}

export default function WordWarGame() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [gameState, setGameState] = useState<GameState>("betting");
  const [selectedBet, setSelectedBet] = useState(5);
  const [playerScore, setPlayerScore] = useState(0);
  const [botScore, setBotScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [winner, setWinner] = useState<"player" | "bot" | "draw" | null>(null);
  const [currentWord, setCurrentWord] = useState("");
  const [scrambledWord, setScrambledWord] = useState("");
  const [inputValue, setInputValue] = useState("");
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);

  const timerRef = useRef<number | null>(null);
  const botTimeoutRef = useRef<number | null>(null);
  const playerScoreRef = useRef(0);
  const botScoreRef = useRef(0);
  const usedWordsRef = useRef<Set<string>>(new Set());

  const nextWord = useCallback(() => {
    let word: string;
    do {
      word = WORDS[Math.floor(Math.random() * WORDS.length)];
    } while (usedWordsRef.current.has(word) && usedWordsRef.current.size < WORDS.length);

    usedWordsRef.current.add(word);
    setCurrentWord(word);
    setScrambledWord(shuffleWord(word));
    setInputValue("");
    setFeedback(null);

    // Bot solves in 2-4 seconds with 65% accuracy
    const botTime = 2000 + Math.random() * 2000;
    botTimeoutRef.current = window.setTimeout(() => {
      if (Math.random() < 0.65) {
        botScoreRef.current++;
        setBotScore(botScoreRef.current);
      }
      nextWord();
    }, botTime);
  }, []);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.toUpperCase();
    setInputValue(value);
  }, []);

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();

    if (!currentWord || feedback) return;

    if (botTimeoutRef.current) clearTimeout(botTimeoutRef.current);

    if (inputValue === currentWord) {
      setFeedback("correct");
      playerScoreRef.current++;
      setPlayerScore(playerScoreRef.current);
    } else {
      setFeedback("wrong");
    }

    // Next word after short delay
    setTimeout(() => {
      nextWord();
      inputRef.current?.focus();
    }, 500);
  }, [currentWord, inputValue, feedback, nextWord]);

  const startGame = useCallback(() => {
    setPlayerScore(0);
    setBotScore(0);
    setTimeLeft(GAME_DURATION);
    setWinner(null);
    playerScoreRef.current = 0;
    botScoreRef.current = 0;
    usedWordsRef.current = new Set();

    setGameState("playing");
    nextWord();
    setTimeout(() => inputRef.current?.focus(), 100);

    timerRef.current = window.setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          endGame();
          return 0;
        }
        return t - 1;
      });
    }, 1000);
  }, [nextWord]);

  const endGame = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (botTimeoutRef.current) clearTimeout(botTimeoutRef.current);
    timerRef.current = null;
    botTimeoutRef.current = null;
    setGameState("ended");
  }, []);

  // Determine winner when game ends
  useEffect(() => {
    if (gameState === "ended") {
      if (playerScoreRef.current > botScoreRef.current) setWinner("player");
      else if (botScoreRef.current > playerScoreRef.current) setWinner("bot");
      else setWinner("draw");
    }
  }, [gameState]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (botTimeoutRef.current) clearTimeout(botTimeoutRef.current);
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
          <h1 className="text-2xl font-barlow-condensed font-bold text-white">WORD WAR</h1>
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
            <div className="relative">
              <div className="bg-[#091520] border border-[#1a2f4a] rounded-lg p-6 min-h-[300px]">
                {gameState === "playing" && (
                  <>
                    {/* Scrambled Word Display */}
                    <div className={`text-center p-6 rounded-lg mb-6 ${
                      feedback === "correct" ? "bg-[#22c55e]/20" :
                      feedback === "wrong" ? "bg-[#ef4444]/20" : "bg-[#1a2f4a]"
                    }`}>
                      <p className="text-[#888] text-sm mb-2">Entschlüssle das Wort:</p>
                      <p className="text-4xl font-bold text-white font-mono tracking-widest">
                        {scrambledWord}
                      </p>
                    </div>

                    {/* Input Form */}
                    <form onSubmit={handleSubmit} className="space-y-4">
                      <input
                        ref={inputRef}
                        type="text"
                        value={inputValue}
                        onChange={handleInputChange}
                        className="w-full bg-[#1a2f4a] border-2 border-[#2a4060] rounded-lg px-4 py-3 text-2xl text-center text-white font-mono tracking-wider focus:outline-none focus:border-[#00c8ff]"
                        autoComplete="off"
                        autoCapitalize="characters"
                        spellCheck="false"
                        placeholder="DEINE ANTWORT"
                      />
                      <button
                        type="submit"
                        disabled={!inputValue || feedback !== null}
                        className="w-full py-3 bg-[#00c8ff] text-black font-bold rounded-lg hover:bg-[#33d4ff] transition-colors disabled:opacity-50"
                      >
                        EINGEBEN
                      </button>
                    </form>
                  </>
                )}

                {/* Ready Overlay */}
                {gameState === "ready" && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/70 rounded-lg">
                    <div className="text-center">
                      <p className="text-[#888] mb-4">Entschlüssle die Wörter schneller als der Bot!</p>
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
                        {playerScore} vs {botScore} Wörter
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
