"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";

const GRID_SIZE = 3;
const BET_OPTIONS = [1, 2, 5, 10, 25];

type GameState = "betting" | "ready" | "playing" | "ended";
type Tile = number | null;

function createSolvedPuzzle(): Tile[] {
  const tiles: Tile[] = [];
  for (let i = 1; i < GRID_SIZE * GRID_SIZE; i++) {
    tiles.push(i);
  }
  tiles.push(null);
  return tiles;
}

function shufflePuzzle(tiles: Tile[]): Tile[] {
  const newTiles = [...tiles];
  // Perform random valid moves to ensure solvability
  for (let i = 0; i < 100; i++) {
    const emptyIndex = newTiles.indexOf(null);
    const row = Math.floor(emptyIndex / GRID_SIZE);
    const col = emptyIndex % GRID_SIZE;

    const moves: number[] = [];
    if (row > 0) moves.push(emptyIndex - GRID_SIZE);
    if (row < GRID_SIZE - 1) moves.push(emptyIndex + GRID_SIZE);
    if (col > 0) moves.push(emptyIndex - 1);
    if (col < GRID_SIZE - 1) moves.push(emptyIndex + 1);

    const randomMove = moves[Math.floor(Math.random() * moves.length)];
    [newTiles[emptyIndex], newTiles[randomMove]] = [newTiles[randomMove], newTiles[emptyIndex]];
  }
  return newTiles;
}

function isSolved(tiles: Tile[]): boolean {
  for (let i = 0; i < tiles.length - 1; i++) {
    if (tiles[i] !== i + 1) return false;
  }
  return tiles[tiles.length - 1] === null;
}

