"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";

const GAME_DURATION = 60;
const BET_OPTIONS = [1, 2, 5, 10, 25];
const SYMBOLS = ["🎮", "🎯", "🏆", "⭐", "💎", "🔥", "⚡", "🎲"];

type GameState = "betting" | "ready" | "playing" | "ended";
type Card = { id: number; symbol: string; isFlipped: boolean; isMatched: boolean };

function shuffleArray<T>(array: T[]): T[] {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
}

export default function MemoryBlitzGame() {
  const [gameState, setGameState] = useState<GameState>("betting");
  const [selectedBet, setSelectedBet] = useState(5);
  const [playerScore, setPlayerScore] = useState(0);
  const [botScore, setBotScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [winner, setWinner] = useState<"player" | "bot" | "draw" | null>(null);
  const [cards, setCards] = useState<Card[]>([]);
  const [flippedCards, setFlippedCards] = useState<number[]>([]);
  const [isPlayerTurn, setIsPlayerTurn] = useState(true);
  const [canClick, setCanClick] = useState(true);

  const timerRef = useRef<number | null>(null);
  const botTimeoutRef = useRef<number | null>(null);
  const playerScoreRef = useRef(0);
  const botScoreRef = useRef(0);
  const botMemoryRef = useRef<Map<string, number[]>>(new Map());

  const initializeCards = useCallback(() => {
    const pairs = [...SYMBOLS, ...SYMBOLS];
    const shuffled = shuffleArray(pairs);
    return shuffled.map((symbol, index) => ({
      id: index,
      symbol,
      isFlipped: false,
      isMatched: false,
    }));
  }, []);

  const checkForMatch = useCallback((cardIds: number[], currentCards: Card[]) => {
    const [first, second] = cardIds;
    const card1 = currentCards.find(c => c.id === first);
    const card2 = currentCards.find(c => c.id === second);

    if (card1 && card2 && card1.symbol === card2.symbol) {
      return true;
    }
    return false;
  }, []);

  const botTurn = useCallback(() => {
    if (gameState !== "playing") return;

    setCanClick(false);

    // Bot picks first card
    const availableCards = cards.filter(c => !c.isMatched && !c.isFlipped);
    if (availableCards.length < 2) return;

    // Check if bot knows a match
    let firstPick: number | null = null;
    let secondPick: number | null = null;

    for (const [symbol, positions] of botMemoryRef.current.entries()) {
      const validPositions = positions.filter(p => !cards[p].isMatched);
      if (validPositions.length >= 2) {
        firstPick = validPositions[0];
        secondPick = validPositions[1];
        break;
      }
    }

    // If no known match, pick randomly (70% chance to remember correctly)
    if (firstPick === null) {
      const randomIndex = Math.floor(Math.random() * availableCards.length);
      firstPick = availableCards[randomIndex].id;
    }

    // Flip first card
    botTimeoutRef.current = window.setTimeout(() => {
      setCards(prev => prev.map(c => c.id === firstPick ? { ...c, isFlipped: true } : c));
      setFlippedCards([firstPick!]);

      // Remember this card
      const firstCard = cards.find(c => c.id === firstPick);
      if (firstCard) {
        const existing = botMemoryRef.current.get(firstCard.symbol) || [];
        if (!existing.includes(firstPick!)) {
          botMemoryRef.current.set(firstCard.symbol, [...existing, firstPick!]);
        }
      }

      // Pick second card
      botTimeoutRef.current = window.setTimeout(() => {
        if (secondPick === null) {
          const remaining = availableCards.filter(c => c.id !== firstPick);
          const randomIndex = Math.floor(Math.random() * remaining.length);
          secondPick = remaining[randomIndex].id;
        }

        setCards(prev => prev.map(c => c.id === secondPick ? { ...c, isFlipped: true } : c));
        setFlippedCards([firstPick!, secondPick!]);

        // Remember this card
        const secondCard = cards.find(c => c.id === secondPick);
        if (secondCard) {
          const existing = botMemoryRef.current.get(secondCard.symbol) || [];
          if (!existing.includes(secondPick!)) {
            botMemoryRef.current.set(secondCard.symbol, [...existing, secondPick!]);
          }
        }

        // Check for match
        botTimeoutRef.current = window.setTimeout(() => {
          setCards(prev => {
            const isMatch = checkForMatch([firstPick!, secondPick!], prev);
            if (isMatch) {
              botScoreRef.current++;
              setBotScore(botScoreRef.current);
              return prev.map(c =>
                c.id === firstPick || c.id === secondPick
                  ? { ...c, isMatched: true }
                  : c
              );
            } else {
              return prev.map(c =>
                c.id === firstPick || c.id === secondPick
                  ? { ...c, isFlipped: false }
                  : c
              );
            }
          });
          setFlippedCards([]);
          setIsPlayerTurn(true);
          setCanClick(true);
        }, 800);
      }, 600);
    }, 500);
  }, [cards, gameState, checkForMatch]);

  const handleCardClick = useCallback((cardId: number) => {
    if (!canClick || !isPlayerTurn || gameState !== "playing") return;

    const card = cards.find(c => c.id === cardId);
    if (!card || card.isFlipped || card.isMatched) return;

    const newFlipped = [...flippedCards, cardId];
    setFlippedCards(newFlipped);
    setCards(prev => prev.map(c => c.id === cardId ? { ...c, isFlipped: true } : c));

    if (newFlipped.length === 2) {
      setCanClick(false);

      setTimeout(() => {
        const isMatch = checkForMatch(newFlipped, cards);

        if (isMatch) {
          playerScoreRef.current++;
          setPlayerScore(playerScoreRef.current);
          setCards(prev => prev.map(c =>
            newFlipped.includes(c.id) ? { ...c, isMatched: true } : c
          ));
          setFlippedCards([]);
          setCanClick(true);
        } else {
          setCards(prev => prev.map(c =>
            newFlipped.includes(c.id) ? { ...c, isFlipped: false } : c
          ));
          setFlippedCards([]);
          setIsPlayerTurn(false);

          // Bot turn after delay
          setTimeout(botTurn, 500);
        }
      }, 800);
    }
  }, [canClick, isPlayerTurn, gameState, cards, flippedCards, checkForMatch, botTurn]);

  const startGame = useCallback(() => {
    setPlayerScore(0);
    setBotScore(0);
    setTimeLeft(GAME_DURATION);
    setWinner(null);
    playerScoreRef.current = 0;
    botScoreRef.current = 0;
    botMemoryRef.current = new Map();
    setCards(initializeCards());
    setFlippedCards([]);
    setIsPlayerTurn(true);
    setCanClick(true);

    setGameState("playing");

    timerRef.current = window.setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          endGame();
          return 0;
        }
        return t - 1;
      });
    }, 1000);
  }, [initializeCards]);

  const endGame = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (botTimeoutRef.current) clearTimeout(botTimeoutRef.current);
    timerRef.current = null;
    botTimeoutRef.current = null;
    setCanClick(false);
    setGameState("ended");
  }, []);

  // Check for game completion
  useEffect(() => {
    if (gameState === "playing" && cards.length > 0) {
      const allMatched = cards.every(c => c.isMatched);
      if (allMatched) {
        endGame();
      }
    }
  }, [cards, gameState, endGame]);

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
          <h1 className="text-2xl font-barlow-condensed font-bold text-white">MEMORY BLITZ</h1>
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
                <div className={`w-4 h-4 rounded ${isPlayerTurn ? "bg-[#00c8ff] animate-pulse" : "bg-[#00c8ff]"}`} />
                <div>
                  <p className="text-xs text-[#888]">Du {isPlayerTurn && gameState === "playing" ? "(dran)" : ""}</p>
                  <p className="text-lg font-bold text-white">{playerScore} Paare</p>
                </div>
              </div>
              <div className="text-center">
                <p className="text-xs text-[#888]">Zeit</p>
                <p className={`text-2xl font-bold ${timeLeft <= 10 ? "text-[#ef4444]" : "text-white"}`}>{timeLeft}s</p>
              </div>
              <div className="flex items-center gap-3">
                <div>
                  <p className="text-xs text-[#888] text-right">{!isPlayerTurn && gameState === "playing" ? "(dran) " : ""}Bot</p>
                  <p className="text-lg font-bold text-white text-right">{botScore} Paare</p>
                </div>
                <div className={`w-4 h-4 rounded ${!isPlayerTurn ? "bg-[#f97316] animate-pulse" : "bg-[#f97316]"}`} />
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
              <div className="bg-[#091520] border border-[#1a2f4a] rounded-lg p-4">
                {/* Cards Grid */}
                <div className="grid grid-cols-4 gap-3">
                  {cards.map(card => (
                    <button
                      key={card.id}
                      onClick={() => handleCardClick(card.id)}
                      disabled={!canClick || !isPlayerTurn || card.isFlipped || card.isMatched}
                      className={`aspect-square rounded-lg text-3xl flex items-center justify-center transition-all transform ${
                        card.isMatched
                          ? "bg-[#22c55e]/20 border-2 border-[#22c55e]"
                          : card.isFlipped
                          ? "bg-[#1a2f4a] border-2 border-[#00c8ff]"
                          : "bg-[#1a2f4a] hover:bg-[#2a4060] border-2 border-transparent"
                      }`}
                    >
                      {(card.isFlipped || card.isMatched) ? card.symbol : "?"}
                    </button>
                  ))}
                </div>

                {/* Ready Overlay */}
                {gameState === "ready" && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/70 rounded-lg">
                    <div className="text-center">
                      <p className="text-[#888] mb-4">Finde die Paare! Du spielst gegen den Bot.</p>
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
                        {playerScore} vs {botScore} Paare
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
