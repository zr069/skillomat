"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { GameIllustration } from "@/components/games/game-illustrations";
import { useLang } from "@/context/language-context";
import { t } from "@/lib/translations";

// Mock tournament data with status
const tournaments = [
  { id: 1, name: "Snake Weekly", gameId: "snake-pro", prize: "\u20AC500", players: 87, maxPlayers: 128, date: "Sa 29. M\u00E4rz \u00B7 20:00", status: "open" as const },
  { id: 2, name: "Type Duel Cup", gameId: "type-duel", prize: "\u20AC250", players: 41, maxPlayers: 64, date: "So 30. M\u00E4rz \u00B7 18:00", status: "live" as const },
  { id: 3, name: "Aim Arena Open", gameId: "aim-arena", prize: "\u20AC1.000", players: 203, maxPlayers: 256, date: "Sa 5. April \u00B7 21:00", status: "upcoming" as const },
  { id: 4, name: "Pong Pro Masters", gameId: "pong-pro", prize: "\u20AC750", players: 28, maxPlayers: 64, date: "Fr 4. April \u00B7 19:00", status: "open" as const },
  { id: 5, name: "Click Speed Grand Prix", gameId: "click-master", prize: "\u20AC2.000", players: 156, maxPlayers: 512, date: "Sa 12. April \u00B7 20:00", status: "upcoming" as const },
  { id: 6, name: "Puzzle Clash League", gameId: "puzzle-clash", prize: "\u20AC300", players: 19, maxPlayers: 32, date: "So 6. April \u00B7 17:00", status: "live" as const },
];

// Mock ranking data
const rankings = [
  { rank: 1, name: "SnakeGod", played: 47, wins: 38, earned: "\u20AC2.840" },
  { rank: 2, name: "AimBot_X", played: 52, wins: 41, earned: "\u20AC2.210" },
  { rank: 3, name: "TypeMaster99", played: 33, wins: 24, earned: "\u20AC1.890" },
  { rank: 4, name: "ClickQueen", played: 61, wins: 45, earned: "\u20AC1.650" },
  { rank: 5, name: "PuzzleWiz", played: 28, wins: 19, earned: "\u20AC1.420" },
];

