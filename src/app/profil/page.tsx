"use client";

import { useCallback, useState, useEffect } from "react";
import { useAuth } from "@/context/auth-context";
import { useLang } from "@/context/language-context";
import { RequireAuth } from "@/components/auth/require-auth";
import { api } from "@/lib/api";

export default function ProfilPage() {
  const { user, logout } = useAuth();
  const { lang } = useLang();
  const l = useCallback((de: string, en: string) => (lang === "de" ? de : en), [lang]);

  const memberSince = user?.id
    ? l("Mitglied", "Member")
    : "";

  const initial = user?.username?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase() || "?";

  const [stats, setStats] = useState({ games_played: 0, wins: 0, win_rate: 0, total_earned: "0.00" });
  const [showPwForm, setShowPwForm] = useState(false);
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [pwLoading, setPwLoading] = useState(false);
  const [pwError, setPwError] = useState("");
  const [pwSuccess, setPwSuccess] = useState("");
  useEffect(() => {
    const token = localStorage.getItem("skillomat_access_token");
    if (!token) return;
    api<{ games_played: number; wins: number; win_rate: number; total_earned: string }>("/api/auth/stats", { token })
      .then(setStats)
      .catch(() => {});
  }, []);

  return (
    <RequireAuth>
      <div style={{ maxWidth: "800px", padding: "32px 0 120px" }}>
        {/* Page Header */}
        <div style={{ marginBottom: "32px" }}>
          <h1
            style={{
              fontSize: "32px",
              fontWeight: 900,
              color: "#fff",
              marginBottom: "8px",
              fontFamily: "var(--font-barlow-condensed)",
            }}
          >
            {l("Profil", "Profile")}
          </h1>
          <p style={{ fontSize: "15px", color: "#6b8aaa" }}>
            {l("Verwalte dein Konto", "Manage your account")}
          </p>
        </div>

        {/* User Info Card */}
        <div
          style={{
            background: "linear-gradient(135deg, #0d2240, #132d50)",
            border: "1px solid #1e3a5f",
            borderRadius: "16px",
            padding: "32px",
            marginBottom: "24px",
            display: "flex",
            alignItems: "center",
            gap: "20px",
          }}
        >
          {/* Avatar */}
          <div
            style={{
              width: "64px",
              height: "64px",
              borderRadius: "50%",
              background: "linear-gradient(135deg, #00c8ff, #0080ff)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "28px",
              fontWeight: 900,
              color: "#fff",
              flexShrink: 0,
              fontFamily: "var(--font-barlow-condensed)",
            }}
          >
            {initial}
          </div>
          <div style={{ minWidth: 0 }}>
            <h2
              style={{
                fontSize: "22px",
                fontWeight: 800,
                color: "#fff",
                marginBottom: "4px",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {user?.username || "—"}
            </h2>
            <p
              style={{
                fontSize: "14px",
                color: "#6b8aaa",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {user?.email || ""}
            </p>
            <p style={{ fontSize: "12px", color: "#4a5a6a", marginTop: "4px" }}>
              {memberSince}
            </p>
          </div>
        </div>

        {/* Account Section */}
        <div
          style={{
            background: "#111827",
            border: "1px solid #1e3a5f",
            borderRadius: "16px",
            padding: "24px",
            marginBottom: "24px",
          }}
        >
          <h3
            style={{
              fontSize: "13px",
              color: "#6b8aaa",
              textTransform: "uppercase",
              letterSpacing: "1.5px",
              marginBottom: "20px",
              fontWeight: 600,
            }}
          >
            {l("Konto", "Account")}
          </h3>

          {/* Email Row */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "14px 0",
              borderBottom: "1px solid #1a2535",
            }}
          >
            <div>
              <p style={{ fontSize: "13px", color: "#4a5a6a", marginBottom: "4px" }}>
                {l("E-Mail", "Email")}
              </p>
              <p style={{ fontSize: "15px", color: "#fff", fontWeight: 600 }}>
                {user?.email || "—"}
              </p>
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                fontSize: "13px",
                fontWeight: 600,
                color: user?.email_verified ? "#22c55e" : "#f0b000",
              }}
            >
              {user?.email_verified ? (
                <>
                  <svg width="16" height="16" fill="none" stroke="#22c55e" viewBox="0 0 24 24" strokeWidth="2.5">
                    <path d="M5 13l4 4L19 7" />
                  </svg>
                  {l("Verifiziert", "Verified")}
                </>
              ) : (
                <>
                  <svg width="16" height="16" fill="none" stroke="#f0b000" viewBox="0 0 24 24" strokeWidth="2.5">
                    <path d="M12 6v6m0 4h.01" />
                    <circle cx="12" cy="12" r="10" />
                  </svg>
                  {l("Ausstehend", "Pending")}
                </>
              )}
            </div>
          </div>

          {/* Username Row */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "14px 0",
            }}
          >
            <div>
              <p style={{ fontSize: "13px", color: "#4a5a6a", marginBottom: "4px" }}>
                {l("Benutzername", "Username")}
              </p>
              <p style={{ fontSize: "15px", color: "#fff", fontWeight: 600 }}>
                {user?.username || "—"}
              </p>
            </div>
          </div>
        </div>

        {/* Statistics Section */}
        <div
          style={{
            background: "#111827",
            border: "1px solid #1e3a5f",
            borderRadius: "16px",
            padding: "24px",
            marginBottom: "24px",
          }}
        >
          <h3
            style={{
              fontSize: "13px",
              color: "#6b8aaa",
              textTransform: "uppercase",
              letterSpacing: "1.5px",
              marginBottom: "20px",
              fontWeight: 600,
            }}
          >
            {l("Statistiken", "Statistics")}
          </h3>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, 1fr)",
              gap: "12px",
            }}
          >
            {[
              { label: l("Spiele gespielt", "Games Played"), value: String(stats.games_played) },
              { label: l("Siege", "Wins"), value: String(stats.wins) },
              { label: l("Siegrate", "Win Rate"), value: `${stats.win_rate}%` },
              { label: l("Gesamtgewinn", "Total Earned"), value: `${stats.total_earned}€` },
            ].map((stat) => (
              <div
                key={stat.label}
                style={{
                  background: "rgba(0,200,255,0.04)",
                  border: "1px solid #1a2535",
                  borderRadius: "12px",
                  padding: "16px",
                  textAlign: "center",
                }}
              >
                <p
                  style={{
                    fontSize: "28px",
                    fontWeight: 900,
                    color: "#fff",
                    fontFamily: "var(--font-barlow-condensed)",
                    marginBottom: "4px",
                  }}
                >
                  {stat.value}
                </p>
                <p style={{ fontSize: "12px", color: "#4a5a6a", fontWeight: 600 }}>
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Payment Methods Section */}
        <div
          style={{
            background: "#111827",
            border: "1px solid #1e3a5f",
            borderRadius: "16px",
            padding: "24px",
            marginBottom: "24px",
          }}
        >
          <h3
            style={{
              fontSize: "13px",
              color: "#6b8aaa",
              textTransform: "uppercase",
              letterSpacing: "1.5px",
              marginBottom: "20px",
              fontWeight: 600,
            }}
          >
            {l("Zahlungsmethoden", "Payment Methods")}
          </h3>

          {/* Empty state */}
          <div
            style={{
              textAlign: "center",
              padding: "24px 0 16px",
            }}
          >
            <svg
              width="40"
              height="40"
              fill="none"
              stroke="#1e3a5f"
              viewBox="0 0 24 24"
              strokeWidth="1.5"
              style={{ margin: "0 auto 12px" }}
            >
              <path d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z" />
            </svg>
            <p style={{ fontSize: "14px", color: "#4a5a6a", marginBottom: "20px" }}>
              {l(
                "Keine Zahlungsmethode hinterlegt",
                "No payment method added"
              )}
            </p>

            {/* Placeholder provider cards */}
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                gap: "12px",
                marginBottom: "20px",
                flexWrap: "wrap",
              }}
            >
              {["Stripe", "PayPal", "SEPA"].map((provider) => (
                <div
                  key={provider}
                  style={{
                    background: "#0d1b2a",
                    border: "1px solid #1a2535",
                    borderRadius: "10px",
                    padding: "12px 20px",
                    fontSize: "13px",
                    color: "#3a4a5a",
                    fontWeight: 600,
                  }}
                >
                  {provider}
                </div>
              ))}
            </div>

            {/* Add button — disabled */}
            <button
              disabled
              title={l("Bald verfügbar", "Coming soon")}
              style={{
                padding: "12px 28px",
                borderRadius: "12px",
                fontSize: "14px",
                fontWeight: 700,
                background: "#1e3a5f",
                color: "#4a5a6a",
                border: "none",
                cursor: "not-allowed",
              }}
            >
              {l("Zahlungsmethode hinzufügen", "Add Payment Method")}
              <span
                style={{
                  display: "inline-block",
                  marginLeft: "8px",
                  fontSize: "11px",
                  background: "rgba(0,200,255,0.1)",
                  color: "#00c8ff",
                  padding: "2px 8px",
                  borderRadius: "6px",
                  fontWeight: 600,
                }}
              >
                {l("Bald verfügbar", "Coming soon")}
              </span>
            </button>
          </div>
        </div>

        {/* Account Actions */}
        <div
          style={{
            background: "#111827",
            border: "1px solid #1e3a5f",
            borderRadius: "16px",
            padding: "24px",
            marginBottom: "24px",
          }}
        >
          <h3
            style={{
              fontSize: "13px",
              color: "#6b8aaa",
              textTransform: "uppercase",
              letterSpacing: "1.5px",
              marginBottom: "20px",
              fontWeight: 600,
            }}
          >
            {l("Aktionen", "Actions")}
          </h3>

          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {/* Change Password */}
            <button
              onClick={() => { setShowPwForm(!showPwForm); setPwError(""); setPwSuccess(""); }}
              style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "14px 16px", background: "#0d1b2a", border: "1px solid #1a2535",
                borderRadius: "12px", color: "#8aa4c0", fontSize: "14px", fontWeight: 600,
                cursor: "pointer", transition: "border-color 0.15s", width: "100%", textAlign: "left",
              }}
            >
              <span style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <svg width="18" height="18" fill="none" stroke="#6b8aaa" viewBox="0 0 24 24" strokeWidth="1.5">
                  <path d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
                </svg>
                {l("Passwort ändern", "Change Password")}
              </span>
              <svg width="16" height="16" fill="none" stroke="#4a5a6a" viewBox="0 0 24 24" strokeWidth="2" style={{ transform: showPwForm ? "rotate(90deg)" : "none", transition: "transform 0.15s" }}>
                <path d="M9 5l7 7-7 7" />
              </svg>
            </button>

            {showPwForm && (
              <div style={{ background: "#0d1b2a", border: "1px solid #1a2535", borderRadius: "12px", padding: "20px" }}>
                {pwSuccess ? (
                  <div style={{ textAlign: "center", padding: "12px 0" }}>
                    <svg width="32" height="32" fill="none" stroke="#22c55e" viewBox="0 0 24 24" strokeWidth="2" style={{ margin: "0 auto 12px", display: "block" }}><path d="M5 13l4 4L19 7" /></svg>
                    <p style={{ fontSize: "14px", color: "#22c55e", fontWeight: 600 }}>{pwSuccess}</p>
                  </div>
                ) : (
                  <form onSubmit={async (e) => {
                    e.preventDefault();
                    setPwError("");
                    if (newPw.length < 8) { setPwError(l("Mindestens 8 Zeichen", "Minimum 8 characters")); return; }
                    if (newPw !== confirmPw) { setPwError(l("Passwörter stimmen nicht überein", "Passwords don't match")); return; }
                    setPwLoading(true);
                    try {
                      const token = localStorage.getItem("skillomat_access_token");
                      await api("/api/auth/change-password", { method: "POST", token: token || "", body: { current_password: currentPw, new_password: newPw } });
                      setPwSuccess(l("Passwort erfolgreich geändert!", "Password changed successfully!"));
                      setCurrentPw(""); setNewPw(""); setConfirmPw("");
                    } catch (err) {
                      setPwError(err instanceof Error ? err.message : l("Fehler beim Ändern", "Error changing password"));
                    } finally { setPwLoading(false); }
                  }} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    <input
                      type="password" value={currentPw} onChange={(e) => setCurrentPw(e.target.value)}
                      placeholder={l("Aktuelles Passwort", "Current Password")}
                      style={{ width: "100%", background: "#111827", border: "1px solid #1e3a5f", borderRadius: "10px", padding: "12px 16px", fontSize: "14px", color: "#fff", outline: "none", boxSizing: "border-box" }}
                    />
                    <input
                      type="password" value={newPw} onChange={(e) => setNewPw(e.target.value)}
                      placeholder={l("Neues Passwort", "New Password")} required minLength={8}
                      style={{ width: "100%", background: "#111827", border: "1px solid #1e3a5f", borderRadius: "10px", padding: "12px 16px", fontSize: "14px", color: "#fff", outline: "none", boxSizing: "border-box" }}
                    />
                    <input
                      type="password" value={confirmPw} onChange={(e) => setConfirmPw(e.target.value)}
                      placeholder={l("Passwort bestätigen", "Confirm Password")} required
                      style={{ width: "100%", background: "#111827", border: "1px solid #1e3a5f", borderRadius: "10px", padding: "12px 16px", fontSize: "14px", color: "#fff", outline: "none", boxSizing: "border-box" }}
                    />
                    {pwError && (
                      <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: "8px", padding: "10px 14px", fontSize: "13px", color: "#ef4444" }}>
                        {pwError}
                      </div>
                    )}
                    <button
                      type="submit" disabled={pwLoading}
                      style={{
                        padding: "12px", borderRadius: "10px", fontSize: "14px", fontWeight: 700,
                        background: pwLoading ? "#1e3a5f" : "#00c8ff", color: pwLoading ? "#6b8aaa" : "#000",
                        border: "none", cursor: pwLoading ? "wait" : "pointer",
                      }}
                    >
                      {pwLoading ? "..." : l("Passwort ändern", "Change Password")}
                    </button>
                  </form>
                )}
              </div>
            )}

            {/* Logout */}
            <button
              onClick={logout}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "10px",
                padding: "14px 16px",
                background: "rgba(239,68,68,0.08)",
                border: "1px solid rgba(239,68,68,0.2)",
                borderRadius: "12px",
                color: "#ef4444",
                fontSize: "14px",
                fontWeight: 700,
                cursor: "pointer",
                transition: "background 0.15s",
                width: "100%",
              }}
            >
              <svg width="18" height="18" fill="none" stroke="#ef4444" viewBox="0 0 24 24" strokeWidth="1.5">
                <path d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
              </svg>
              {l("Abmelden", "Logout")}
            </button>
          </div>
        </div>
      </div>
    </RequireAuth>
  );
}