export default function PuzzleClashGame() {
  const [gameState, setGameState] = useState<GameState>("betting");
  const [selectedBet, setSelectedBet] = useState(5);
  const [playerMoves, setPlayerMoves] = useState(0);
  const [botMoves, setBotMoves] = useState(0);
  const [winner, setWinner] = useState<"player" | "bot" | "draw" | null>(null);
  const [playerTiles, setPlayerTiles] = useState<Tile[]>(createSolvedPuzzle());
  const [playerSolved, setPlayerSolved] = useState(false);
  const [botSolved, setBotSolved] = useState(false);
  const [timeElapsed, setTimeElapsed] = useState(0);

  const timerRef = useRef<number | null>(null);
  const botIntervalRef = useRef<number | null>(null);
  const initialPuzzleRef = useRef<Tile[]>([]);
  const botTilesRef = useRef<Tile[]>([]);
  const botMovesRef = useRef(0);

  const handleTileClick = useCallback((index: number) => {
    if (playerSolved || gameState !== "playing") return;

    const emptyIndex = playerTiles.indexOf(null);
    const row = Math.floor(index / GRID_SIZE);
    const col = index % GRID_SIZE;
    const emptyRow = Math.floor(emptyIndex / GRID_SIZE);
    const emptyCol = emptyIndex % GRID_SIZE;

    // Check if adjacent to empty
    const isAdjacent =
      (Math.abs(row - emptyRow) === 1 && col === emptyCol) ||
      (Math.abs(col - emptyCol) === 1 && row === emptyRow);

    if (!isAdjacent) return;

    const newTiles = [...playerTiles];
    [newTiles[index], newTiles[emptyIndex]] = [newTiles[emptyIndex], newTiles[index]];
    setPlayerTiles(newTiles);
    setPlayerMoves(m => m + 1);

    if (isSolved(newTiles)) {
      setPlayerSolved(true);
      if (!botSolved) {
        endGame();
      }
    }
  }, [playerTiles, playerSolved, botSolved, gameState]);

  const botMove = useCallback(() => {
    if (botSolved) return;

    const tiles = botTilesRef.current;
    const emptyIndex = tiles.indexOf(null);
    const row = Math.floor(emptyIndex / GRID_SIZE);
    const col = emptyIndex % GRID_SIZE;

    const moves: number[] = [];
    if (row > 0) moves.push(emptyIndex - GRID_SIZE);
    if (row < GRID_SIZE - 1) moves.push(emptyIndex + GRID_SIZE);
    if (col > 0) moves.push(emptyIndex - 1);
    if (col < GRID_SIZE - 1) moves.push(emptyIndex + 1);

    // Bot makes somewhat intelligent moves (80% chance to make good move)
    let bestMove = moves[0];
    if (Math.random() < 0.8) {
      // Try to find a move that puts a tile in correct position
      for (const move of moves) {
        const targetValue = move + 1;
        if (tiles[emptyIndex] === targetValue || (move === GRID_SIZE * GRID_SIZE - 1 && tiles[emptyIndex] === null)) {
          bestMove = move;
          break;
        }
      }
    } else {
      bestMove = moves[Math.floor(Math.random() * moves.length)];
    }

    [tiles[emptyIndex], tiles[bestMove]] = [tiles[bestMove], tiles[emptyIndex]];
    botMovesRef.current++;
    setBotMoves(botMovesRef.current);

    if (isSolved(tiles)) {
      setBotSolved(true);
      if (!playerSolved) {
        endGame();
      }
    }
  }, [playerSolved, botSolved]);

  const endGame = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (botIntervalRef.current) clearInterval(botIntervalRef.current);
    timerRef.current = null;
    botIntervalRef.current = null;
    setGameState("ended");
  }, []);

  const startGame = useCallback(() => {
    const shuffled = shufflePuzzle(createSolvedPuzzle());
    initialPuzzleRef.current = [...shuffled];
    botTilesRef.current = [...shuffled];

    setPlayerTiles([...shuffled]);
    setPlayerMoves(0);
    setBotMoves(0);
    botMovesRef.current = 0;
    setWinner(null);
    setPlayerSolved(false);
    setBotSolved(false);
    setTimeElapsed(0);

    setGameState("playing");

    // Timer
    timerRef.current = window.setInterval(() => {
      setTimeElapsed(t => t + 1);
    }, 1000);

    // Bot moves every 400-800ms
    botIntervalRef.current = window.setInterval(botMove, 400 + Math.random() * 400);
  }, [botMove]);

  // Determine winner when game ends
  useEffect(() => {
    if (gameState === "ended") {
      if (playerSolved && !botSolved) setWinner("player");
      else if (botSolved && !playerSolved) setWinner("bot");
      else if (playerSolved && botSolved) {
        // Both solved - fewer moves wins
        if (playerMoves < botMoves) setWinner("player");
        else if (botMoves < playerMoves) setWinner("bot");
        else setWinner("draw");
      } else {
        setWinner("draw");
      }
    }
  }, [gameState, playerSolved, botSolved, playerMoves, botMoves]);

  // Cleanup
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
          <h1 className="text-2xl font-barlow-condensed font-bold text-white">PUZZLE CLASH</h1>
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
                  <p className="text-lg font-bold text-white">{playerMoves} Züge</p>
                </div>
              </div>
              <div className="text-center">
                <p className="text-xs text-[#888]">Zeit</p>
                <p className="text-2xl font-bold text-white">{timeElapsed}s</p>
              </div>
              <div className="flex items-center gap-3">
                <div>
                  <p className="text-xs text-[#888] text-right">Bot</p>
                  <p className="text-lg font-bold text-white text-right">{botMoves} Züge</p>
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
              <div className="bg-[#091520] border border-[#1a2f4a] rounded-lg p-4">
                {/* Puzzle Grid */}
                <div className="grid grid-cols-3 gap-2 max-w-[300px] mx-auto">
                  {playerTiles.map((tile, index) => (
                    <button
                      key={index}
                      onClick={() => handleTileClick(index)}
                      disabled={tile === null || playerSolved}
                      className={`aspect-square text-2xl font-bold rounded-lg transition-all ${
                        tile === null
                          ? "bg-transparent"
                          : playerSolved
                          ? "bg-[#22c55e] text-white cursor-default"
                          : "bg-[#1a2f4a] text-white hover:bg-[#2a4060] cursor-pointer"
                      }`}
                    >
                      {tile}
                    </button>
                  ))}
                </div>

                {/* Status */}
                {gameState === "playing" && (
                  <div className="mt-4 text-center">
                    <p className="text-[#888] text-sm">
                      {playerSolved ? "Du hast gelöst! Warte auf Bot..." : "Ordne die Zahlen 1-8"}
                    </p>
                  </div>
                )}

                {/* Ready Overlay */}
                {gameState === "ready" && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/70 rounded-lg">
                    <div className="text-center">
                      <p className="text-[#888] mb-4">Löse das Schiebepuzzle schneller als der Bot!</p>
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
                        {playerMoves} vs {botMoves} Züge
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
