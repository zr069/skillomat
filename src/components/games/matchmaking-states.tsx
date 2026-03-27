"use client";

import { useState, useEffect } from "react";
import { useLang } from "@/context/language-context";
import { useAuth } from "@/context/auth-context";

// ── Radar Search Animation ──────────────────────────────────────────────────
export function SearchingScreen({ wager, onCancel }: { wager: number; onCancel: () => void }) {
  const { lang } = useLang();
  const l = (de: string, en: string) => lang === "de" ? de : en;

  return (
    <div style={{ width: "100%", padding: "40px 20px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "380px" }}>
      <style>{`
        @keyframes mmPulse { 0% { transform: scale(0.5); opacity: 1; } 100% { transform: scale(1.5); opacity: 0; } }
        @keyframes mmRadar { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
      `}</style>
      <div style={{ position: "relative", width: "120px", height: "120px", margin: "0 auto 32px" }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ position: "absolute", inset: 0, border: "2px solid #00c8ff", borderRadius: "50%", animation: `mmPulse 2s ease-in-out ${i * 0.6}s infinite` }} />
        ))}
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", width: "16px", height: "16px", background: "#00c8ff", borderRadius: "50%", boxShadow: "0 0 20px rgba(0,200,255,0.5)" }} />
        <div style={{ position: "absolute", inset: 0, animation: "mmRadar 2s linear infinite" }}>
          <div style={{ position: "absolute", top: "50%", left: "50%", width: "50%", height: "2px", background: "linear-gradient(to right, #00c8ff, transparent)", transformOrigin: "left center" }} />
        </div>
      </div>
      <p style={{ fontSize: "20px", color: "#fff", fontWeight: 800, marginBottom: "8px", fontFamily: "var(--font-barlow-condensed)" }}>
        {l("Suche nach Gegner...", "Searching for opponent...")}
      </p>
      <p style={{ fontSize: "14px", color: "#6b8aaa", marginBottom: "24px" }}>
        {l(`Einsatz: ${wager.toFixed(2)}€`, `Wager: ${wager.toFixed(2)}€`)}
      </p>
      <button
        onClick={onCancel}
        style={{ padding: "10px 28px", borderRadius: "10px", fontSize: "13px", fontWeight: 600, background: "transparent", border: "1px solid #1e3a5f", color: "#6b8aaa", cursor: "pointer" }}
      >
        {l("Abbrechen", "Cancel")}
      </button>
    </div>
  );
}

