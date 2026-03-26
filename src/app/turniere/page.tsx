"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useLang } from "@/context/language-context";
import { useAuth } from "@/context/auth-context";
import { useAuthModal } from "@/context/auth-modal-context";
import { listTournaments, joinTournament, ApiError } from "@/lib/tournament-api";
import type { Tournament } from "@/lib/tournament-api";

function TurniereContent() {
  const { lang } = useLang();
  const { user, loading: authLoading } = useAuth();
  const { openModal } = useAuthModal();
  const searchParams = useSearchParams();
  const filter = searchParams.get("filter") || "";
  const l = useCallback((de: string, en: string) => lang === "de" ? de : en, [lang]);

  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [loading, setLoading] = useState(true);

  // Join dialog state
  const [joinTarget, setJoinTarget] = useState<Tournament | null>(null);
  const [joining, setJoining] = useState(false);
  const [joinSuccess, setJoinSuccess] = useState(false);
  const [joinError, setJoinError] = useState("");

  const fetchTournaments = useCallback(async () => {
    setLoading(true);
    try {
      const statusMap: Record<string, string> = {
        "": "",
        live: "active",
        open: "upcoming",
        upcoming: "upcoming",
        ended: "ended",
        mine: "",
      };
      const data = await listTournaments(statusMap[filter] || "");
      setTournaments(data);
    } catch {
      setTournaments([]);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    // Wait for auth to finish loading so the token is available
    if (!authLoading) {
      fetchTournaments();
    }
  }, [fetchTournaments, authLoading, user]);

  // Filter for "mine"
  const displayTournaments = filter === "mine"
    ? tournaments.filter(t => t.is_participant)
    : tournaments;

  const handleJoinClick = (tournament: Tournament) => {
    if (!user) {
      openModal("login");
      return;
    }
    setJoinTarget(tournament);
    setJoinError("");
    setJoinSuccess(false);
  };

  const confirmJoin = async () => {
    if (!joinTarget) return;
    setJoining(true);
    setJoinError("");
    try {
      await joinTournament(joinTarget.id);
      setJoinSuccess(true);
      await fetchTournaments();
      // Refresh header balance
      window.dispatchEvent(new Event("wallet-updated"));
      setTimeout(() => {
        setJoinTarget(null);
        setJoinSuccess(false);
      }, 1500);
    } catch (err) {
      if (err instanceof ApiError) {
        setJoinError(err.message);
      } else {
        setJoinError(l("Ein Fehler ist aufgetreten.", "An error occurred."));
      }
    } finally {
      setJoining(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return { label: "Live", bg: "rgba(34,197,94,0.15)", color: "#22c55e", border: "rgba(34,197,94,0.3)" };
      case "upcoming":
        return { label: l("Demnächst", "Upcoming"), bg: "rgba(0,200,255,0.1)", color: "#00c8ff", border: "rgba(0,200,255,0.2)" };
      case "ended":
        return { label: l("Beendet", "Ended"), bg: "rgba(255,255,255,0.05)", color: "#6b8aaa", border: "rgba(255,255,255,0.1)" };
      default:
        return { label: status, bg: "transparent", color: "#6b8aaa", border: "#1e3a5f" };
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString(lang === "de" ? "de-DE" : "en-US", {
      day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
    });
  };

  return (
    <div style={{ padding: "32px 0" }}>
      {/* Header */}
      <div style={{ marginBottom: "32px" }}>
        <h1 style={{ fontSize: "32px", fontWeight: 900, color: "#fff", marginBottom: "8px", fontFamily: "var(--font-barlow-condensed)" }}>
          {{
            "": l("Alle Turniere", "All Tournaments"),
            live: l("Laufende Turniere", "Live Tournaments"),
            open: l("Anmeldung offen", "Open Registration"),
            upcoming: l("Kommende Turniere", "Upcoming Tournaments"),
            ended: l("Beendete Turniere", "Ended Tournaments"),
            mine: l("Meine Turniere", "My Tournaments"),
          }[filter] || l("Alle Turniere", "All Tournaments")}
        </h1>
        <p style={{ fontSize: "15px", color: "#6b8aaa" }}>
          {{
            "": l("Alle verfügbaren Turniere auf einen Blick.", "All available tournaments at a glance."),
            live: l("Turniere, die gerade laufen. Tritt jetzt bei!", "Tournaments currently in progress. Join now!"),
            open: l("Turniere mit offener Anmeldung. Sichere dir deinen Platz!", "Tournaments with open registration. Secure your spot!"),
            upcoming: l("Bald startende Turniere. Sei bereit!", "Tournaments starting soon. Be ready!"),
            ended: l("Vergangene Turniere und ihre Ergebnisse.", "Past tournaments and their results."),
            mine: l("Turniere, an denen du teilnimmst.", "Tournaments you're participating in."),
          }[filter] || l("Alle verfügbaren Turniere auf einen Blick.", "All available tournaments at a glance.")}
        </p>
      </div>

      {/* Loading */}
      {loading ? (
        <div style={{ display: "flex", justifyContent: "center", padding: "60px 0" }}>
          <div style={{ width: "32px", height: "32px", border: "3px solid #1e3a5f", borderTopColor: "#00c8ff", borderRadius: "50%", animation: "spin 0.6s linear infinite" }} />
          <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
        </div>
      ) : displayTournaments.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 20px" }}>
          <svg width="48" height="48" fill="none" stroke="#1e3a5f" viewBox="0 0 24 24" strokeWidth="1.5" style={{ margin: "0 auto 16px", display: "block" }}>
            <path d="M16.5 18h-9M12 14.25V18M8.25 2.25h7.5v4.5a3.75 3.75 0 11-7.5 0v-4.5z" />
          </svg>
          <p style={{ fontSize: "16px", color: "#6b8aaa", marginBottom: "20px" }}>
            {filter === "mine"
              ? l("Du hast noch an keinem Turnier teilgenommen.", "You haven't joined any tournaments yet.")
              : l("Keine Turniere gefunden.", "No tournaments found.")}
          </p>
          {filter === "mine" && (
            <Link href="/turniere" style={{ padding: "12px 28px", background: "#00c8ff", color: "#000", borderRadius: "12px", fontSize: "14px", fontWeight: 700, textDecoration: "none" }}>
              {l("Turniere ansehen", "Browse Tournaments")}
            </Link>
          )}
        </div>
      ) : (
        /* Tournament Grid */
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: "16px" }}>
          {displayTournaments.map((tournament) => {
            const badge = getStatusBadge(tournament.status);
            const isFull = tournament.max_participants > 0 && tournament.participant_count >= tournament.max_participants;
            const canJoin = (tournament.status === "active" || tournament.status === "upcoming") && !tournament.is_participant && !isFull;
            const entryFee = parseFloat(tournament.entry_fee);

            return (
              <div key={tournament.id} style={{ background: "#0a1628", border: "1px solid #1e3a5f", borderRadius: "16px", overflow: "hidden" }}>
                {/* Header */}
                <div style={{ padding: "20px 24px", borderBottom: "1px solid #1e3a5f" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
                    <span style={{ fontSize: "11px", fontWeight: 700, padding: "4px 10px", borderRadius: "6px", textTransform: "uppercase", letterSpacing: "0.5px", background: badge.bg, color: badge.color, border: `1px solid ${badge.border}` }}>
                      {badge.label}
                    </span>
                    {tournament.is_participant && (
                      <span style={{ fontSize: "11px", fontWeight: 600, color: "#22c55e" }}>✓ {l("Teilnehmer", "Joined")}</span>
                    )}
                  </div>
                  <h3 style={{ fontSize: "18px", fontWeight: 800, color: "#fff", marginBottom: "6px" }}>{tournament.name}</h3>
                  <p style={{ fontSize: "13px", color: "#6b8aaa", lineHeight: 1.5 }}>{tournament.description}</p>
                </div>

                {/* Stats */}
                <div style={{ padding: "16px 24px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                  <div>
                    <p style={{ fontSize: "11px", color: "#4a5a6a", textTransform: "uppercase", letterSpacing: "0.5px" }}>{l("Teilnehmer", "Participants")}</p>
                    <p style={{ fontSize: "16px", fontWeight: 700, color: "#fff" }}>
                      {tournament.participant_count}{tournament.max_participants > 0 ? `/${tournament.max_participants}` : ""}
                    </p>
                  </div>
                  <div>
                    <p style={{ fontSize: "11px", color: "#4a5a6a", textTransform: "uppercase", letterSpacing: "0.5px" }}>{l("Eintritt", "Entry")}</p>
                    <p style={{ fontSize: "16px", fontWeight: 700, color: entryFee === 0 ? "#22c55e" : "#fff" }}>
                      {entryFee === 0 ? l("Kostenlos", "Free") : `${tournament.entry_fee}€`}
                    </p>
                  </div>
                  <div>
                    <p style={{ fontSize: "11px", color: "#4a5a6a", textTransform: "uppercase", letterSpacing: "0.5px" }}>{l("Preisgeld", "Prize Pool")}</p>
                    <p style={{ fontSize: "16px", fontWeight: 700, color: "#ffd700" }}>
                      {parseFloat(tournament.prize_pool) > 0 ? `${tournament.prize_pool}€` : "-"}
                    </p>
                  </div>
                  <div>
                    <p style={{ fontSize: "11px", color: "#4a5a6a", textTransform: "uppercase", letterSpacing: "0.5px" }}>{l("Ende", "Ends")}</p>
                    <p style={{ fontSize: "13px", fontWeight: 600, color: "#8aa4c0" }}>{formatDate(tournament.end_date)}</p>
                  </div>
                </div>

                {/* Actions */}
                <div style={{ padding: "16px 24px", borderTop: "1px solid #1e3a5f", display: "flex", gap: "10px" }}>
                  <Link href={`/turniere/${tournament.id}`} style={{
                    flex: 1, padding: "12px", borderRadius: "10px", fontSize: "13px", fontWeight: 700, textAlign: "center", textDecoration: "none",
                    background: tournament.is_participant ? "#00c8ff" : "transparent",
                    color: tournament.is_participant ? "#000" : "#8aa4c0",
                    border: tournament.is_participant ? "none" : "1px solid #1e3a5f",
                  }}>
                    {tournament.is_participant ? l("Spielen", "Play") : l("Zum Turnier", "View Tournament")}
                  </Link>
                  {canJoin && (
                    <button onClick={() => handleJoinClick(tournament)} style={{
                      flex: 1, padding: "12px", borderRadius: "10px", fontSize: "13px", fontWeight: 700,
                      background: "#00c8ff", color: "#000", border: "none", cursor: "pointer",
                    }}>
                      {l("Beitreten", "Join")}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Join Confirmation Dialog */}
      {joinTarget && (
        <div style={{ position: "fixed", inset: 0, zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)" }}
          onClick={() => { if (!joining) setJoinTarget(null); }}
        >
          <div onClick={(e) => e.stopPropagation()} style={{ background: "#111827", border: "1px solid #1e3a5f", borderRadius: "20px", padding: "36px", width: "400px", maxWidth: "calc(100% - 32px)", boxShadow: "0 25px 60px rgba(0,0,0,0.5)" }}>
            {joinSuccess ? (
              <div style={{ textAlign: "center" }}>
                <div style={{ width: "56px", height: "56px", borderRadius: "50%", background: "rgba(34,197,94,0.15)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
                  <svg width="28" height="28" fill="none" stroke="#22c55e" viewBox="0 0 24 24" strokeWidth="2.5"><path d="M5 13l4 4L19 7" /></svg>
                </div>
                <h3 style={{ fontSize: "20px", fontWeight: 800, color: "#fff", marginBottom: "8px" }}>
                  {l("Erfolgreich beigetreten!", "Successfully joined!")}
                </h3>
                <p style={{ fontSize: "14px", color: "#6b8aaa" }}>{joinTarget.name}</p>
              </div>
            ) : (
              <>
                <h3 style={{ fontSize: "20px", fontWeight: 800, color: "#fff", marginBottom: "6px", textAlign: "center" }}>
                  {l("Turnier beitreten", "Join Tournament")}
                </h3>
                <p style={{ fontSize: "13px", color: "#6b8aaa", textAlign: "center", marginBottom: "24px" }}>
                  {l("Möchtest du diesem Turnier beitreten?", "Would you like to join this tournament?")}
                </p>

                {/* Tournament info */}
                <div style={{ background: "#0a1628", border: "1px solid #1e3a5f", borderRadius: "12px", padding: "16px 20px", marginBottom: "20px" }}>
                  <p style={{ fontSize: "16px", fontWeight: 700, color: "#fff", marginBottom: "12px" }}>{joinTarget.name}</p>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                    <span style={{ fontSize: "13px", color: "#6b8aaa" }}>{l("Eintritt", "Entry Fee")}</span>
                    <span style={{ fontSize: "15px", fontWeight: 700, color: parseFloat(joinTarget.entry_fee) === 0 ? "#22c55e" : "#fff" }}>
                      {parseFloat(joinTarget.entry_fee) === 0 ? l("Kostenlos", "Free") : `${joinTarget.entry_fee}€`}
                    </span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                    <span style={{ fontSize: "13px", color: "#6b8aaa" }}>{l("Preisgeld", "Prize Pool")}</span>
                    <span style={{ fontSize: "15px", fontWeight: 700, color: "#ffd700" }}>
                      {parseFloat(joinTarget.prize_pool) > 0 ? `${joinTarget.prize_pool}€` : "-"}
                    </span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ fontSize: "13px", color: "#6b8aaa" }}>{l("Teilnehmer", "Participants")}</span>
                    <span style={{ fontSize: "15px", fontWeight: 700, color: "#fff" }}>
                      {joinTarget.participant_count}{joinTarget.max_participants > 0 ? `/${joinTarget.max_participants}` : ""}
                    </span>
                  </div>
                </div>

                {parseFloat(joinTarget.entry_fee) > 0 && (
                  <div style={{ background: "rgba(255,180,0,0.08)", border: "1px solid rgba(255,180,0,0.2)", borderRadius: "10px", padding: "12px 16px", marginBottom: "20px", fontSize: "13px", color: "#f0b000", textAlign: "center" }}>
                    {l(`${joinTarget.entry_fee}€ wird von deinem Guthaben abgezogen.`, `${joinTarget.entry_fee}€ will be deducted from your balance.`)}
                  </div>
                )}

                {joinError && (
                  <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: "10px", padding: "12px 16px", marginBottom: "20px", fontSize: "13px", color: "#ef4444", textAlign: "center" }}>
                    {joinError}
                  </div>
                )}

                <div style={{ display: "flex", gap: "10px" }}>
                  <button onClick={() => setJoinTarget(null)} disabled={joining} style={{
                    flex: 1, padding: "14px", borderRadius: "12px", fontSize: "14px", fontWeight: 700,
                    background: "transparent", border: "1px solid #1e3a5f", color: "#8aa4c0", cursor: "pointer",
                  }}>
                    {l("Abbrechen", "Cancel")}
                  </button>
                  <button onClick={confirmJoin} disabled={joining} style={{
                    flex: 1, padding: "14px", borderRadius: "12px", fontSize: "14px", fontWeight: 700,
                    background: joining ? "#1e3a5f" : "#00c8ff", color: joining ? "#6b8aaa" : "#000",
                    border: "none", cursor: joining ? "wait" : "pointer",
                    display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
                  }}>
                    {joining ? (
                      <><div style={{ width: "16px", height: "16px", border: "2px solid #4a5a6a", borderTopColor: "#8aa4c0", borderRadius: "50%", animation: "spin 0.6s linear infinite" }} />{l("Wird verarbeitet...", "Processing...")}</>
                    ) : (
                      l("Bestätigen", "Confirm")
                    )}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function TurnierePage() {
  return (
    <Suspense fallback={
      <div style={{ display: "flex", justifyContent: "center", padding: "100px 0" }}>
        <div style={{ width: "32px", height: "32px", border: "3px solid #1e3a5f", borderTopColor: "#00c8ff", borderRadius: "50%", animation: "spin 0.6s linear infinite" }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
      </div>
    }>
      <TurniereContent />
    </Suspense>
  );
}
