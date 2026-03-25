"use client";

import { useState } from "react";
import Link from "next/link";
import { useLang } from "@/context/language-context";
import { useAuth } from "@/context/auth-context";
import { api, ApiError } from "@/lib/api";

export default function SupportPage() {
  const { lang } = useLang();
  const { user } = useAuth();
  const l = (de: string, en: string) => lang === "de" ? de : en;

  const [name, setName] = useState(user?.username || "");
  const [email, setEmail] = useState(user?.email || "");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await api("/api/support/contact", {
        method: "POST",
        body: { name, email, subject, message },
      });
      setSuccess(true);
      setSubject("");
      setMessage("");
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError(l("Ein Fehler ist aufgetreten.", "An error occurred."));
      }
    } finally {
      setLoading(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    width: "100%",
    background: "#111827",
    border: "1px solid #1e3a5f",
    borderRadius: "12px",
    padding: "14px 18px",
    fontSize: "15px",
    color: "#fff",
    outline: "none",
    boxSizing: "border-box",
    transition: "border-color 0.2s",
  };

  return (
    <div style={{ maxWidth: "900px", margin: "0 auto", padding: "32px 0" }}>
      <h1 style={{ fontSize: "36px", fontWeight: 900, color: "#fff", marginBottom: "12px", fontFamily: "var(--font-barlow-condensed)" }}>
        {l("Support", "Support")}
      </h1>
      <p style={{ fontSize: "15px", color: "#6b8aaa", marginBottom: "40px" }}>
        {l("Wir sind für dich da. Finde schnelle Antworten oder kontaktiere unser Team direkt.", "We're here for you. Find quick answers or contact our team directly.")}
      </p>

      {/* FAQ Link */}
      <div style={{
        background: "rgba(0,200,255,0.05)",
        border: "1px solid rgba(0,200,255,0.12)",
        borderRadius: "14px",
        padding: "20px 24px",
        marginBottom: "40px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: "16px",
      }}>
        <div>
          <p style={{ fontSize: "15px", color: "#fff", fontWeight: 600, marginBottom: "4px" }}>
            {l("Häufige Fragen", "Frequently Asked Questions")}
          </p>
          <p style={{ fontSize: "13px", color: "#6b8aaa" }}>
            {l("Viele Fragen lassen sich schnell über unsere FAQ-Seite beantworten.", "Many questions can be answered quickly on our FAQ page.")}
          </p>
        </div>
        <Link href="/faq" style={{
          padding: "10px 24px",
          background: "#00c8ff",
          color: "#000",
          borderRadius: "10px",
          fontSize: "14px",
          fontWeight: 700,
          textDecoration: "none",
          flexShrink: 0,
        }}>
          {l("Zu den FAQ", "Go to FAQ")}
        </Link>
      </div>

      {/* Contact Form */}
      <div style={{
        background: "#0a1628",
        border: "1px solid #1e3a5f",
        borderRadius: "16px",
        padding: "36px",
        marginBottom: "40px",
      }}>
        <h2 style={{ fontSize: "20px", fontWeight: 700, color: "#fff", marginBottom: "24px" }}>
          {l("Kontaktformular", "Contact Form")}
        </h2>

        {success ? (
          <div style={{ textAlign: "center", padding: "32px 0" }}>
            <div style={{ width: "56px", height: "56px", borderRadius: "50%", background: "rgba(34,197,94,0.15)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
              <svg width="28" height="28" fill="none" stroke="#22c55e" viewBox="0 0 24 24" strokeWidth="2.5">
                <path d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h3 style={{ fontSize: "20px", fontWeight: 800, color: "#fff", marginBottom: "8px" }}>
              {l("Nachricht gesendet!", "Message sent!")}
            </h3>
            <p style={{ fontSize: "14px", color: "#6b8aaa", marginBottom: "24px", lineHeight: 1.6 }}>
              {l("Vielen Dank für deine Nachricht. Wir haben dir eine Bestätigung per E-Mail gesendet. Unser Team meldet sich innerhalb von 24 Stunden bei dir.", "Thank you for your message. We've sent you a confirmation email. Our team will get back to you within 24 hours.")}
            </p>
            <button
              onClick={() => setSuccess(false)}
              style={{
                padding: "12px 32px",
                background: "#1e3a5f",
                color: "#fff",
                border: "none",
                borderRadius: "10px",
                fontSize: "14px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              {l("Weitere Nachricht senden", "Send another message")}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            {error && (
              <div style={{
                background: "rgba(239,68,68,0.1)",
                border: "1px solid rgba(239,68,68,0.2)",
                borderRadius: "10px",
                padding: "12px 16px",
                marginBottom: "20px",
                fontSize: "13px",
                color: "#ef4444",
              }}>
                {error}
              </div>
            )}

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "16px" }}>
              <div>
                <label style={{ display: "block", fontSize: "12px", color: "#6b8aaa", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "8px", fontWeight: 600 }}>
                  {l("Name", "Name")}
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  placeholder={l("Dein Name", "Your name")}
                  style={inputStyle}
                  onFocus={(e) => e.currentTarget.style.borderColor = "#00c8ff"}
                  onBlur={(e) => e.currentTarget.style.borderColor = "#1e3a5f"}
                />
              </div>
              <div>
                <label style={{ display: "block", fontSize: "12px", color: "#6b8aaa", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "8px", fontWeight: 600 }}>
                  {l("E-Mail", "Email")}
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder={l("name@beispiel.de", "name@example.com")}
                  style={inputStyle}
                  onFocus={(e) => e.currentTarget.style.borderColor = "#00c8ff"}
                  onBlur={(e) => e.currentTarget.style.borderColor = "#1e3a5f"}
                />
              </div>
            </div>

            <div style={{ marginBottom: "16px" }}>
              <label style={{ display: "block", fontSize: "12px", color: "#6b8aaa", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "8px", fontWeight: 600 }}>
                {l("Betreff", "Subject")}
              </label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                required
                style={{ ...inputStyle, appearance: "none", backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236b8aaa' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`, backgroundRepeat: "no-repeat", backgroundPosition: "right 16px center" }}
              >
                <option value="">{l("Betreff wählen...", "Select subject...")}</option>
                <option value={l("Allgemeine Frage", "General Question")}>{l("Allgemeine Frage", "General Question")}</option>
                <option value={l("Einzahlung / Auszahlung", "Deposit / Withdrawal")}>{l("Einzahlung / Auszahlung", "Deposit / Withdrawal")}</option>
                <option value={l("Technisches Problem", "Technical Issue")}>{l("Technisches Problem", "Technical Issue")}</option>
                <option value={l("Konto & Sicherheit", "Account & Security")}>{l("Konto & Sicherheit", "Account & Security")}</option>
                <option value={l("Spielbezogenes Problem", "Game-related Issue")}>{l("Spielbezogenes Problem", "Game-related Issue")}</option>
                <option value={l("Verifizierung (KYC)", "Verification (KYC)")}>{l("Verifizierung (KYC)", "Verification (KYC)")}</option>
                <option value={l("Sonstiges", "Other")}>{l("Sonstiges", "Other")}</option>
              </select>
            </div>

            <div style={{ marginBottom: "24px" }}>
              <label style={{ display: "block", fontSize: "12px", color: "#6b8aaa", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "8px", fontWeight: 600 }}>
                {l("Nachricht", "Message")}
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
                rows={6}
                placeholder={l("Beschreibe dein Anliegen so detailliert wie möglich...", "Describe your issue in as much detail as possible...")}
                style={{ ...inputStyle, resize: "vertical", minHeight: "140px", fontFamily: "inherit" }}
                onFocus={(e) => e.currentTarget.style.borderColor = "#00c8ff"}
                onBlur={(e) => e.currentTarget.style.borderColor = "#1e3a5f"}
              />
              <p style={{ fontSize: "11px", color: "#4a5a6a", marginTop: "6px", textAlign: "right" }}>
                {message.length}/5000
              </p>
            </div>

            <button
              type="submit"
              disabled={loading || !name || !email || !subject || message.length < 10}
              style={{
                width: "100%",
                padding: "16px",
                borderRadius: "12px",
                fontSize: "15px",
                fontWeight: 700,
                background: loading ? "#1e3a5f" : "#00c8ff",
                color: loading ? "#6b8aaa" : "#000",
                border: "none",
                cursor: loading ? "wait" : "pointer",
                transition: "all 0.2s",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
              }}
            >
              {loading ? (
                <>
                  <div style={{ width: "16px", height: "16px", border: "2px solid #4a5a6a", borderTopColor: "#8aa4c0", borderRadius: "50%", animation: "spin 0.6s linear infinite" }} />
                  {l("Wird gesendet...", "Sending...")}
                  <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
                </>
              ) : (
                l("Nachricht senden", "Send Message")
              )}
            </button>
          </form>
        )}
      </div>

      {/* Response time info */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px" }}>
        <div style={{ background: "#0a1628", border: "1px solid #1e3a5f", borderRadius: "12px", padding: "20px", textAlign: "center" }}>
          <p style={{ fontSize: "24px", fontWeight: 900, color: "#00c8ff", fontFamily: "var(--font-barlow-condensed)", marginBottom: "4px" }}>24h</p>
          <p style={{ fontSize: "12px", color: "#6b8aaa" }}>{l("Durchschn. Antwortzeit", "Avg. response time")}</p>
        </div>
        <div style={{ background: "#0a1628", border: "1px solid #1e3a5f", borderRadius: "12px", padding: "20px", textAlign: "center" }}>
          <p style={{ fontSize: "24px", fontWeight: 900, color: "#00c8ff", fontFamily: "var(--font-barlow-condensed)", marginBottom: "4px" }}>info@skillomat.com</p>
          <p style={{ fontSize: "12px", color: "#6b8aaa" }}>{l("E-Mail Support", "Email Support")}</p>
        </div>
        <div style={{ background: "#0a1628", border: "1px solid #1e3a5f", borderRadius: "12px", padding: "20px", textAlign: "center" }}>
          <p style={{ fontSize: "24px", fontWeight: 900, color: "#00c8ff", fontFamily: "var(--font-barlow-condensed)", marginBottom: "4px" }}>Mo-Fr</p>
          <p style={{ fontSize: "12px", color: "#6b8aaa" }}>09:00 - 22:00 MEZ</p>
        </div>
      </div>
    </div>
  );
}
