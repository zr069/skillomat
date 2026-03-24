"use client";

import { useState } from "react";
import { useLang } from "@/context/language-context";
import { t } from "@/lib/translations";

type Tab = "deposit" | "withdraw" | "history";

const quickAmounts = [10, 25, 50, 100];

const mockTransactions = [
  { date: "2024-01-15", type: "deposit", amount: 50, status: "completed" },
  { date: "2024-01-14", type: "payout", amount: 19, status: "completed" },
  { date: "2024-01-14", type: "hold_capture", amount: -10, status: "completed" },
  { date: "2024-01-13", type: "payout", amount: 47.5, status: "completed" },
  { date: "2024-01-12", type: "deposit", amount: 100, status: "completed" },
];

export default function WalletPage() {
  const [activeTab, setActiveTab] = useState<Tab>("deposit");
  const [amount, setAmount] = useState("");
  const [balance] = useState(150.0);
  const { lang } = useLang();
  const text = t[lang];

  const tabs: { id: Tab; label: string }[] = [
    { id: "deposit", label: lang === "de" ? "Einzahlen" : "Deposit" },
    { id: "withdraw", label: lang === "de" ? "Auszahlen" : "Withdraw" },
    { id: "history", label: lang === "de" ? "Verlauf" : "History" },
  ];

  const getTypeLabel = (type: string) => {
    const labels: Record<string, Record<string, string>> = {
      deposit: { de: "Einzahlung", en: "Deposit" },
      withdrawal: { de: "Auszahlung", en: "Withdrawal" },
      payout: { de: "Gewinn", en: "Win" },
      hold_capture: { de: "Einsatz", en: "Bet" },
      refund: { de: "Erstattung", en: "Refund" },
      fee: { de: "Gebühr", en: "Fee" },
    };
    return labels[type]?.[lang] || labels[type]?.en || type;
  };

  const getTypeColor = (type: string) => {
    if (type === "deposit" || type === "payout" || type === "refund") return "#22c55e";
    if (type === "hold_capture" || type === "fee" || type === "withdrawal") return "#ef4444";
    return "#888";
  };

  return (
    <div style={{ maxWidth: "800px", margin: "0 auto", padding: "32px 0" }}>
      {/* Header */}
      <div style={{ marginBottom: "32px" }}>
        <h1 style={{ fontSize: "32px", fontWeight: 900, color: "#fff", marginBottom: "8px", fontFamily: "var(--font-barlow-condensed)" }}>
          {text.wallet}
        </h1>
        <p style={{ fontSize: "15px", color: "#6b8aaa" }}>
          {lang === "de" ? "Verwalte dein Guthaben" : "Manage your balance"}
        </p>
      </div>

      {/* Balance Card */}
      <div
        style={{
          background: "linear-gradient(135deg, #0d2240, #132d50)",
          border: "1px solid #1e3a5f",
          borderRadius: "16px",
          padding: "32px",
          marginBottom: "32px",
          textAlign: "center",
        }}
      >
        <p style={{ fontSize: "13px", color: "#6b8aaa", textTransform: "uppercase", letterSpacing: "1.5px", marginBottom: "8px" }}>
          {lang === "de" ? "Verfügbares Guthaben" : "Available Balance"}
        </p>
        <p style={{ fontSize: "48px", fontWeight: 900, color: "#fff", fontFamily: "var(--font-barlow-condensed)", letterSpacing: "-1px" }}>
          {balance.toFixed(2)}<span style={{ fontSize: "28px", color: "#00c8ff" }}>€</span>
        </p>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: "0", borderBottom: "1px solid #1e3a5f", marginBottom: "32px" }}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => { setActiveTab(tab.id); setAmount(""); }}
            style={{
              padding: "14px 24px",
              fontSize: "14px",
              fontWeight: 700,
              color: activeTab === tab.id ? "#00c8ff" : "#6b8aaa",
              background: "transparent",
              border: "none",
              borderBottom: activeTab === tab.id ? "2px solid #00c8ff" : "2px solid transparent",
              cursor: "pointer",
              transition: "all 0.15s",
              textTransform: "uppercase",
              letterSpacing: "0.5px",
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Deposit */}
      {activeTab === "deposit" && (
        <div style={{ maxWidth: "400px" }}>
          <div style={{ marginBottom: "20px" }}>
            <label style={{ display: "block", fontSize: "13px", color: "#6b8aaa", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "8px", fontWeight: 600 }}>
              {lang === "de" ? "Betrag" : "Amount"}
            </label>
            <div style={{ position: "relative" }}>
              <input
                type="number"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                min="5"
                step="0.01"
                style={{
                  width: "100%",
                  background: "#111827",
                  border: "1px solid #1e3a5f",
                  borderRadius: "12px",
                  padding: "16px 50px 16px 20px",
                  fontSize: "18px",
                  fontWeight: 700,
                  color: "#fff",
                  outline: "none",
                  boxSizing: "border-box",
                }}
              />
              <span style={{ position: "absolute", right: "20px", top: "50%", transform: "translateY(-50%)", fontSize: "18px", color: "#6b8aaa", fontWeight: 700 }}>€</span>
            </div>
            <p style={{ fontSize: "12px", color: "#4a5a6a", marginTop: "8px" }}>Minimum: 5.00€</p>
          </div>

          {/* Quick amounts */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "8px", marginBottom: "24px" }}>
            {quickAmounts.map((val) => (
              <button
                key={val}
                onClick={() => setAmount(val.toString())}
                style={{
                  padding: "12px",
                  borderRadius: "10px",
                  fontSize: "15px",
                  fontWeight: 700,
                  background: amount === val.toString() ? "rgba(0,200,255,0.15)" : "#111827",
                  border: amount === val.toString() ? "1px solid #00c8ff" : "1px solid #1e3a5f",
                  color: amount === val.toString() ? "#00c8ff" : "#fff",
                  cursor: "pointer",
                  transition: "all 0.15s",
                }}
              >
                {val}€
              </button>
            ))}
          </div>

          <button
            disabled={!amount || parseFloat(amount) < 5}
            style={{
              width: "100%",
              padding: "16px",
              borderRadius: "12px",
              fontSize: "15px",
              fontWeight: 700,
              background: amount && parseFloat(amount) >= 5 ? "#00c8ff" : "#1e3a5f",
              color: amount && parseFloat(amount) >= 5 ? "#000" : "#4a5a6a",
              border: "none",
              cursor: amount && parseFloat(amount) >= 5 ? "pointer" : "not-allowed",
              transition: "all 0.2s",
            }}
          >
            {lang === "de" ? "Einzahlung bestätigen" : "Confirm Deposit"}
          </button>

          <p style={{ fontSize: "12px", color: "#3a4a5a", textAlign: "center", marginTop: "16px" }}>
            {lang === "de" ? "Sichere Zahlung. Keine Kreditkartendaten werden gespeichert." : "Secure payment. No credit card data is stored."}
          </p>
        </div>
      )}

      {/* Withdraw */}
      {activeTab === "withdraw" && (
        <div style={{ maxWidth: "400px" }}>
          <div
            style={{
              background: "rgba(255,180,0,0.08)",
              border: "1px solid rgba(255,180,0,0.2)",
              borderRadius: "12px",
              padding: "16px 20px",
              marginBottom: "24px",
              fontSize: "13px",
              color: "#f0b000",
              lineHeight: 1.6,
            }}
          >
            {lang === "de"
              ? "Auszahlungen sind nur für verifizierte Accounts möglich. Bitte schließe zuerst die KYC-Verifizierung ab."
              : "Withdrawals are only available for verified accounts. Please complete KYC verification first."}
          </div>

          <div style={{ marginBottom: "20px" }}>
            <label style={{ display: "block", fontSize: "13px", color: "#6b8aaa", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "8px", fontWeight: 600 }}>
              {lang === "de" ? "Auszahlungsbetrag" : "Withdrawal Amount"}
            </label>
            <div style={{ position: "relative" }}>
              <input
                type="number"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                min="10"
                max={balance}
                step="0.01"
                style={{
                  width: "100%",
                  background: "#111827",
                  border: "1px solid #1e3a5f",
                  borderRadius: "12px",
                  padding: "16px 50px 16px 20px",
                  fontSize: "18px",
                  fontWeight: 700,
                  color: "#fff",
                  outline: "none",
                  boxSizing: "border-box",
                }}
              />
              <span style={{ position: "absolute", right: "20px", top: "50%", transform: "translateY(-50%)", fontSize: "18px", color: "#6b8aaa", fontWeight: 700 }}>€</span>
            </div>
            <p style={{ fontSize: "12px", color: "#4a5a6a", marginTop: "8px" }}>
              Minimum: 10.00€ | {lang === "de" ? "Verfügbar" : "Available"}: {balance.toFixed(2)}€
            </p>
          </div>

          <button
            disabled
            style={{
              width: "100%",
              padding: "16px",
              borderRadius: "12px",
              fontSize: "15px",
              fontWeight: 700,
              background: "#1e3a5f",
              color: "#4a5a6a",
              border: "none",
              cursor: "not-allowed",
            }}
          >
            {lang === "de" ? "Auszahlung beantragen" : "Request Withdrawal"}
          </button>

          <p style={{ fontSize: "12px", color: "#3a4a5a", textAlign: "center", marginTop: "16px" }}>
            {lang === "de" ? "Auszahlungen werden innerhalb von 1-3 Werktagen bearbeitet." : "Withdrawals are processed within 1-3 business days."}
          </p>
        </div>
      )}

      {/* History */}
      {activeTab === "history" && (
        <div style={{ background: "#111827", border: "1px solid #1e3a5f", borderRadius: "12px", overflow: "hidden" }}>
          {/* Table header */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", padding: "14px 20px", borderBottom: "1px solid #1e3a5f" }}>
            <span style={{ fontSize: "12px", color: "#4a5a6a", textTransform: "uppercase", letterSpacing: "1px", fontWeight: 600 }}>
              {lang === "de" ? "Datum" : "Date"}
            </span>
            <span style={{ fontSize: "12px", color: "#4a5a6a", textTransform: "uppercase", letterSpacing: "1px", fontWeight: 600 }}>
              {lang === "de" ? "Typ" : "Type"}
            </span>
            <span style={{ fontSize: "12px", color: "#4a5a6a", textTransform: "uppercase", letterSpacing: "1px", fontWeight: 600 }}>
              {lang === "de" ? "Betrag" : "Amount"}
            </span>
            <span style={{ fontSize: "12px", color: "#4a5a6a", textTransform: "uppercase", letterSpacing: "1px", fontWeight: 600 }}>
              Status
            </span>
          </div>

          {/* Rows */}
          {mockTransactions.map((tx, i) => (
            <div
              key={i}
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr 1fr 1fr",
                padding: "16px 20px",
                borderBottom: i < mockTransactions.length - 1 ? "1px solid #1a2535" : "none",
                alignItems: "center",
              }}
            >
              <span style={{ fontSize: "14px", color: "#6b8aaa" }}>{tx.date}</span>
              <span>
                <span style={{
                  fontSize: "12px",
                  fontWeight: 600,
                  padding: "4px 10px",
                  borderRadius: "6px",
                  background: `${getTypeColor(tx.type)}15`,
                  color: getTypeColor(tx.type),
                }}>
                  {getTypeLabel(tx.type)}
                </span>
              </span>
              <span style={{ fontSize: "15px", fontWeight: 700, color: tx.amount > 0 ? "#22c55e" : "#ef4444" }}>
                {tx.amount > 0 ? "+" : ""}{tx.amount.toFixed(2)}€
              </span>
              <span style={{ fontSize: "12px", color: "#22c55e", fontWeight: 600 }}>
                {tx.status === "completed" ? (lang === "de" ? "Abgeschlossen" : "Completed") : tx.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
