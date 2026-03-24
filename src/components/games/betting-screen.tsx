"use client";

import { useState } from "react";
import Link from "next/link";
import { useLang } from "@/context/language-context";
import { t } from "@/lib/translations";

interface BettingScreenProps {
  gameName: string;
  betOptions?: number[];
  defaultBet?: number;
  onStart: (bet: number) => void;
}

export function BettingScreen({ gameName, betOptions = [1, 2, 5, 10, 25], defaultBet = 5, onStart }: BettingScreenProps) {
  const [selectedBet, setSelectedBet] = useState(defaultBet);
  const { lang } = useLang();
  const text = t[lang];
  const potentialWin = (selectedBet * 1.9).toFixed(2);

  return (
    <div style={{ minHeight: "calc(100vh - 80px)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: "100%", maxWidth: "480px", padding: "0 16px" }}>
        {/* Back + Title */}
        <div style={{ display: "flex", alignItems: "center", marginBottom: "32px" }}>
          <Link
            href="/"
            style={{ color: "#888", display: "flex", alignItems: "center", justifyContent: "center", width: "40px", height: "40px", borderRadius: "12px", background: "rgba(255,255,255,0.04)", border: "1px solid #1a2f4a", textDecoration: "none" }}
          >
            <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
              <path d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
          <h1 style={{ flex: 1, textAlign: "center", fontSize: "20px", fontWeight: 800, color: "#fff", letterSpacing: "1px", fontFamily: "var(--font-barlow-condensed)" }}>
            {gameName}
          </h1>
          <div style={{ width: "40px" }} />
        </div>

        {/* Betting Card */}
        <div className="betting-card" style={{ background: "#0b1828", border: "1px solid #1a2f4a", borderRadius: "20px" }}>
          {/* Bet Selection */}
          <p style={{ fontSize: "13px", color: "#888", textTransform: "uppercase", letterSpacing: "1.5px", fontWeight: 600, textAlign: "center", marginBottom: "16px" }}>
            {text.selectBet}
          </p>

          <div className="bet-buttons-grid" style={{ display: "grid", gap: "10px", marginBottom: "36px" }}>
            {betOptions.map(bet => (
              <button
                key={bet}
                onClick={() => setSelectedBet(bet)}
                style={{
                  padding: "14px 0",
                  borderRadius: "12px",
                  border: selectedBet === bet ? "none" : "1px solid #1a2f4a",
                  background: selectedBet === bet ? "#00c8ff" : "transparent",
                  color: selectedBet === bet ? "#000" : "#fff",
                  fontSize: "15px",
                  fontWeight: 700,
                  cursor: "pointer",
                  transition: "all 0.15s",
                }}
              >
                {bet}€
              </button>
            ))}
          </div>

          {/* Divider */}
          <div style={{ height: "1px", background: "#1a2f4a", marginBottom: "28px" }} />

          {/* Potential Winnings */}
          <div style={{ textAlign: "center", marginBottom: "36px" }}>
            <p style={{ fontSize: "13px", color: "#666", marginBottom: "8px" }}>
              {text.potentialWin}
            </p>
            <p style={{ fontSize: "36px", fontWeight: 900, color: "#22c55e", fontFamily: "var(--font-barlow-condensed)", letterSpacing: "-0.5px" }}>
              {potentialWin}€
            </p>
          </div>

          {/* Start Button */}
          <button
            onClick={() => onStart(selectedBet)}
            style={{
              width: "100%",
              padding: "16px",
              background: "linear-gradient(135deg, #0088ff, #00c8ff)",
              border: "none",
              borderRadius: "14px",
              color: "#fff",
              fontSize: "15px",
              fontWeight: 700,
              letterSpacing: "1px",
              cursor: "pointer",
              boxShadow: "0 8px 24px rgba(0,136,255,0.3)",
              transition: "all 0.2s",
            }}
          >
            {text.startGame}
          </button>
        </div>
      </div>
    </div>
  );
}
