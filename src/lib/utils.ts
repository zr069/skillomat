import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number | string): string {
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
  }).format(num);
}

export function calculatePlatformFee(amount: number): number {
  return amount * 0.05; // 5% platform fee
}

export function calculateWinnings(betAmount: number): number {
  const totalPot = betAmount * 2;
  const fee = calculatePlatformFee(totalPot);
  return totalPot - fee;
}
