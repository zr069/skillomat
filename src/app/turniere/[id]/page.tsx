"use client";

import { useState, useEffect, useCallback, use } from "react";
import Link from "next/link";
import { useLang } from "@/context/language-context";
import { useAuth } from "@/context/auth-context";
import { useAuthModal } from "@/context/auth-modal-context";
import { getTournament, joinTournament, getLeaderboard, ApiError } from "@/lib/tournament-api";
import type { Tournament, LeaderboardEntry } from "@/lib/tournament-api";

export default function TournamentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { lang } = useLang();
  const { user, loading: authLoading } = useAuth();
  const { openModal } = useAuthModal();
  const l = useCallback((de: string, en: string) => lang === "de" ? de : en, [lang]);

  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState("");

  const fetchData = useCallback(async () => {
    try {
      const [t, lb] = await Promise.all([
        getTournament(id),
        getLeaderboard(id),
      ]);
      setTournament(t);
      setLeaderboard(lb);
    } catch {
      // Tournament not found
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (!authLoading) {
      fetchData();
    }
  }, [fetchData, authLoading, user]);

  const handleJoin = async () => {
    if (!user) {
      openModal("login");
      return;
    }
    setJoining(true);
    setError("");
    try {
      await joinTournament(id);
      await fetchData();
      window.dispatchEvent(new Event("wallet-updated"));
    } catch (err) {
      if (err instanceof ApiError) setError(err.message);
      else setError(l("Ein Fehler ist aufgetreten.", "An error occurred."));
    } finally {
      setJoining(false);
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString(lang === "de" ? "de-DE" : "en-US", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: "100px 0" }}>
        <div style={{ width: "32px", height: "32px", border: "3px solid #1e3a5f", borderTopColor: "#00c8ff", borderRadius: "50%", animation: "spin 0.6s linear infinite" }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
      </div>
    );
  }

  if (!tournament) {
    return (
      <div style={{ textAlign: "center", padding: "100px 20px" }}>
        <p style={{ fontSize: "18px", color: "#6b8aaa" }}>{l("Turnier nicht gefunden.", "Tournament not found.")}</p>
        <Link href="/turniere" style={{ color: "#00c8ff", textDecoration: "none", marginTop: "16px", display: "inline-block" }}>
          {l("← Zurück zu Turnieren", "← Back to tournaments")}
        </Link>
      </div>
    );
  }

  const isActive = tournament.status === "active";
  const canJoin = (tournament.status === "active" || tournament.status === "upcoming") && !tournament.is_participant;
  const canPlay = isActive && tournament.is_participant;
  const userRank = leaderboard.find(e => e.user_id === user?.id);

  return (
    <div style={{ padding: "32px 0" }}>
      {/* Back */}
      <Link href="/turniere" style={{ color: "#6b8aaa", textDecoration: "none", fontSize: "14px", display: "inline-flex", alignItems: "center", gap: "6px", marginBottom: "24px" }}>
        <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2"><path d="M15 19l-7-7 7-7" /></svg>
        {l("Alle Turniere", "All Tournaments")}
      </Link>

      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "20px", marginBottom: "32px" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "8px" }}>
            <h1 style={{ fontSize: "28px", fontWeight: 900, color: "#fff", fontFamily: "var(--font-barlow-condensed)" }}>
              {tournament.name}
            </h1>
            <span style={{
              fontSize: "11px", fontWeight: 700, padding: "4px 10px", borderRadius: "6px", textTransform: "uppercase",
              background: isActive ? "rgba(34,197,94,0.15)" : "rgba(0,200,255,0.1)",
              color: isActive ? "#22c55e" : "#00c8ff",
              border: isActive ? "1px solid rgba(34,197,94,0.3)" : "1px solid rgba(0,200,255,0.2)",
            }}>
              {isActive ? "Live" : tournament.status === "upcoming" ? l("Demnächst", "Upcoming") : l("Beendet", "Ended")}
            </span>
          </div>
          <p style={{ fontSize: "15px", color: "#6b8aaa", maxWidth: "600px", lineHeight: 1.6 }}>
            {tournament.description}
          </p>
        </div>
        <div style={{ display: "flex", gap: "10px" }}>
          {canJoin && (
            <button
              onClick={handleJoin}
              disabled={joining}
              style={{
                padding: "12px 28px", borderRadius: "12px", fontSize: "14px", fontWeight: 700,
                background: joining ? "#1e3a5f" : "#00c8ff", color: joining ? "#6b8aaa" : "#000",
                border: "none", cursor: joining ? "wait" : "pointer",
              }}
            >
              {joining ? "..." : l("Beitreten", "Join")}
            </button>
          )}
          {canPlay && (
            <Link
              href={`/turniere/${tournament.id}/play`}
              style={{
                padding: "12px 28px", borderRadius: "12px", fontSize: "14px", fontWeight: 700,
                background: "#22c55e", color: "#000", textDecoration: "none",
              }}
            >
              {l("Jetzt spielen", "Play Now")}
            </Link>
          )}
        </div>
      </div>

      {error && (
        <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: "10px", padding: "12px 16px", marginBottom: "20px", fontSize: "13px", color: "#ef4444" }}>
          {error}
        </div>
      )}

      {/* Stats Row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "12px", marginBottom: "32px" }}>
        {[
          { label: l("Teilnehmer", "Participants"), value: `${tournament.participant_count}${tournament.max_participants > 0 ? `/${tournament.max_participants}` : ""}` },
          { label: l("Eintritt", "Entry"), value: parseFloat(tournament.entry_fee) === 0 ? l("Kostenlos", "Free") : `${tournament.entry_fee}€`, color: parseFloat(tournament.entry_fee) === 0 ? "#22c55e" : "#fff" },
          { label: l("Start", "Start"), value: formatDate(tournament.start_date) },
          { label: l("Ende", "End"), value: formatDate(tournament.end_date) },
        ].map((stat, i) => (
          <div key={i} style={{ background: "#0a1628", border: "1px solid #1e3a5f", borderRadius: "12px", padding: "16px 20px" }}>
            <p style={{ fontSize: "11px", color: "#4a5a6a", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "6px" }}>{stat.label}</p>
            <p style={{ fontSize: "15px", fontWeight: 700, color: (stat as { color?: string }).color || "#fff" }}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Your Rank */}
      {userRank && (
        <div style={{
          background: "rgba(0,200,255,0.06)", border: "1px solid rgba(0,200,255,0.15)", borderRadius: "14px",
          padding: "20px 24px", marginBottom: "32px", display: "flex", alignItems: "center", justifyContent: "space-between",
        }}>
          <div>
            <p style={{ fontSize: "12px", color: "#6b8aaa", marginBottom: "4px" }}>{l("Dein Rang", "Your Rank")}</p>
            <p style={{ fontSize: "28px", fontWeight: 900, color: "#00c8ff", fontFamily: "var(--font-barlow-condensed)" }}>#{userRank.rank}</p>
          </div>
          <div style={{ textAlign: "right" }}>
            <p style={{ fontSize: "12px", color: "#6b8aaa", marginBottom: "4px" }}>{l("Beste Punktzahl", "Best Score")}</p>
            <p style={{ fontSize: "28px", fontWeight: 900, color: "#fff", fontFamily: "var(--font-barlow-condensed)" }}>{userRank.best_score} WPM</p>
          </div>
        </div>
      )}

      {/* Leaderboard */}
      <div style={{ background: "#0a1628", border: "1px solid #1e3a5f", borderRadius: "16px", overflow: "hidden" }}>
        <div style={{ padding: "20px 24px", borderBottom: "1px solid #1e3a5f" }}>
          <h2 style={{ fontSize: "18px", fontWeight: 800, color: "#fff" }}>
            {l("Rangliste", "Leaderboard")}
          </h2>
        </div>

        {leaderboard.length === 0 ? (
          <div style={{ padding: "40px 24px", textAlign: "center", color: "#4a5a6a", fontSize: "14px" }}>
            {l("Noch keine Ergebnisse. Sei der Erste!", "No results yet. Be the first!")}
          </div>
        ) : (
          <>
            {/* Header */}
            <div style={{ display: "grid", gridTemplateColumns: "60px 1fr 100px", padding: "12px 24px", borderBottom: "1px solid #1a2535" }}>
              <span style={{ fontSize: "11px", color: "#4a5a6a", textTransform: "uppercase", fontWeight: 600 }}>#</span>
              <span style={{ fontSize: "11px", color: "#4a5a6a", textTransform: "uppercase", fontWeight: 600 }}>{l("Spieler", "Player")}</span>
              <span style={{ fontSize: "11px", color: "#4a5a6a", textTransform: "uppercase", fontWeight: 600, textAlign: "right" }}>WPM</span>
            </div>

            {/* Rows */}
            {leaderboard.map((entry, i) => {
              const isUser = entry.user_id === user?.id;
              const isTop3 = entry.rank <= 3;
              const rankColors = ["#ffd700", "#c0c0c0", "#cd7f32"];

              return (
                <div
                  key={entry.user_id}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "60px 1fr 100px",
                    padding: "14px 24px",
                    alignItems: "center",
                    borderBottom: i < leaderboard.length - 1 ? "1px solid #1a2535" : "none",
                    background: isUser ? "rgba(0,200,255,0.05)" : "transparent",
                  }}
                >
                  <span style={{
                    fontSize: isTop3 ? "18px" : "14px",
                    fontWeight: 800,
                    color: isTop3 ? rankColors[entry.rank - 1] : "#6b8aaa",
                    fontFamily: "var(--font-barlow-condensed)",
                  }}>
                    {entry.rank}
                  </span>
                  <span style={{ fontSize: "14px", fontWeight: isUser ? 700 : 500, color: isUser ? "#00c8ff" : "#fff" }}>
                    {entry.username}
                    {isUser && <span style={{ fontSize: "11px", color: "#00c8ff", marginLeft: "8px" }}>({l("Du", "You")})</span>}
                  </span>
                  <span style={{ fontSize: "16px", fontWeight: 800, color: isTop3 ? "#fff" : "#8aa4c0", textAlign: "right", fontFamily: "var(--font-barlow-condensed)" }}>
                    {entry.best_score}
                  </span>
                </div>
              );
            })}
          </>
        )}
      </div>

      {/* Play CTA at bottom */}
      {canPlay && (
        <div style={{ marginTop: "32px", textAlign: "center" }}>
          <Link
            href={`/turniere/${tournament.id}/play`}
            style={{
              display: "inline-block", padding: "16px 48px", borderRadius: "14px", fontSize: "16px", fontWeight: 700,
              background: "linear-gradient(135deg, #0088ff, #00c8ff)", color: "#fff", textDecoration: "none",
              boxShadow: "0 8px 24px rgba(0,136,255,0.3)",
            }}
          >
            {l("Jetzt spielen und Punkte sammeln", "Play now and earn points")}
          </Link>
        </div>
      )}
    </div>
  );
}