function TurniereContent() {
  const { lang } = useLang();
  const text = t[lang];
  const searchParams = useSearchParams();
  const filter = searchParams.get("filter");

  // Filter tournaments based on filter param
  const filteredTournaments = (() => {
    if (!filter) return tournaments;
    if (filter === "live") return tournaments.filter(t => t.status === "live");
    if (filter === "open") return tournaments.filter(t => t.status === "open");
    if (filter === "upcoming") return tournaments.filter(t => t.status === "upcoming");
    if (filter === "mine") return []; // Empty for now (requires login)
    if (filter === "ranking") return [...tournaments].sort((a, b) => b.players - a.players);
    return tournaments;
  })();

  return (
    <div className="min-h-screen pb-8">
      <div style={{ padding: "24px 16px" }} className="max-w-[1400px] mx-auto">
        {/* Filter: mine - Login Required */}
        {filter === "mine" && (
          <div style={{ textAlign: "center", padding: "48px 24px" }}>
            <div style={{ color: "#fff", fontSize: "18px", fontWeight: 700, marginBottom: "8px" }}>
              {text.pleaseLogin}
            </div>
            <div style={{ color: "#6b8aaa", fontSize: "14px", marginBottom: "24px" }}>
              {text.loginToSeeTournaments}
            </div>
            <button
              style={{
                background: "linear-gradient(135deg, #0055ff, #00c8ff)",
                color: "#fff",
                border: "none",
                borderRadius: "10px",
                padding: "12px 28px",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              {text.signInNow}
            </button>
          </div>
        )}

        {/* Filter: ranking - Rankings Table */}
        {filter === "ranking" && (
          <>
            <h2 style={{ fontSize: "20px", fontWeight: 900, color: "#fff", marginBottom: "24px" }}>
              {text.rankingsTitle}
            </h2>
            <div style={{ background: "#0b1828", border: "1px solid #1e3a5f", borderRadius: "14px", overflow: "hidden" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid #1e3a5f" }}>
                    <th style={{ padding: "14px 16px", textAlign: "left", color: "#6b8aaa", fontSize: "12px", fontWeight: 600, textTransform: "uppercase" }}>
                      {text.rankColumn}
                    </th>
                    <th style={{ padding: "14px 16px", textAlign: "left", color: "#6b8aaa", fontSize: "12px", fontWeight: 600, textTransform: "uppercase" }}>
                      {text.playerColumn}
                    </th>
                    <th style={{ padding: "14px 16px", textAlign: "center", color: "#6b8aaa", fontSize: "12px", fontWeight: 600, textTransform: "uppercase" }}>
                      {text.tournamentsColumn}
                    </th>
                    <th style={{ padding: "14px 16px", textAlign: "center", color: "#6b8aaa", fontSize: "12px", fontWeight: 600, textTransform: "uppercase" }}>
                      {text.winsColumn}
                    </th>
                    <th style={{ padding: "14px 16px", textAlign: "right", color: "#6b8aaa", fontSize: "12px", fontWeight: 600, textTransform: "uppercase" }}>
                      {text.earnedColumn}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rankings.map((player) => (
                    <tr
                      key={player.rank}
                      style={{
                        borderBottom: "1px solid #1e3a5f",
                        background: player.rank <= 3
                          ? player.rank === 1 ? "rgba(255,215,0,0.08)"
                            : player.rank === 2 ? "rgba(192,192,192,0.08)"
                            : "rgba(205,127,50,0.08)"
                          : "transparent",
                      }}
                    >
                      <td style={{ padding: "14px 16px" }}>
                        <span style={{
                          fontWeight: 700,
                          fontSize: "14px",
                          color: player.rank === 1 ? "#ffd700"
                            : player.rank === 2 ? "#c0c0c0"
                            : player.rank === 3 ? "#cd7f32"
                            : "#fff",
                        }}>
                          #{player.rank}
                        </span>
                      </td>
                      <td style={{ padding: "14px 16px", color: "#fff", fontWeight: 600, fontSize: "14px" }}>
                        {player.name}
                      </td>
                      <td style={{ padding: "14px 16px", textAlign: "center", color: "#6b8aaa", fontSize: "14px" }}>
                        {player.played}
                      </td>
                      <td style={{ padding: "14px 16px", textAlign: "center", color: "#22c55e", fontWeight: 600, fontSize: "14px" }}>
                        {player.wins}
                      </td>
                      <td style={{ padding: "14px 16px", textAlign: "right", color: "#00c8ff", fontWeight: 700, fontSize: "14px" }}>
                        {player.earned}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* Other filters: Tournament Grid */}
        {filter !== "mine" && filter !== "ranking" && (
          <>
            <h2 style={{ fontSize: "20px", fontWeight: 900, color: "#fff", marginBottom: "24px" }}>
              {text.currentTournaments}
            </h2>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
                gap: "16px",
              }}
            >
              {filteredTournaments.map((tournament) => (
                <div
                  key={tournament.id}
                  style={{
                    background: "#0b1828",
                    border: "1px solid #1e3a5f",
                    borderRadius: "14px",
                    overflow: "hidden",
                  }}
                >
                  {/* Game Illustration */}
                  <div style={{ height: "140px", position: "relative", background: "#1a2f4a" }}>
                    <GameIllustration gameId={tournament.gameId} />
                    {/* Status Badge */}
                    <div
                      style={{
                        position: "absolute",
                        top: "12px",
                        left: "12px",
                        background: tournament.status === "live" ? "#e53935"
                          : tournament.status === "open" ? "#22c55e"
                          : "#6b8aaa",
                        borderRadius: "4px",
                        padding: "3px 8px",
                        fontSize: "10px",
                        fontWeight: 700,
                        color: "#fff",
                        letterSpacing: "1px",
                        display: "flex",
                        alignItems: "center",
                        gap: "4px",
                      }}
                    >
                      {tournament.status === "live" && (
                        <span
                          style={{
                            width: "6px",
                            height: "6px",
                            borderRadius: "50%",
                            background: "#fff",
                            animation: "pulse 1.5s infinite",
                          }}
                        />
                      )}
                      {tournament.status === "live" ? text.statusLive
                        : tournament.status === "open" ? text.statusOpen
                        : text.statusUpcoming}
                    </div>
                  </div>

                  {/* Info */}
                  <div style={{ padding: "16px" }}>
                    <div style={{ fontSize: "16px", fontWeight: 900, color: "#fff", marginBottom: "4px" }}>
                      {tournament.name}
                    </div>
                    <div style={{ fontSize: "12px", color: "#6b8aaa", marginBottom: "16px" }}>
                      {tournament.date}
                    </div>

                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "16px" }}>
                      <div>
                        <div style={{ fontSize: "11px", color: "#6b8aaa", textTransform: "uppercase" }}>
                          {text.prizePool}
                        </div>
                        <div style={{ fontSize: "20px", fontWeight: 900, color: "#00c8ff" }}>
                          {tournament.prize}
                        </div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <div style={{ fontSize: "11px", color: "#6b8aaa", textTransform: "uppercase" }}>
                          {text.participants}
                        </div>
                        <div style={{ fontSize: "16px", fontWeight: 700, color: "#fff" }}>
                          {tournament.players}/{tournament.maxPlayers}
                        </div>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div style={{ background: "#1e3a5f", borderRadius: "4px", height: "4px", marginBottom: "16px" }}>
                      <div
                        style={{
                          background: "#00c8ff",
                          borderRadius: "4px",
                          height: "4px",
                          width: `${(tournament.players / tournament.maxPlayers) * 100}%`,
                        }}
                      />
                    </div>

                    <button
                      style={{
                        width: "100%",
                        padding: "12px",
                        background: "linear-gradient(135deg, #0055ff, #00c8ff)",
                        border: "none",
                        borderRadius: "10px",
                        color: "#fff",
                        fontWeight: 700,
                        fontSize: "14px",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "8px",
                      }}
                    >
                      {text.joinTournament} →
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {filteredTournaments.length === 0 && (
              <div style={{ textAlign: "center", padding: "48px 24px", color: "#6b8aaa" }}>
                {text.noTournamentsFound}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default function TurnierePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen pb-8">
        <div style={{ padding: "24px 16px" }} className="max-w-[1400px] mx-auto">
          <div className="animate-pulse" style={{ height: "24px", width: "200px", background: "#1e3a5f", borderRadius: "8px", marginBottom: "24px" }} />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "16px" }}>
            {[...Array(6)].map((_, i) => (
              <div key={i} className="animate-pulse" style={{ height: "320px", background: "#0b1828", borderRadius: "14px" }} />
            ))}
          </div>
        </div>
      </div>
    }>
      <TurniereContent />
    </Suspense>
  );
}
