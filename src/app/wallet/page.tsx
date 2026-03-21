"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import { cn } from "@/lib/utils";

type Tab = "deposit" | "withdraw" | "history";

const quickAmounts = [10, 25, 50, 100];

export default function WalletPage() {
  const [activeTab, setActiveTab] = useState<Tab>("deposit");
  const [amount, setAmount] = useState("");
  const [balance] = useState(150.0); // Mock balance

  const handleQuickAmount = (value: number) => {
    setAmount(value.toString());
  };

  return (
    <div className="min-h-screen py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-barlow-condensed font-bold mb-4">Wallet</h1>
          <p className="text-muted text-lg">Verwalte dein Guthaben.</p>
        </div>

        {/* Balance Card */}
        <Card className="mb-8 text-center py-8">
          <p className="text-muted uppercase tracking-wide text-sm mb-2">Aktuelles Guthaben</p>
          <p className="text-5xl font-barlow-condensed font-bold text-accent">
            {formatCurrency(balance)}
          </p>
        </Card>

        {/* Tabs */}
        <div className="flex border-b border-border mb-8">
          {(["deposit", "withdraw", "history"] as Tab[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "px-6 py-3 text-sm font-semibold uppercase tracking-wide transition-colors border-b-2 -mb-px",
                activeTab === tab
                  ? "text-accent border-accent"
                  : "text-muted border-transparent hover:text-white"
              )}
            >
              {tab === "deposit" && "Einzahlen"}
              {tab === "withdraw" && "Auszahlen"}
              {tab === "history" && "Verlauf"}
            </button>
          ))}
        </div>

        {/* Deposit Tab */}
        {activeTab === "deposit" && (
          <div className="max-w-md">
            <div className="mb-6">
              <Input
                label="Betrag"
                type="number"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                min="5"
                step="0.01"
              />
              <p className="text-sm text-muted mt-2">Minimum: 5.00€</p>
            </div>

            {/* Quick amounts */}
            <div className="flex gap-2 mb-6">
              {quickAmounts.map((value) => (
                <Button
                  key={value}
                  variant="secondary"
                  size="sm"
                  onClick={() => handleQuickAmount(value)}
                  className="flex-1"
                >
                  {value}€
                </Button>
              ))}
            </div>

            <Button className="w-full" size="lg" disabled={!amount || parseFloat(amount) < 5}>
              Mit Stripe bezahlen
            </Button>

            <p className="text-xs text-muted text-center mt-4">
              Sichere Zahlung über Stripe. Keine Kreditkartendaten werden gespeichert.
            </p>
          </div>
        )}

        {/* Withdraw Tab */}
        {activeTab === "withdraw" && (
          <div className="max-w-md">
            <Card className="mb-6 bg-warning/10 border-warning">
              <p className="text-sm text-warning">
                Auszahlungen sind nur für verifizierte Accounts möglich. Bitte schließe zuerst die
                KYC-Verifizierung ab.
              </p>
            </Card>

            <div className="mb-6">
              <Input
                label="Auszahlungsbetrag"
                type="number"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                max={balance}
                min="10"
                step="0.01"
              />
              <p className="text-sm text-muted mt-2">
                Minimum: 10.00€ | Verfügbar: {formatCurrency(balance)}
              </p>
            </div>

            <Button className="w-full" size="lg" disabled>
              Auszahlung beantragen
            </Button>

            <p className="text-xs text-muted text-center mt-4">
              Auszahlungen werden innerhalb von 1-3 Werktagen bearbeitet.
            </p>
          </div>
        )}

        {/* History Tab */}
        {activeTab === "history" && (
          <div className="bg-card border border-border">
            <div className="grid grid-cols-4 gap-4 p-4 border-b border-border text-sm text-muted uppercase tracking-wide">
              <div>Datum</div>
              <div>Typ</div>
              <div>Betrag</div>
              <div>Status</div>
            </div>

            {/* Sample transactions */}
            {[
              { date: "2024-01-15", type: "DEPOSIT", amount: 50, status: "COMPLETED" },
              { date: "2024-01-14", type: "WIN", amount: 19, status: "COMPLETED" },
              { date: "2024-01-14", type: "LOSS", amount: -10, status: "COMPLETED" },
              { date: "2024-01-13", type: "WIN", amount: 47.5, status: "COMPLETED" },
              { date: "2024-01-12", type: "DEPOSIT", amount: 100, status: "COMPLETED" },
            ].map((tx, i) => (
              <div
                key={i}
                className="grid grid-cols-4 gap-4 p-4 border-b border-border last:border-b-0"
              >
                <div className="text-muted">{tx.date}</div>
                <div>
                  <span
                    className={cn(
                      "text-xs px-2 py-1 uppercase",
                      tx.type === "DEPOSIT" && "bg-accent/20 text-accent",
                      tx.type === "WIN" && "bg-success/20 text-success",
                      tx.type === "LOSS" && "bg-error/20 text-error"
                    )}
                  >
                    {tx.type}
                  </span>
                </div>
                <div
                  className={cn(
                    "font-semibold",
                    tx.amount > 0 ? "text-success" : "text-error"
                  )}
                >
                  {tx.amount > 0 ? "+" : ""}
                  {formatCurrency(tx.amount)}
                </div>
                <div className="text-success text-sm">{tx.status}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