// ── Countdown Screen ────────────────────────────────────────────────────────
export function CountdownScreen({ opponentName, seconds: initialSeconds }: { opponentName: string; seconds?: number }) {
  const { lang } = useLang();
  const l = (de: string, en: string) => lang === "de" ? de : en;
  const [count, setCount] = useState(initialSeconds || 5);

  useEffect(() => {
    setCount(initialSeconds || 5);
    const interval = setInterval(() => {
      setCount(prev => {
        if (prev <= 1) { clearInterval(interval); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [initialSeconds]);

  return (
    <div style={{ width: "100%", padding: "40px 20px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "380px" }}>
      <style>{`@keyframes mmCountPop { 0% { transform: scale(0.5); opacity: 0; } 50% { transform: scale(1.2); } 100% { transform: scale(1); opacity: 1; } }`}</style>
      <p style={{ fontSize: "14px", color: "#00c8ff", fontWeight: 600, textTransform: "uppercase", letterSpacing: "2px", marginBottom: "8px" }}>
        {l("Gegner gefunden", "Opponent found")}
      </p>
      <p style={{ fontSize: "18px", color: "#fff", fontWeight: 700, marginBottom: "24px" }}>
        vs. <span style={{ color: "#ef4444" }}>{opponentName || "???"}</span>
      </p>
      <div key={count} style={{ fontSize: "80px", fontWeight: 900, color: "#ef4444", fontFamily: "var(--font-barlow-condensed)", animation: "mmCountPop 0.5s ease-out", textShadow: "0 0 40px rgba(239,68,68,0.4)" }}>
        {count > 0 ? count : "GO!"}
      </div>
      <p style={{ fontSize: "14px", color: "#6b8aaa", marginTop: "16px" }}>
        {l("Mach dich bereit!", "Get ready!")}
      </p>
    </div>
  );
}

// ── Wager Selection Screen ──────────────────────────────────────────────────
export function WagerScreen({ onSearch, wager, setWager, error }: { onSearch: (wager: number) => void; wager: number; setWager: (w: number) => void; error?: string }) {
  const { lang } = useLang();
  const { user } = useAuth();
  const [localError, setLocalError] = useState("");
  const l = (de: string, en: string) => lang === "de" ? de : en;
  const wagerOptions = [1, 2, 5, 10, 25, 50];
  const potentialWin = (wager * 2 * 0.95).toFixed(2);
  const fee = (wager * 2 * 0.05).toFixed(2);

  const handleSearch = () => {
    setLocalError("");
    if (!user) return;
    if (wager > user.balance) {
      setLocalError(l("Nicht genügend Guthaben. Bitte zahle zuerst ein.", "Insufficient balance. Please deposit first."));
      return;
    }
    onSearch(wager);
  };

  return (
    <div style={{ width: "100%", padding: "40px 20px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "380px" }}>
      <div style={{ maxWidth: "400px", width: "100%" }}>
        <h2 style={{ fontSize: "24px", fontWeight: 900, color: "#fff", fontFamily: "var(--font-barlow-condensed)", textAlign: "center", marginBottom: "8px" }}>
          {l("1 vs. 1 Duell", "1 vs. 1 Duel")}
        </h2>
        <p style={{ fontSize: "13px", color: "#6b8aaa", textAlign: "center", marginBottom: "28px" }}>
          {l("Wähle deinen Einsatz und finde einen Gegner.", "Choose your wager and find an opponent.")}
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "8px", marginBottom: "24px" }}>
          {wagerOptions.map((w) => (
            <button
              key={w}
              onClick={() => setWager(w)}
              style={{
                padding: "14px", borderRadius: "12px", fontSize: "16px", fontWeight: 700,
                border: wager === w ? "2px solid #00c8ff" : "1px solid #1e3a5f",
                background: wager === w ? "rgba(0,200,255,0.1)" : "transparent",
                color: wager === w ? "#00c8ff" : "#fff",
                cursor: "pointer", transition: "all 0.15s",
              }}
            >
              {w}€
            </button>
          ))}
        </div>

        <div style={{ background: "#111827", borderRadius: "12px", padding: "16px 20px", marginBottom: "20px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
            <span style={{ fontSize: "13px", color: "#6b8aaa" }}>{l("Einsatz", "Wager")}</span>
            <span style={{ fontSize: "14px", fontWeight: 700, color: "#fff" }}>{wager.toFixed(2)}€</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
            <span style={{ fontSize: "13px", color: "#6b8aaa" }}>{l("Gebühr (5%)", "Fee (5%)")}</span>
            <span style={{ fontSize: "13px", color: "#ef4444" }}>-{fee}€</span>
          </div>
          <div style={{ height: "1px", background: "#1e3a5f", margin: "8px 0" }} />
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ fontSize: "13px", color: "#6b8aaa", fontWeight: 600 }}>{l("Möglicher Gewinn", "Potential Win")}</span>
            <span style={{ fontSize: "18px", fontWeight: 900, color: "#22c55e", fontFamily: "var(--font-barlow-condensed)" }}>{potentialWin}€</span>
          </div>
        </div>

        {user && (
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", padding: "12px 16px", background: "rgba(0,200,255,0.05)", border: "1px solid rgba(0,200,255,0.1)", borderRadius: "10px" }}>
            <span style={{ fontSize: "12px", color: "#6b8aaa" }}>{l("Guthaben", "Balance")}</span>
            <span style={{ fontSize: "15px", fontWeight: 700, color: "#00c8ff" }}>{user.balance.toFixed(2)}€</span>
          </div>
        )}

        {(localError || error) && (
          <div style={{
            background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: "12px",
            padding: "12px 16px", marginBottom: "16px", fontSize: "13px", color: "#ef4444", textAlign: "center",
          }}>
            {localError || error}
          </div>
        )}

        <button
          onClick={handleSearch}
          style={{
            width: "100%", padding: "16px", borderRadius: "14px", fontSize: "16px", fontWeight: 700,
            background: "linear-gradient(135deg, #0088ff, #00c8ff)", color: "#fff", border: "none",
            cursor: "pointer", boxShadow: "0 8px 24px rgba(0,136,255,0.3)", letterSpacing: "0.5px",
          }}
        >
          {l("GEGNER SUCHEN", "FIND OPPONENT")}
        </button>
      </div>
    </div>
  );
}

// ── PvP Result Screen ───────────────────────────────────────────────────────
function Confetti() {
  const particles = Array.from({ length: 30 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 2,
    color: ["#00c8ff", "#22c55e", "#ffd700", "#ef4444", "#8b5cf6"][i % 5],
    size: 4 + Math.random() * 6,
  }));

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden", zIndex: 50 }}>
      <style>{`@keyframes mmConfetti { 0% { transform: translateY(-20px) rotate(0deg); opacity: 1; } 100% { transform: translateY(500px) rotate(720deg); opacity: 0; } }`}</style>
      {particles.map((p) => (
        <div key={p.id} style={{
          position: "absolute", top: "-10px", left: `${p.left}%`,
          width: `${p.size}px`, height: `${p.size}px`,
          background: p.color, borderRadius: p.id % 3 === 0 ? "50%" : "0",
          animation: `mmConfetti 3s ease-in ${p.delay}s forwards`,
        }} />
      ))}
    </div>
  );
}

export function PvPResultScreen({
  gameEndData,
  opponentName,
  scoreLabel,
  onPlayAgain,
}: {
  gameEndData: { winner: string; your_score: number; opponent_score: number; your_wpm: number; opponent_wpm: number; winnings: string };
  opponentName: string;
  scoreLabel?: string;
  onPlayAgain: () => void;
}) {
  const { lang } = useLang();
  const l = (de: string, en: string) => lang === "de" ? de : en;

  const won = gameEndData.winner === "win";
  const draw = gameEndData.winner === "draw";
  const winningsFormatted = (parseFloat(gameEndData.winnings || "0") / 100).toFixed(2);
  const label = scoreLabel || "WPM";

  return (
    <div style={{ width: "100%", padding: "20px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "380px", position: "relative" }}>
      {won && <Confetti />}
      <style>{`@keyframes mmResultSlide { 0% { transform: translateY(20px); opacity: 0; } 100% { transform: translateY(0); opacity: 1; } }`}</style>
      <div style={{ textAlign: "center", maxWidth: "440px", width: "100%", animation: "mmResultSlide 0.5s ease-out" }}>
        <p style={{
          fontSize: "42px", fontWeight: 900, fontFamily: "var(--font-barlow-condensed)",
          color: won ? "#22c55e" : draw ? "#6b8aaa" : "#ef4444",
          marginBottom: "8px",
          textShadow: won ? "0 0 30px rgba(34,197,94,0.4)" : draw ? "none" : "0 0 30px rgba(239,68,68,0.4)",
        }}>
          {won ? l("GEWONNEN!", "YOU WIN!") : draw ? l("UNENTSCHIEDEN", "DRAW") : l("VERLOREN", "YOU LOSE")}
        </p>

        {won && parseFloat(winningsFormatted) > 0 && (
          <p style={{ fontSize: "28px", fontWeight: 900, color: "#22c55e", fontFamily: "var(--font-barlow-condensed)", marginBottom: "20px" }}>
            +{winningsFormatted}€
          </p>
        )}

        <div style={{ background: "#111827", border: "1px solid #1e3a5f", borderRadius: "14px", padding: "20px", marginBottom: "24px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ textAlign: "center", flex: 1 }}>
              <p style={{ fontSize: "12px", color: "#6b8aaa", marginBottom: "4px" }}>{l("Du", "You")}</p>
              <p style={{ fontSize: "32px", fontWeight: 900, color: "#00c8ff", fontFamily: "var(--font-barlow-condensed)" }}>{Math.round(gameEndData.your_wpm)}</p>
              <p style={{ fontSize: "11px", color: "#4a5a6a" }}>{label}</p>
              <p style={{ fontSize: "14px", fontWeight: 700, color: "#fff", marginTop: "4px" }}>{gameEndData.your_score} {l("Punkte", "Points")}</p>
            </div>
            <div style={{ fontSize: "20px", fontWeight: 900, color: "#1e3a5f", padding: "0 16px" }}>VS</div>
            <div style={{ textAlign: "center", flex: 1 }}>
              <p style={{ fontSize: "12px", color: "#6b8aaa", marginBottom: "4px" }}>{opponentName}</p>
              <p style={{ fontSize: "32px", fontWeight: 900, color: "#ef4444", fontFamily: "var(--font-barlow-condensed)" }}>{Math.round(gameEndData.opponent_wpm)}</p>
              <p style={{ fontSize: "11px", color: "#4a5a6a" }}>{label}</p>
              <p style={{ fontSize: "14px", fontWeight: 700, color: "#fff", marginTop: "4px" }}>{gameEndData.opponent_score} {l("Punkte", "Points")}</p>
            </div>
          </div>
        </div>

        <div style={{ display: "flex", gap: "10px", justifyContent: "center" }}>
          <a href="/" style={{ padding: "12px 24px", borderRadius: "12px", fontSize: "14px", fontWeight: 700, background: "transparent", border: "1px solid #1e3a5f", color: "#6b8aaa", textDecoration: "none" }}>
            {l("Zurück", "Back")}
          </a>
          <button
            onClick={onPlayAgain}
            style={{ padding: "12px 32px", borderRadius: "12px", fontSize: "14px", fontWeight: 700, background: "#00c8ff", color: "#000", border: "none", cursor: "pointer" }}
          >
            {l("NOCHMAL SPIELEN", "PLAY AGAIN")}
          </button>
        </div>
      </div>
    </div>
  );
}
