import { api, ApiError } from "./api";

const TOKEN_KEY = "skillomat_access_token";
const getToken = () => localStorage.getItem(TOKEN_KEY) || "";

export interface WalletBalance {
  balance: string;
  available_balance: string;
  currency: string;
}

export interface LedgerEntry {
  id: string;
  type: string;
  amount: string;
  direction: string;
  balance_after: string;
  description: string;
  created_at: string;
}

export interface LedgerHistoryResponse {
  entries: LedgerEntry[];
  next_cursor: string;
}

export async function getWalletBalance(): Promise<WalletBalance> {
  return api<WalletBalance>("/api/wallet/balance", { token: getToken() });
}

export async function getWalletHistory(limit = 20, cursor = ""): Promise<LedgerHistoryResponse> {
  const params = new URLSearchParams({ limit: String(limit) });
  if (cursor) params.set("cursor", cursor);
  return api<LedgerHistoryResponse>(`/api/wallet/history?${params}`, { token: getToken() });
}

export async function deposit(amount: string, idempotencyKey: string): Promise<LedgerEntry> {
  return api<LedgerEntry>("/api/wallet/deposit", {
    method: "POST",
    token: getToken(),
    body: { amount, idempotency_key: idempotencyKey },
  });
}

export async function withdraw(amount: string, idempotencyKey: string): Promise<LedgerEntry> {
  return api<LedgerEntry>("/api/wallet/withdraw", {
    method: "POST",
    token: getToken(),
    body: { amount, idempotency_key: idempotencyKey },
  });
}

export { ApiError };
