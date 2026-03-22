"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { GAMES } from "@/lib/games";
import { formatCurrency, calculateWinnings } from "@/lib/utils";

type MatchState = "idle" | "searching" | "found" | "playing";

// Gradients and stats now come from games.ts
// Static stats per game (no Math.random)
const gameStats: Record<string, { gamesToday: number; avgBet: number }> = {
  "snake-pro": { gamesToday: 324, avgBet: 8 },
  "coin-runner": { gamesToday: 187, avgBet: 12 },
  "aim-arena": { gamesToday: 156, avgBet: 15 },
  "type-duel": { gamesToday: 412, avgBet: 6 },
  "stack-master": { gamesToday: 98, avgBet: 5 },
  "puzzle-clash": { gamesToday: 203, avgBet: 10 },
};

const quickBets = [1, 2, 5, 10, 25, 50];

export default function GamePage() {
  const params = useParams();
  const gameId = params.id as string;
  const game = GAMES.find((g) => g.id === gameId);

  const [matchState, setMatchState] = useState<MatchState>("idle");
  const [betAmount, setBetAmount] = useState<number>(game?.minBet || 1);
  const [opponent, setOpponent] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<number>(3);

  // Static stats from games.ts - no random, no hydration mismatch
  const onlinePlayers = game?.onlinePlayers || 50;
  const stats = gameStats[gameId] || { gamesToday: 150, avgBet: 8 };
  const gamesToday = stats.gamesToday;
  const avgBet = stats.avgBet;

  // Countdown effect when opponent found
  useEffect(() => {
    if (matchState === "found" && countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else if (matchState === "found" && countdown === 0) {
      setMatchState("playing");
    }
  }, [matchState, countdown]);

  if (!game) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center bg-[#132743] border border-[#1e3a5f] rounded-2xl p-8">
          <h1 className="text-2xl font-barlow-condensed font-bold mb-4 text-white">Spiel nicht gefunden</h1>
          <Link href="/lobby" className="btn btn-primary">
            Zur Lobby
          </Link>
        </div>
      </div>
    );
  }

  const handleFindMatch = () => {
    setMatchState("searching");
    setTimeout(() => {
      setOpponent(`Player_${Math.floor(Math.random() * 9999)}`);
      setCountdown(3);
      setMatchState("found");
    }, 2000 + Math.random() * 2000);
  };

  const handleCancelSearch = () => {
    setMatchState("idle");
    setOpponent(null);
  };

  const potentialWinnings = calculateWinnings(betAmount);
  const serviceFee = betAmount * 2 * 0.05;
  const gradient = game?.gradient || "linear-gradient(135deg, #667eea 0%, #764ba2 100%)";

  return (
    <div className="min-h-screen pb-16">
      <div className="max-w-[1200px] mx-auto">
        {/* Back Link */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-[#8aa4c0] hover:text-white transition-colors text-sm font-medium"
          style={{ marginBottom: "24px", display: "inline-flex" }}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          Zurück zur Lobby
        </Link>

        <div className="grid lg:grid-cols-3" style={{ gap: "32px" }}>
          {/* LEFT: Game Info */}
          <div className="lg:col-span-2" style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
            {/* Game Visual */}
            <div
              className="relative aspect-video rounded-2xl overflow-hidden"
              style={{ background: gradient }}
            >
              <div className="absolute inset-0 pattern-lines opacity-30" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-48 h-48 md:w-64 md:h-64 opacity-90">
                  <GameIllustration gameId={gameId} />
                </div>
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
            </div>

            {/* Game Title & Description */}
            <div>
              <h1 className="text-3xl md:text-4xl font-barlow-condensed font-black text-white" style={{ marginBottom: "8px" }}>
                {game.name}
              </h1>
              <p className="text-[#8aa4c0] leading-relaxed" style={{ fontSize: "15px" }}>
                {game.description}
              </p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-3" style={{ gap: "16px" }}>
              <div className="bg-[#132743] border border-[#1e3a5f] rounded-xl text-center" style={{ padding: "20px 16px" }}>
                <div className="flex items-center justify-center gap-2 mb-2">
                  <span className="w-2 h-2 bg-[#00b86e] rounded-full animate-pulse" />
                  <span className="text-2xl font-barlow-condensed font-black text-white tracking-wide">
                    {onlinePlayers ?? "—"}
                  </span>
                </div>
                <span className="text-xs text-[#5a7a9a] uppercase tracking-wide">Online</span>
              </div>
              <div className="bg-[#132743] border border-[#1e3a5f] rounded-xl text-center" style={{ padding: "20px 16px" }}>
                <div className="text-2xl font-barlow-condensed font-black text-white tracking-wide mb-2">
                  {avgBet !== null ? `${avgBet}€` : "—"}
                </div>
                <span className="text-xs text-[#5a7a9a] uppercase tracking-wide">Ø Einsatz</span>
              </div>
              <div className="bg-[#132743] border border-[#1e3a5f] rounded-xl text-center" style={{ padding: "20px 16px" }}>
                <div className="text-2xl font-barlow-condensed font-black text-white tracking-wide mb-2">
                  {gamesToday ?? "—"}
                </div>
                <span className="text-xs text-[#5a7a9a] uppercase tracking-wide">Spiele heute</span>
              </div>
            </div>

            {/* Game Rules */}
            <div className="bg-[#132743] border border-[#1e3a5f] rounded-xl" style={{ padding: "24px" }}>
              <h3 className="text-lg font-barlow-condensed font-bold text-white flex items-center gap-2" style={{ marginBottom: "16px" }}>
                <svg className="w-5 h-5 text-[#ff6b00]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                  <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Spielregeln
              </h3>
              <ul className="space-y-3 text-[#8aa4c0]">
                <li className="flex items-start gap-3">
                  <span className="w-1.5 h-1.5 bg-[#ff6b00] rounded-full mt-2 flex-shrink-0" />
                  Beide Spieler starten gleichzeitig
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-1.5 h-1.5 bg-[#ff6b00] rounded-full mt-2 flex-shrink-0" />
                  Der Spieler mit der höheren Punktzahl gewinnt
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-1.5 h-1.5 bg-[#ff6b00] rounded-full mt-2 flex-shrink-0" />
                  Bei Gleichstand wird das Spiel wiederholt
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-1.5 h-1.5 bg-[#ff6b00] rounded-full mt-2 flex-shrink-0" />
                  Der Gewinner erhält den Pot abzüglich 5% Service-Fee
                </li>
              </ul>
            </div>
          </div>

          {/* RIGHT: Sticky Sidebar */}
          <div className="lg:sticky lg:self-start" style={{ top: "96px" }}>
            <div className="bg-[#132743] border border-[#1e3a5f] rounded-2xl" style={{ padding: "24px" }}>
              <h2 className="text-xl font-barlow-condensed font-bold text-white mb-6 flex items-center gap-2">
                <svg className="w-5 h-5 text-[#ff6b00]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                  <path d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                  <path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Duell starten
              </h2>

              {/* IDLE State */}
              {matchState === "idle" && (
                <>
                  {/* Bet Slider */}
                  <div className="mb-6">
                    <label className="block text-sm text-[#8aa4c0] uppercase tracking-wide mb-3 font-semibold">
                      Einsatz wählen
                    </label>
                    <input
                      type="range"
                      min={game.minBet}
                      max={game.maxBet}
                      step={1}
                      value={betAmount}
                      onChange={(e) => setBetAmount(Number(e.target.value))}
                      className="w-full h-2 bg-[#1e3a5f] rounded-lg appearance-none cursor-pointer accent-[#ff6b00] box-border"
                      style={{
                        background: `linear-gradient(to right, #ff6b00 0%, #ff6b00 ${((betAmount - game.minBet) / (game.maxBet - game.minBet)) * 100}%, #1e3a5f ${((betAmount - game.minBet) / (game.maxBet - game.minBet)) * 100}%, #1e3a5f 100%)`
                      }}
                    />
                    <div className="flex justify-between items-center mt-2">
                      <span className="text-xs text-[#5a7a9a]">{formatCurrency(game.minBet)}</span>
                      <span className="text-2xl font-barlow-condensed font-bold text-[#ff6b00]">
                        {formatCurrency(betAmount)}
                      </span>
                      <span className="text-xs text-[#5a7a9a]">{formatCurrency(game.maxBet)}</span>
                    </div>
                  </div>

                  {/* Quick Select */}
                  <div className="mb-6">
                    <label className="block text-sm text-[#8aa4c0] uppercase tracking-wide mb-3 font-semibold">
                      Schnellauswahl
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {quickBets.filter(b => b >= game.minBet && b <= game.maxBet).map((amount) => (
                        <button
                          key={amount}
                          onClick={() => setBetAmount(amount)}
                          className={`py-2 px-3 rounded-lg text-sm font-bold transition-all ${
                            betAmount === amount
                              ? "bg-[#ff6b00] text-white"
                              : "bg-transparent border border-[#1e3a5f] text-[#8aa4c0] hover:border-[#ff6b00] hover:text-white"
                          }`}
                        >
                          {amount}€
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Divider */}
                  <div className="h-px bg-[#1e3a5f] my-6" />

                  {/* Breakdown */}
                  <div className="space-y-3 mb-6">
                    <div className="flex justify-between text-sm">
                      <span className="text-[#8aa4c0]">Dein Einsatz</span>
                      <span className="text-white font-medium">{formatCurrency(betAmount)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-[#8aa4c0]">Gegner Einsatz</span>
                      <span className="text-white font-medium">{formatCurrency(betAmount)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-[#8aa4c0]">Service Fee (5%)</span>
                      <span className="text-[#5a7a9a]">-{formatCurrency(serviceFee)}</span>
                    </div>
                  </div>

                  {/* Divider */}
                  <div className="h-px bg-[#1e3a5f] mb-6" />

                  {/* Potential Winnings */}
                  <div className="flex justify-between items-center mb-6">
                    <span className="text-[#8aa4c0] font-semibold">Möglicher Gewinn</span>
                    <span className="text-3xl font-barlow-condensed font-black text-[#00b86e]">
                      {formatCurrency(potentialWinnings)}
                    </span>
                  </div>

                  {/* CTA Button */}
                  <button
                    onClick={handleFindMatch}
                    className="w-full py-4 bg-[#ff6b00] hover:bg-[#ff8533] text-white font-barlow-condensed font-bold text-lg uppercase tracking-wide rounded-xl transition-all animate-pulse-glow flex items-center justify-center gap-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                      <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    Gegner suchen
                  </button>
                </>
              )}

              {/* SEARCHING State */}
              {matchState === "searching" && (
                <div className="text-center py-8">
                  <div className="w-16 h-16 border-4 border-[#ff6b00] border-t-transparent rounded-full animate-spin mx-auto mb-6" />
                  <p className="text-xl font-barlow-condensed font-bold text-white mb-2">
                    Suche Gegner<span className="animate-pulse">...</span>
                  </p>
                  <p className="text-[#8aa4c0] text-sm mb-8">
                    Einsatz: {formatCurrency(betAmount)}
                  </p>
                  <button
                    onClick={handleCancelSearch}
                    className="px-6 py-3 border border-[#1e3a5f] text-[#8aa4c0] hover:text-white hover:border-white rounded-xl transition-all font-semibold"
                  >
                    Abbrechen
                  </button>
                </div>
              )}

              {/* FOUND State */}
              {matchState === "found" && opponent && (
                <div className="text-center py-6">
                  <div className="w-16 h-16 bg-[#00b86e]/20 rounded-full flex items-center justify-center mx-auto mb-6">
                    <svg className="w-8 h-8 text-[#00b86e]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="3">
                      <path d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <p className="text-xl font-barlow-condensed font-bold text-[#00b86e] mb-4">
                    Gegner gefunden!
                  </p>

                  {/* VS Display */}
                  <div className="flex items-center justify-center gap-4 mb-6">
                    <div className="text-center">
                      <div className="w-14 h-14 bg-[#ff6b00]/20 border-2 border-[#ff6b00] rounded-full flex items-center justify-center mx-auto mb-2">
                        <span className="font-bold text-[#ff6b00]">DU</span>
                      </div>
                      <span className="text-xs text-[#8aa4c0]">Du</span>
                    </div>
                    <div className="text-2xl font-barlow-condensed font-black text-[#ff6b00]">VS</div>
                    <div className="text-center">
                      <div className="w-14 h-14 bg-[#132743] border-2 border-[#1e3a5f] rounded-full flex items-center justify-center mx-auto mb-2">
                        <span className="font-bold text-[#8aa4c0]">?</span>
                      </div>
                      <span className="text-xs text-[#8aa4c0]">{opponent}</span>
                    </div>
                  </div>

                  <div className="text-4xl font-barlow-condensed font-black text-white mb-2">
                    {countdown}
                  </div>
                  <p className="text-[#8aa4c0] text-sm">
                    Spiel startet in {countdown}...
                  </p>
                </div>
              )}

              {/* PLAYING State */}
              {matchState === "playing" && (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-[#ff6b00]/20 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
                    <svg className="w-8 h-8 text-[#ff6b00]" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </div>
                  <p className="text-xl font-barlow-condensed font-bold text-white mb-2">
                    Spiel läuft...
                  </p>
                  <p className="text-[#8aa4c0] text-sm mb-6">
                    vs. {opponent}
                  </p>
                  <div className="bg-[#132743] border border-[#1e3a5f] rounded-xl p-4">
                    <p className="text-[#5a7a9a] text-sm">
                      Spielbereich wird hier angezeigt
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Game Illustrations
function GameIllustration({ gameId }: { gameId: string }) {
  const illustrations: Record<string, React.ReactElement> = {
    "snake-pro": (
      <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-lg">
        <g>
          <circle cx="50" cy="55" r="7" fill="#fff" fillOpacity="0.9" />
          <circle cx="40" cy="48" r="7" fill="#fff" fillOpacity="0.8" />
          <circle cx="32" cy="40" r="7" fill="#fff" fillOpacity="0.7" />
          <circle cx="28" cy="30" r="6" fill="#fff" fillOpacity="0.6" />
          <circle cx="60" cy="58" r="9" fill="#fff" />
          <circle cx="63" cy="54" r="3" fill="#1a1a1a" />
          <circle cx="64" cy="53" r="1" fill="#fff" />
          <path d="M69 58 L78 54 M69 58 L78 62" stroke="#ff4444" strokeWidth="2" strokeLinecap="round" />
        </g>
        <circle cx="80" cy="75" r="8" fill="#ff4444" />
        <path d="M80 67 Q83 64 85 67" stroke="#4ade80" strokeWidth="2" fill="none" />
        <ellipse cx="77" cy="73" rx="2" ry="2.5" fill="#fff" fillOpacity="0.4" />
      </svg>
    ),
    "coin-runner": (
      <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-lg">
        <g>
          <circle cx="40" cy="35" r="12" fill="#ffd93d" />
          <rect x="34" y="45" width="12" height="18" rx="4" fill="#3b82f6" />
          <rect x="32" y="60" width="5" height="16" rx="2" fill="#1e40af" transform="rotate(-25 34 60)" />
          <rect x="43" y="60" width="5" height="16" rx="2" fill="#1e40af" transform="rotate(20 45 60)" />
          <rect x="28" y="48" width="4" height="10" rx="2" fill="#ffd93d" transform="rotate(-40 30 48)" />
          <rect x="46" y="48" width="4" height="10" rx="2" fill="#ffd93d" transform="rotate(25 48 48)" />
          <circle cx="36" cy="33" r="2" fill="#1a1a1a" />
          <circle cx="44" cy="33" r="2" fill="#1a1a1a" />
          <path d="M37 39 Q40 42 43 39" stroke="#1a1a1a" strokeWidth="1.5" fill="none" />
        </g>
        <g>
          <circle cx="70" cy="28" r="10" fill="#ffd700" stroke="#ffaa00" strokeWidth="2" />
          <text x="70" y="32" textAnchor="middle" fontSize="10" fill="#b8860b" fontWeight="bold">$</text>
        </g>
        <g>
          <circle cx="82" cy="50" r="8" fill="#ffd700" stroke="#ffaa00" strokeWidth="2" />
          <text x="82" y="53" textAnchor="middle" fontSize="8" fill="#b8860b" fontWeight="bold">$</text>
        </g>
      </svg>
    ),
    "aim-arena": (
      <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-lg">
        <circle cx="50" cy="50" r="40" fill="none" stroke="#fff" strokeWidth="5" strokeOpacity="0.9" />
        <circle cx="50" cy="50" r="28" fill="none" stroke="#ff4444" strokeWidth="5" />
        <circle cx="50" cy="50" r="16" fill="none" stroke="#fff" strokeWidth="5" strokeOpacity="0.9" />
        <circle cx="50" cy="50" r="6" fill="#ff4444" />
        <g stroke="#00ff88" strokeWidth="2" strokeOpacity="0.8">
          <line x1="50" y1="5" x2="50" y2="20" />
          <line x1="50" y1="80" x2="50" y2="95" />
          <line x1="5" y1="50" x2="20" y2="50" />
          <line x1="80" y1="50" x2="95" y2="50" />
        </g>
        <circle cx="47" cy="48" r="3" fill="#00ff88" />
        <circle cx="52" cy="53" r="2.5" fill="#00ff88" />
        <circle cx="49" cy="45" r="2" fill="#00ff88" />
      </svg>
    ),
    "type-duel": (
      <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-lg">
        <rect x="10" y="50" width="80" height="40" rx="6" fill="#1e293b" stroke="#334155" strokeWidth="2" />
        <rect x="16" y="56" width="10" height="8" rx="2" fill="#334155" />
        <rect x="28" y="56" width="10" height="8" rx="2" fill="#ff6b00" />
        <rect x="40" y="56" width="10" height="8" rx="2" fill="#334155" />
        <rect x="52" y="56" width="10" height="8" rx="2" fill="#334155" />
        <rect x="64" y="56" width="10" height="8" rx="2" fill="#ff6b00" />
        <rect x="76" y="56" width="10" height="8" rx="2" fill="#334155" />
        <rect x="18" y="66" width="10" height="8" rx="2" fill="#334155" />
        <rect x="30" y="66" width="10" height="8" rx="2" fill="#334155" />
        <rect x="42" y="66" width="10" height="8" rx="2" fill="#ff6b00" />
        <rect x="54" y="66" width="10" height="8" rx="2" fill="#334155" />
        <rect x="66" y="66" width="10" height="8" rx="2" fill="#334155" />
        <rect x="30" y="76" width="40" height="8" rx="2" fill="#334155" />
        <text x="25" y="35" fontSize="18" fill="#fff" fontWeight="bold" fontFamily="monospace">A</text>
        <text x="50" y="25" fontSize="22" fill="#00c8ff" fontWeight="bold" fontFamily="monospace">B</text>
        <text x="72" y="40" fontSize="16" fill="#ff6b00" fontWeight="bold" fontFamily="monospace">C</text>
      </svg>
    ),
    "stack-master": (
      <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-lg">
        <rect x="20" y="80" width="60" height="12" rx="2" fill="#3b82f6" />
        <rect x="24" y="68" width="52" height="12" rx="2" fill="#8b5cf6" />
        <rect x="28" y="56" width="44" height="12" rx="2" fill="#ec4899" />
        <rect x="32" y="44" width="36" height="12" rx="2" fill="#f59e0b" />
        <rect x="36" y="32" width="28" height="12" rx="2" fill="#22c55e" />
        <rect x="30" y="18" width="32" height="12" rx="2" fill="#ef4444" fillOpacity="0.8">
          <animate attributeName="x" values="20;60;20" dur="2s" repeatCount="indefinite" />
        </rect>
        <line x1="36" y1="30" x2="36" y2="18" stroke="#fff" strokeWidth="1" strokeDasharray="2,2" strokeOpacity="0.5" />
        <line x1="64" y1="30" x2="64" y2="18" stroke="#fff" strokeWidth="1" strokeDasharray="2,2" strokeOpacity="0.5" />
        <text x="85" y="25" fontSize="12" fill="#fff" fontWeight="bold">5x</text>
      </svg>
    ),
    "puzzle-clash": (
      <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-lg">
        <g>
          <path d="M20 20 h20 v8 a6 6 0 110 12 v8 h-20 v-8 a6 6 0 100-12 z" fill="#8b5cf6" />
          <path d="M48 20 h20 v12 a6 6 0 100 12 v12 h-20 v-12 a6 6 0 110-12 z" fill="#ec4899" />
          <path d="M20 56 h8 a6 6 0 010-12 h12 v28 h-20 z" fill="#06b6d4" />
          <g>
            <path d="M48 58 h8 a6 6 0 100-12 h12 v28 h-20 z" fill="#22c55e" fillOpacity="0.85">
              <animate attributeName="fill-opacity" values="0.85;1;0.85" dur="1.5s" repeatCount="indefinite" />
            </path>
          </g>
        </g>
        <circle cx="82" cy="25" r="3" fill="#ffd700">
          <animate attributeName="opacity" values="1;0.3;1" dur="1s" repeatCount="indefinite" />
        </circle>
        <circle cx="88" cy="45" r="2" fill="#ffd700">
          <animate attributeName="opacity" values="0.3;1;0.3" dur="1s" repeatCount="indefinite" />
        </circle>
      </svg>
    ),
  };

  return illustrations[gameId] || (
    <svg viewBox="0 0 100 100" className="w-full h-full">
      <circle cx="50" cy="50" r="30" fill="none" stroke="#fff" strokeWidth="3" strokeOpacity="0.3" />
      <text x="50" y="58" textAnchor="middle" fontSize="28" fill="#fff" fillOpacity="0.4" fontWeight="bold">?</text>
    </svg>
  );
}
