"use client";

import { useState } from "react";
import { GameCard } from "@/components/games/game-card";
import { Button } from "@/components/ui/button";
import { GAMES } from "@/lib/games";
import { cn } from "@/lib/utils";

type FilterType = "all" | "low" | "mid" | "high";

const filters: { value: FilterType; label: string; range?: [number, number] }[] = [
  { value: "all", label: "Alle" },
  { value: "low", label: "1-25€", range: [1, 25] },
  { value: "mid", label: "25-50€", range: [25, 50] },
  { value: "high", label: "50€+", range: [50, Infinity] },
];

export default function LobbyPage() {
  const [activeFilter, setActiveFilter] = useState<FilterType>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredGames = GAMES.filter((game) => {
    // Search filter
    if (searchQuery && !game.name.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }

    // Bet range filter
    if (activeFilter !== "all") {
      const filter = filters.find((f) => f.value === activeFilter);
      if (filter?.range) {
        const [min, max] = filter.range;
        if (game.maxBet < min || game.minBet > max) {
          return false;
        }
      }
    }

    return true;
  });

  return (
    <div className="min-h-screen py-12">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-barlow-condensed font-bold mb-4">Lobby</h1>
          <p className="text-muted text-lg">
            Wähle dein Spiel und fordere einen Gegner heraus.
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <input
              type="text"
              placeholder="Spiel suchen..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-card border border-border px-4 py-2.5 text-white placeholder:text-muted focus:outline-none focus:border-accent transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-white"
              >
                &times;
              </button>
            )}
          </div>

          {/* Bet Range Filter */}
          <div className="flex gap-2">
            {filters.map((filter) => (
              <Button
                key={filter.value}
                variant={activeFilter === filter.value ? "primary" : "secondary"}
                size="sm"
                onClick={() => setActiveFilter(filter.value)}
              >
                {filter.label}
              </Button>
            ))}
          </div>
        </div>

        {/* Active Matches Banner */}
        <div className="bg-accent/10 border border-accent p-4 mb-8 flex items-center justify-between">
          <div>
            <span className="text-accent font-semibold">Live Matches:</span>
            <span className="text-white ml-2">24 aktive Duelle warten auf Gegner</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-accent rounded-full animate-pulse"></span>
            <span className="text-sm text-muted">Live</span>
          </div>
        </div>

        {/* Games Grid */}
        {filteredGames.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredGames.map((game) => (
              <GameCard
                key={game.id}
                id={game.id}
                name={game.name}
                description={game.description}
                minBet={game.minBet}
                maxBet={game.maxBet}
                activePlayers={Math.floor(Math.random() * 50) + 5}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <p className="text-muted text-lg">Keine Spiele gefunden.</p>
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => {
                setSearchQuery("");
                setActiveFilter("all");
              }}
            >
              Filter zurücksetzen
            </Button>
          </div>
        )}

        {/* Open Matches */}
        <section className="mt-16">
          <h2 className="text-2xl font-barlow-condensed font-bold mb-6">Offene Duelle</h2>

          <div className="bg-card border border-border">
            <div className="grid grid-cols-5 gap-4 p-4 border-b border-border text-sm text-muted uppercase tracking-wide">
              <div>Spiel</div>
              <div>Spieler</div>
              <div>Einsatz</div>
              <div>Gewinne</div>
              <div></div>
            </div>

            {/* Sample open matches */}
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="grid grid-cols-5 gap-4 p-4 border-b border-border last:border-b-0 items-center hover:bg-card-hover transition-colors"
              >
                <div className="font-semibold">{GAMES[i % GAMES.length].name}</div>
                <div className="text-muted">Player_{Math.floor(Math.random() * 1000)}</div>
                <div className="text-accent font-semibold">{(i * 5 + 5).toFixed(2)}€</div>
                <div className="text-success font-semibold">{((i * 5 + 5) * 1.9).toFixed(2)}€</div>
                <div>
                  <Button size="sm">Beitreten</Button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
