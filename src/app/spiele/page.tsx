"use client";

import Link from "next/link";
import { GAMES } from "@/lib/games";
import { GameIllustration } from "@/components/games/game-illustrations";
import { useLang } from "@/context/language-context";
import { AuthGate } from "@/components/auth/auth-gate";

export default function SpielePage() {
  const { lang } = useLang();
  const l = (de: string, en: string) => lang === "de" ? de : en;

  const getBadgeLabel = (badge: string) => {
    switch (badge) {
      case "hot": return "Hot";
      case "new": return l("Neu", "New");
      case "top": return "Top";
      case "exclusive": return l("Exklusiv", "Exclusive");
      default: return badge;
    }
  };

  const getBadgeColor = (badge: string) => {
    switch (badge) {
      case "hot": return "#ef4444";
      case "new": return "#00c8ff";
      case "top": return "#ffd700";
      case "exclusive": return "#8b5cf6";
      default: return "#6b8aaa";
    }
  };

  return (
    <div style={{ padding: "32px 0" }}>
      <div style={{ marginBottom: "32px" }}>
        <h1 style={{ fontSize: "32px", fontWeight: 900, color: "#fff", marginBottom: "8px", fontFamily: "var(--font-barlow-condensed)" }}>
          {l("Alle Spiele", "All Games")}
        </h1>
        <p style={{ fontSize: "15px", color: "#6b8aaa" }}>
          {l(`${GAMES.length} Spiele verfügbar — spiele im Demo-Modus oder um echtes Geld.`, `${GAMES.length} games available — play in demo mode or for real money.`)}
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "16px" }}>
        {GAMES.map((game) => (
          <AuthGate key={game.id}>
            <Link
              href={`/game/${game.id}`}
              style={{
                display: "block",
                background: "#0a1628",
                border: "1px solid #1e3a5f",
                borderRadius: "16px",
                overflow: "hidden",
                textDecoration: "none",
                transition: "border-color 0.2s, transform 0.2s",
              }}
            >
              {/* Game Illustration */}
              <div style={{ aspectRatio: "1", position: "relative", background: game.gradient }}>
                <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", padding: "20%" }}>
                  <GameIllustration gameId={game.id} />
                </div>
                {/* Badge */}
                {game.badge && (
                  <div style={{
                    position: "absolute", top: "10px", left: "10px",
                    padding: "3px 8px", borderRadius: "6px", fontSize: "10px", fontWeight: 700,
                    textTransform: "uppercase",
                    background: getBadgeColor(game.badge),
                    color: game.badge === "top" ? "#000" : "#fff",
                  }}>
                    {getBadgeLabel(game.badge)}
                  </div>
                )}
                {/* Online Players */}
                <div style={{
                  position: "absolute", top: "10px", right: "10px",
                  display: "flex", alignItems: "center", gap: "4px",
                  background: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)",
                  padding: "3px 8px", borderRadius: "20px",
                }}>
                  <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#22c55e" }} />
                  <span style={{ fontSize: "10px", fontWeight: 600, color: "#fff" }}>{game.onlinePlayers}</span>
                </div>
              </div>

              {/* Info */}
              <div style={{ padding: "14px 16px" }}>
                <h3 style={{ fontSize: "15px", fontWeight: 700, color: "#fff", marginBottom: "4px" }}>{game.name}</h3>
                <p style={{ fontSize: "12px", color: "#6b8aaa", lineHeight: 1.4, marginBottom: "8px", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                  {game.description}
                </p>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: "12px", color: "#00c8ff", fontWeight: 700 }}>{l("Ab", "From")} {game.minBet}€</span>
                  <span style={{ fontSize: "11px", color: "#4a5a6a", textTransform: "capitalize" }}>{game.category}</span>
                </div>
              </div>
            </Link>
          </AuthGate>
        ))}
      </div>
    </div>
  );
}
