"use client";

import { useState, useEffect, useCallback } from "react";
import { useLang } from "@/context/language-context";
import { t } from "@/lib/translations";
import { RequireAuth } from "@/components/auth/require-auth";
import { getWalletBalance, getWalletHistory, deposit, ApiError } from "@/lib/wallet-api";
import type { WalletBalance, LedgerEntry } from "@/lib/wallet-api";

type Tab = "deposit" | "withdraw" | "history";

const quickAmounts = [10, 25, 50, 100];

function generateIdempotencyKey() {
  return crypto.randomUUID();
}

export default function WalletPage() {
  const [activeTab, setActiveTab] = useState<Tab>("deposit");
  const [amount, setAmount] = useState("");
  const { lang } = useLang();
  const text = t[lang];

  // Wallet state
  const [balance, setBalance] = useState<WalletBalance | null>(null);
  const [balanceLoading, setBalanceLoading] = useState(true);
  const [history, setHistory] = useState<LedgerEntry[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [nextCursor, setNextCursor] = useState("");

  // Deposit dialog
  const [showConfirm, setShowConfirm] = useState(false);
  const [depositLoading, setDepositLoading] = useState(false);
  const [depositSuccess, setDepositSuccess] = useState(false);
  const [depositError, setDepositError] = useState("");
  const [depositedAmount, setDepositedAmount] = useState("");

  const l = useCallback((de: string, en: string) => lang === "de" ? de : en, [lang]);

  // Fetch balance
  const fetchBalance = useCallback(async () => {
    try {
      setBalanceLoading(true);
      const data = await getWalletBalance();
      setBalance(data);
    } catch {
      // silently fail, will show 0
    } finally {
      setBalanceLoading(false);
    }
  }, []);

  // Fetch history
  const fetchHistory = useCallback(async (cursor = "") => {
    try {
      setHistoryLoading(true);
      const data = await getWalletHistory(20, cursor);
      if (cursor) {
        setHistory(prev => [...prev, ...data.entries]);
      } else {
        setHistory(data.entries || []);
      }
      setNextCursor(data.next_cursor || "");
    } catch {
      // silently fail
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBalance();
  }, [fetchBalance]);

  useEffect(() => {
    if (activeTab === "history") {
      fetchHistory();
    }
  }, [activeTab, fetchHistory]);

  // Handle deposit
  const handleDeposit = async () => {
    setDepositLoading(true);
    setDepositError("");
    try {
      await deposit(amount, generateIdempotencyKey());
      setDepositedAmount(amount);
      setDepositSuccess(true);
      setAmount("");
      await fetchBalance();
      // Refresh auth context to update header balance
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("wallet-updated"));
      }
      setTimeout(() => {
        setShowConfirm(false);
        setDepositSuccess(false);
      }, 1500);
    } catch (err) {
      if (err instanceof ApiError) {
        setDepositError(err.message);
      } else {
        setDepositError(l("Ein Fehler ist aufgetreten.", "An error occurred."));
      }
    } finally {
      setDepositLoading(false);
    }
  };

  const getTypeLabel = (type: string) => {
    const labels: Record<string, Record<string, string>> = {
      deposit: { de: "Einzahlung", en: "Deposit" },
      withdrawal: { de: "Auszahlung", en: "Withdrawal" },
      payout: { de: "Gewinn", en: "Win" },
      hold_capture: { de: "Einsatz", en: "Bet" },
      hold_release: { de: "Freigabe", en: "Released" },
      refund: { de: "Erstattung", en: "Refund" },
      fee: { de: "Gebühr", en: "Fee" },
    };
    return labels[type]?.[lang] || labels[type]?.en || type;
  };

  const getTypeColor = (type: string) => {
    if (type === "deposit" || type === "payout" || type === "refund" || type === "hold_release") return "#22c55e";
    if (type === "hold_capture" || type === "fee" || type === "withdrawal") return "#ef4444";
    return "#888";
  };

  const tabs: { id: Tab; label: string }[] = [
    { id: "deposit", label: l("Einzahlen", "Deposit") },
    { id: "withdraw", label: l("Auszahlen", "Withdraw") },
    { id: "history", label: l("Verlauf", "History") },
  ];

  const balanceStr = balance?.balance || "0.00";
  const availableStr = balance?.available_balance || "0.00";

  return (
    <RequireAuth>
    <div style={{ maxWidth: "800px", margin: "0 auto", padding: "32px 0" }}>
      {/* Header */}
      <div style={{ marginBottom: "32px" }}>
        <h1 style={{ fontSize: "32px", fontWeight: 900, color: "#fff", marginBottom: "8px", fontFamily: "var(--font-barlow-condensed)" }}>
          {text.wallet}
        </h1>
        <p style={{ fontSize: "15px", color: "#6b8aaa" }}>
          {l("Verwalte dein Guthaben", "Manage your balance")}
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
          {l("Verfügbares Guthaben", "Available Balance")}
        </p>
        {balanceLoading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: "16px 0" }}>
            <div style={{ width: "28px", height: "28px", border: "3px solid #1e3a5f", borderTopColor: "#00c8ff", borderRadius: "50%", animation: "spin 0.6s linear infinite" }} />
            <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
          </div>
        ) : (
          <>
            <p style={{ fontSize: "48px", fontWeight: 900, color: "#fff", fontFamily: "var(--font-barlow-condensed)", letterSpacing: "-1px" }}>
              {availableStr}<span style={{ fontSize: "28px", color: "#00c8ff" }}>€</span>
            </p>
            {balanceStr !== availableStr && (
              <p style={{ fontSize: "13px", color: "#4a5a6a", marginTop: "8px" }}>
                {l("Gesamt", "Total")}: {balanceStr}€ · {l("In Holds", "In Holds")}: {(parseFloat(balanceStr) - parseFloat(availableStr)).toFixed(2)}€
              </p>
            )}
          </>
        )}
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
              {l("Betrag", "Amount")}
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
            onClick={() => { setShowConfirm(true); setDepositError(""); setDepositSuccess(false); }}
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
            {l("Einzahlen", "Deposit")}
          </button>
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
            {l(
              "Auszahlungen sind nur für verifizierte Accounts möglich. Bitte schließe zuerst die KYC-Verifizierung ab.",
              "Withdrawals are only available for verified accounts. Please complete KYC verification first."
            )}
          </div>

          <div style={{ marginBottom: "20px" }}>
            <label style={{ display: "block", fontSize: "13px", color: "#6b8aaa", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "8px", fontWeight: 600 }}>
              {l("Auszahlungsbetrag", "Withdrawal Amount")}
            </label>
            <div style={{ position: "relative" }}>
              <input
                type="number"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                min="10"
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
              Minimum: 10.00€ | {l("Verfügbar", "Available")}: {availableStr}€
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
            {l("Auszahlung beantragen", "Request Withdrawal")}
          </button>

          <p style={{ fontSize: "12px", color: "#3a4a5a", textAlign: "center", marginTop: "16px" }}>
            {l("Auszahlungen werden innerhalb von 1-3 Werktagen bearbeitet.", "Withdrawals are processed within 1-3 business days.")}
          </p>
        </div>
      )}

      {/* History */}
      {activeTab === "history" && (
        <div style={{ background: "#111827", border: "1px solid #1e3a5f", borderRadius: "12px", overflow: "hidden" }}>
          {/* Table header */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", padding: "14px 20px", borderBottom: "1px solid #1e3a5f" }}>
            <span style={{ fontSize: "12px", color: "#4a5a6a", textTransform: "uppercase", letterSpacing: "1px", fontWeight: 600 }}>
              {l("Datum", "Date")}
            </span>
            <span style={{ fontSize: "12px", color: "#4a5a6a", textTransform: "uppercase", letterSpacing: "1px", fontWeight: 600 }}>
              {l("Typ", "Type")}
            </span>
            <span style={{ fontSize: "12px", color: "#4a5a6a", textTransform: "uppercase", letterSpacing: "1px", fontWeight: 600 }}>
              {l("Betrag", "Amount")}
            </span>
            <span style={{ fontSize: "12px", color: "#4a5a6a", textTransform: "uppercase", letterSpacing: "1px", fontWeight: 600 }}>
              Status
            </span>
          </div>

          {historyLoading && history.length === 0 ? (
            <div style={{ display: "flex", justifyContent: "center", padding: "40px 0" }}>
              <div style={{ width: "28px", height: "28px", border: "3px solid #1e3a5f", borderTopColor: "#00c8ff", borderRadius: "50%", animation: "spin 0.6s linear infinite" }} />
            </div>
          ) : history.length === 0 ? (
            <div style={{ padding: "40px 20px", textAlign: "center", color: "#4a5a6a", fontSize: "14px" }}>
              {l("Noch keine Transaktionen", "No transactions yet")}
            </div>
          ) : (
            <>
              {history.map((tx, i) => {
                const amountNum = parseFloat(tx.amount);
                const isCredit = tx.direction === "credit";
                const date = new Date(tx.created_at);
                const dateStr = date.toLocaleDateString(lang === "de" ? "de-DE" : "en-US", { day: "2-digit", month: "2-digit", year: "numeric" });

                return (
                  <div
                    key={tx.id}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr 1fr 1fr",
                      padding: "16px 20px",
                      borderBottom: i < history.length - 1 ? "1px solid #1a2535" : "none",
                      alignItems: "center",
                    }}
                  >
                    <span style={{ fontSize: "14px", color: "#6b8aaa" }}>{dateStr}</span>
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
                    <span style={{ fontSize: "15px", fontWeight: 700, color: isCredit ? "#22c55e" : "#ef4444" }}>
                      {isCredit ? "+" : "-"}{amountNum.toFixed(2)}€
                    </span>
                    <span style={{ fontSize: "12px", color: "#22c55e", fontWeight: 600 }}>
                      {l("Abgeschlossen", "Completed")}
                    </span>
                  </div>
                );
              })}

              {nextCursor && (
                <div style={{ padding: "16px", textAlign: "center", borderTop: "1px solid #1a2535" }}>
                  <button
                    onClick={() => fetchHistory(nextCursor)}
                    disabled={historyLoading}
                    style={{
                      padding: "10px 24px",
                      borderRadius: "8px",
                      fontSize: "13px",
                      fontWeight: 600,
                      background: "#1e3a5f",
                      color: "#8aa4c0",
                      border: "none",
                      cursor: "pointer",
                    }}
                  >
                    {historyLoading ? "..." : l("Mehr laden", "Load more")}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>

    {/* Deposit Confirmation Dialog */}
    {showConfirm && (
      <div
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 1000,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "rgba(0,0,0,0.7)",
          backdropFilter: "blur(8px)",
        }}
        onClick={() => { if (!depositLoading) { setShowConfirm(false); } }}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            background: "#111827",
            border: "1px solid #1e3a5f",
            borderRadius: "20px",
            padding: "36px",
            width: "380px",
            maxWidth: "calc(100% - 32px)",
            boxShadow: "0 25px 60px rgba(0,0,0,0.5)",
          }}
        >
          {depositSuccess ? (
            // Success state
            <div style={{ textAlign: "center" }}>
              <div style={{ width: "56px", height: "56px", borderRadius: "50%", background: "rgba(34,197,94,0.15)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
                <svg width="28" height="28" fill="none" stroke="#22c55e" viewBox="0 0 24 24" strokeWidth="2.5">
                  <path d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 style={{ fontSize: "20px", fontWeight: 800, color: "#fff", marginBottom: "8px" }}>
                {l("Einzahlung erfolgreich!", "Deposit successful!")}
              </h3>
              <p style={{ fontSize: "32px", fontWeight: 900, color: "#22c55e", fontFamily: "var(--font-barlow-condensed)" }}>
                +{parseFloat(depositedAmount || "0").toFixed(2)}€
              </p>
            </div>
          ) : (
            // Confirm state
            <>
              <h3 style={{ fontSize: "20px", fontWeight: 800, color: "#fff", marginBottom: "6px", textAlign: "center" }}>
                {l("Einzahlung bestätigen", "Confirm Deposit")}
              </h3>
              <p style={{ fontSize: "13px", color: "#6b8aaa", textAlign: "center", marginBottom: "28px" }}>
                {l("Möchtest du den folgenden Betrag einzahlen?", "Would you like to deposit the following amount?")}
              </p>

              {/* Amount display */}
              <div style={{
                background: "rgba(0,200,255,0.06)",
                border: "1px solid rgba(0,200,255,0.15)",
                borderRadius: "14px",
                padding: "24px",
                textAlign: "center",
                marginBottom: "24px",
              }}>
                <p style={{ fontSize: "42px", fontWeight: 900, color: "#fff", fontFamily: "var(--font-barlow-condensed)" }}>
                  {parseFloat(amount).toFixed(2)}<span style={{ fontSize: "24px", color: "#00c8ff" }}>€</span>
                </p>
              </div>

              {depositError && (
                <div style={{
                  background: "rgba(239,68,68,0.1)",
                  border: "1px solid rgba(239,68,68,0.2)",
                  borderRadius: "10px",
                  padding: "12px 16px",
                  marginBottom: "20px",
                  fontSize: "13px",
                  color: "#ef4444",
                  textAlign: "center",
                }}>
                  {depositError}
                </div>
              )}

              <div style={{ display: "flex", gap: "10px" }}>
                <button
                  onClick={() => setShowConfirm(false)}
                  disabled={depositLoading}
                  style={{
                    flex: 1,
                    padding: "14px",
                    borderRadius: "12px",
                    fontSize: "14px",
                    fontWeight: 700,
                    background: "transparent",
                    border: "1px solid #1e3a5f",
                    color: "#8aa4c0",
                    cursor: "pointer",
                  }}
                >
                  {l("Abbrechen", "Cancel")}
                </button>
                <button
                  onClick={handleDeposit}
                  disabled={depositLoading}
                  style={{
                    flex: 1,
                    padding: "14px",
                    borderRadius: "12px",
                    fontSize: "14px",
                    fontWeight: 700,
                    background: depositLoading ? "#1e3a5f" : "#00c8ff",
                    border: "none",
                    color: depositLoading ? "#4a5a6a" : "#000",
                    cursor: depositLoading ? "wait" : "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "8px",
                  }}
                >
                  {depositLoading ? (
                    <>
                      <div style={{ width: "16px", height: "16px", border: "2px solid #4a5a6a", borderTopColor: "#8aa4c0", borderRadius: "50%", animation: "spin 0.6s linear infinite" }} />
                      {l("Wird verarbeitet...", "Processing...")}
                    </>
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
    </RequireAuth>
  );
}
