"use client";

import Link from "next/link";
import { GameIllustration } from "./game-illustrations";
import { useLang } from "@/context/language-context";
import { t } from "@/lib/translations";
import { AuthGate } from "@/components/auth/auth-gate";

export interface GameCardProps {
  id: string;
  name: string;
  description?: string;
  minBet: number;
  maxBet: number;
  badge?: "exclusive" | "new" | "hot" | "top" | null;
  onlinePlayers?: number;
  gradient?: string;
}

const badgeColors: Record<string, string> = {
  exclusive: "bg-gradient-to-r from-[#8b5cf6] to-[#6d28d9]",
  new: "bg-gradient-to-r from-[#22c55e] to-[#16a34a]",
  hot: "bg-gradient-to-r from-[#ef4444] to-[#dc2626]",
  top: "bg-gradient-to-r from-[#f59e0b] to-[#d97706]",
};

export function GameCard({
  id,
  name,
  minBet,
  badge,
  onlinePlayers,
  gradient,
}: GameCardProps) {
  const { lang } = useLang();
  const text = t[lang];

  const defaultGradient = "linear-gradient(135deg, #667eea 0%, #764ba2 100%)";

  const getBadgeLabel = (badgeType: string) => {
    switch (badgeType) {
      case "exclusive": return text.exclusive;
      case "new": return text.new;
      case "hot": return text.hot;
      case "top": return text.top;
      default: return badgeType;
    }
  };

  return (
    <AuthGate>
    <Link href={`/game/${id}`} className="block group">
      <div
        className="relative aspect-square rounded-xl overflow-hidden transition-all duration-300 group-hover:scale-[1.03] group-hover:shadow-[0_0_30px_rgba(255,107,0,0.3)]"
        style={{ background: gradient || defaultGradient }}
      >
        {/* Pattern Overlay */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute inset-0" style={{
            backgroundImage: "radial-gradient(circle at 2px 2px, rgba(255,255,255,0.15) 1px, transparent 0)",
            backgroundSize: "16px 16px"
          }} />
        </div>

        {/* Badge */}
        {badge && (
          <div className={`absolute top-2 left-2 z-20 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide text-white ${badgeColors[badge]}`}>
            {getBadgeLabel(badge)}
          </div>
        )}

        {/* Online Players */}
        {onlinePlayers && onlinePlayers > 0 && (
          <div className="absolute top-2 right-2 z-20 flex items-center gap-1 bg-black/50 backdrop-blur-sm px-2 py-0.5 rounded-full">
            <span className="w-1.5 h-1.5 bg-[#22c55e] rounded-full animate-pulse" />
            <span className="text-[10px] font-semibold text-white">{onlinePlayers}</span>
          </div>
        )}

        {/* Centered Illustration */}
        <div className="absolute inset-0 flex items-center justify-center p-4">
          <div className="w-3/4 h-3/4 opacity-90 group-hover:opacity-100 transition-opacity">
            <GameIllustration gameId={id} />
          </div>
        </div>

        {/* Shine Effect on Hover */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />

        {/* Bottom Gradient Overlay */}
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />

        {/* Content */}
        <div className="absolute inset-x-0 bottom-0 p-3">
          <h3 className="text-sm font-bold text-white truncate mb-0.5 group-hover:text-[#00c8ff] transition-colors">
            {name}
          </h3>
          <div className="flex items-center justify-between">
            <span className="text-[#ff6b00] font-bold text-xs">{text.from} {minBet}€</span>
            <span className="text-[9px] text-white/60 font-medium uppercase tracking-wide">1 vs. 1</span>
          </div>
        </div>
      </div>
    </Link>
    </AuthGate>
  );
}
