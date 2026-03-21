import Link from "next/link";

export interface GameCardProps {
  id: string;
  name: string;
  description: string;
  minBet: number;
  maxBet: number;
  badge?: "exclusive" | "new" | "hot" | "top" | null;
  onlinePlayers?: number;
  gradient?: string;
  featured?: boolean;
}

const defaultGradients: Record<string, string> = {
  "snake-pro": "linear-gradient(135deg, #11998e 0%, #38ef7d 100%)",
  "coin-runner": "linear-gradient(135deg, #f5af19 0%, #f12711 100%)",
  "aim-arena": "linear-gradient(135deg, #ff416c 0%, #ff4b2b 100%)",
  "type-duel": "linear-gradient(135deg, #4776e6 0%, #8e54e9 100%)",
  "stack-master": "linear-gradient(135deg, #8e2de2 0%, #4a00e0 100%)",
  "puzzle-clash": "linear-gradient(135deg, #00c6ff 0%, #0072ff 100%)",
};

export function GameCard({
  id,
  name,
  description,
  minBet,
  badge,
  onlinePlayers,
  gradient: propGradient,
  featured = false,
}: GameCardProps) {
  const gradient = propGradient || defaultGradients[id] || "linear-gradient(135deg, #667eea 0%, #764ba2 100%)";

  if (featured) {
    return (
      <Link href={`/game/${id}`} className="block group">
        <div
          className="relative h-80 rounded-2xl overflow-hidden"
          style={{ background: gradient }}
        >
          {/* Pattern Overlay */}
          <div className="absolute inset-0 pattern-lines opacity-40" />

          {/* Badge */}
          {badge && (
            <div className={`badge badge-${badge} absolute top-4 left-4 z-20`}>
              {badge === "exclusive" && "Exklusiv"}
              {badge === "new" && "Neu"}
              {badge === "hot" && "Hot"}
              {badge === "top" && "Top"}
            </div>
          )}

          {/* Online Players */}
          {onlinePlayers && onlinePlayers > 0 && (
            <div className="absolute top-4 right-4 z-20 flex items-center gap-2 bg-black/40 backdrop-blur-sm px-3 py-1.5 rounded-full">
              <span className="w-2 h-2 bg-[#00b86e] rounded-full animate-pulse" />
              <span className="text-xs font-semibold text-white">{onlinePlayers} online</span>
            </div>
          )}

          {/* Illustration */}
          <div className="absolute right-4 bottom-20 w-48 h-48 opacity-40 group-hover:opacity-60 transition-opacity">
            <GameIllustration gameId={id} size="large" />
          </div>

          {/* Shine Effect */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />

          {/* Content */}
          <div className="absolute inset-0 p-6 flex flex-col justify-end bg-gradient-to-t from-black/70 via-black/20 to-transparent">
            <h3 className="text-3xl font-barlow-condensed font-black text-white mb-2">{name}</h3>
            <p className="text-white/70 text-sm mb-4 line-clamp-2 max-w-md">{description}</p>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <span className="text-white font-semibold">Ab {minBet}€</span>
              </div>
              <button className="btn btn-primary text-sm">
                Jetzt spielen
              </button>
            </div>
          </div>

          {/* Hover Glow */}
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
            style={{ boxShadow: "inset 0 0 60px rgba(255,255,255,0.1)" }} />
        </div>
      </Link>
    );
  }

  return (
    <Link href={`/game/${id}`} className="block group">
      <div className="relative rounded-xl overflow-hidden card card-glow">
        {/* Game Visual */}
        <div
          className="aspect-square relative"
          style={{ background: gradient }}
        >
          {/* Pattern */}
          <div className="absolute inset-0 pattern-dots opacity-30" />

          {/* Badge */}
          {badge && (
            <div className={`badge badge-${badge} absolute top-3 left-3 z-20`}>
              {badge === "exclusive" && "Exklusiv"}
              {badge === "new" && "Neu"}
              {badge === "hot" && "Hot"}
              {badge === "top" && "Top"}
            </div>
          )}

          {/* Online Players */}
          {onlinePlayers && onlinePlayers > 0 && (
            <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5 bg-black/40 backdrop-blur-sm px-2 py-1 rounded-full">
              <span className="w-1.5 h-1.5 bg-[#00b86e] rounded-full animate-pulse" />
              <span className="text-[10px] font-semibold text-white">{onlinePlayers}</span>
            </div>
          )}

          {/* Centered Illustration */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-24 h-24 md:w-28 md:h-28">
              <GameIllustration gameId={id} />
            </div>
          </div>

          {/* Shine on Hover */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />

          {/* Bottom Gradient */}
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#132743] to-transparent" />
        </div>

        {/* Content */}
        <div className="p-4 bg-[#132743]">
          <h3 className="text-base font-barlow-condensed font-bold text-white group-hover:text-[#00c8ff] transition-colors mb-1 truncate">
            {name}
          </h3>
          <p className="text-[12px] text-[#8aa4c0] line-clamp-2 mb-3 h-9">{description}</p>

          <div className="flex items-center justify-between">
            <span className="text-[#ff6b00] font-bold text-sm">Ab {minBet}€</span>
            <span className="text-[11px] text-[#5a7a9a] font-medium uppercase tracking-wide">1v1 Duell</span>
          </div>
        </div>
      </div>
    </Link>
  );
}

function GameIllustration({ gameId, size = "normal" }: { gameId: string; size?: "normal" | "large" }) {
  const scale = size === "large" ? "scale-150" : "";

  const illustrations: Record<string, JSX.Element> = {
    "snake-pro": (
      <svg viewBox="0 0 100 100" className={`w-full h-full drop-shadow-lg ${scale}`}>
        {/* Snake Body */}
        <g>
          <circle cx="50" cy="55" r="7" fill="#fff" fillOpacity="0.9" />
          <circle cx="40" cy="48" r="7" fill="#fff" fillOpacity="0.8" />
          <circle cx="32" cy="40" r="7" fill="#fff" fillOpacity="0.7" />
          <circle cx="28" cy="30" r="6" fill="#fff" fillOpacity="0.6" />
          {/* Head */}
          <circle cx="60" cy="58" r="9" fill="#fff" />
          {/* Eyes */}
          <circle cx="63" cy="54" r="3" fill="#1a1a1a" />
          <circle cx="64" cy="53" r="1" fill="#fff" />
          {/* Tongue */}
          <path d="M69 58 L78 54 M69 58 L78 62" stroke="#ff4444" strokeWidth="2" strokeLinecap="round" />
        </g>
        {/* Apple */}
        <circle cx="80" cy="75" r="8" fill="#ff4444" />
        <path d="M80 67 Q83 64 85 67" stroke="#4ade80" strokeWidth="2" fill="none" />
        <ellipse cx="77" cy="73" rx="2" ry="2.5" fill="#fff" fillOpacity="0.4" />
      </svg>
    ),

    "coin-runner": (
      <svg viewBox="0 0 100 100" className={`w-full h-full drop-shadow-lg ${scale}`}>
        {/* Runner Character */}
        <g>
          {/* Head */}
          <circle cx="40" cy="35" r="12" fill="#ffd93d" />
          {/* Body */}
          <rect x="34" y="45" width="12" height="18" rx="4" fill="#3b82f6" />
          {/* Legs */}
          <rect x="32" y="60" width="5" height="16" rx="2" fill="#1e40af" transform="rotate(-25 34 60)" />
          <rect x="43" y="60" width="5" height="16" rx="2" fill="#1e40af" transform="rotate(20 45 60)" />
          {/* Arms */}
          <rect x="28" y="48" width="4" height="10" rx="2" fill="#ffd93d" transform="rotate(-40 30 48)" />
          <rect x="46" y="48" width="4" height="10" rx="2" fill="#ffd93d" transform="rotate(25 48 48)" />
          {/* Face */}
          <circle cx="36" cy="33" r="2" fill="#1a1a1a" />
          <circle cx="44" cy="33" r="2" fill="#1a1a1a" />
          <path d="M37 39 Q40 42 43 39" stroke="#1a1a1a" strokeWidth="1.5" fill="none" />
        </g>
        {/* Coins */}
        <g>
          <circle cx="70" cy="28" r="10" fill="#ffd700" stroke="#ffaa00" strokeWidth="2" />
          <text x="70" y="32" textAnchor="middle" fontSize="10" fill="#b8860b" fontWeight="bold">$</text>
        </g>
        <g>
          <circle cx="82" cy="50" r="8" fill="#ffd700" stroke="#ffaa00" strokeWidth="2" />
          <text x="82" y="53" textAnchor="middle" fontSize="8" fill="#b8860b" fontWeight="bold">$</text>
        </g>
        <g>
          <circle cx="75" cy="72" r="6" fill="#ffd700" stroke="#ffaa00" strokeWidth="2" />
          <text x="75" y="75" textAnchor="middle" fontSize="6" fill="#b8860b" fontWeight="bold">$</text>
        </g>
      </svg>
    ),

    "aim-arena": (
      <svg viewBox="0 0 100 100" className={`w-full h-full drop-shadow-lg ${scale}`}>
        {/* Target Rings */}
        <circle cx="50" cy="50" r="40" fill="none" stroke="#fff" strokeWidth="5" strokeOpacity="0.9" />
        <circle cx="50" cy="50" r="28" fill="none" stroke="#ff4444" strokeWidth="5" />
        <circle cx="50" cy="50" r="16" fill="none" stroke="#fff" strokeWidth="5" strokeOpacity="0.9" />
        <circle cx="50" cy="50" r="6" fill="#ff4444" />
        {/* Crosshair */}
        <g stroke="#00ff88" strokeWidth="2" strokeOpacity="0.8">
          <line x1="50" y1="5" x2="50" y2="20" />
          <line x1="50" y1="80" x2="50" y2="95" />
          <line x1="5" y1="50" x2="20" y2="50" />
          <line x1="80" y1="50" x2="95" y2="50" />
        </g>
        {/* Hit Markers */}
        <circle cx="47" cy="48" r="3" fill="#00ff88" />
        <circle cx="52" cy="53" r="2.5" fill="#00ff88" />
        <circle cx="49" cy="45" r="2" fill="#00ff88" />
      </svg>
    ),

    "type-duel": (
      <svg viewBox="0 0 100 100" className={`w-full h-full drop-shadow-lg ${scale}`}>
        {/* Keyboard */}
        <rect x="10" y="50" width="80" height="40" rx="6" fill="#1e293b" stroke="#334155" strokeWidth="2" />
        {/* Keys Row 1 */}
        <rect x="16" y="56" width="10" height="8" rx="2" fill="#334155" />
        <rect x="28" y="56" width="10" height="8" rx="2" fill="#ff6b00" />
        <rect x="40" y="56" width="10" height="8" rx="2" fill="#334155" />
        <rect x="52" y="56" width="10" height="8" rx="2" fill="#334155" />
        <rect x="64" y="56" width="10" height="8" rx="2" fill="#ff6b00" />
        <rect x="76" y="56" width="10" height="8" rx="2" fill="#334155" />
        {/* Keys Row 2 */}
        <rect x="18" y="66" width="10" height="8" rx="2" fill="#334155" />
        <rect x="30" y="66" width="10" height="8" rx="2" fill="#334155" />
        <rect x="42" y="66" width="10" height="8" rx="2" fill="#ff6b00" />
        <rect x="54" y="66" width="10" height="8" rx="2" fill="#334155" />
        <rect x="66" y="66" width="10" height="8" rx="2" fill="#334155" />
        {/* Space */}
        <rect x="30" y="76" width="40" height="8" rx="2" fill="#334155" />
        {/* Flying Letters */}
        <text x="25" y="35" fontSize="18" fill="#fff" fontWeight="bold" fontFamily="monospace">A</text>
        <text x="50" y="25" fontSize="22" fill="#00c8ff" fontWeight="bold" fontFamily="monospace">B</text>
        <text x="72" y="40" fontSize="16" fill="#ff6b00" fontWeight="bold" fontFamily="monospace">C</text>
        {/* Speed Lines */}
        <g stroke="#fff" strokeWidth="1" strokeOpacity="0.4">
          <line x1="15" y1="30" x2="5" y2="30" />
          <line x1="40" y1="20" x2="30" y2="20" />
          <line x1="62" y1="35" x2="52" y2="35" />
        </g>
      </svg>
    ),

    "stack-master": (
      <svg viewBox="0 0 100 100" className={`w-full h-full drop-shadow-lg ${scale}`}>
        {/* Block Stack */}
        <rect x="20" y="80" width="60" height="12" rx="2" fill="#3b82f6" />
        <rect x="24" y="68" width="52" height="12" rx="2" fill="#8b5cf6" />
        <rect x="28" y="56" width="44" height="12" rx="2" fill="#ec4899" />
        <rect x="32" y="44" width="36" height="12" rx="2" fill="#f59e0b" />
        <rect x="36" y="32" width="28" height="12" rx="2" fill="#22c55e" />
        {/* Moving Block */}
        <rect x="30" y="18" width="32" height="12" rx="2" fill="#ef4444" fillOpacity="0.8">
          <animate attributeName="x" values="20;60;20" dur="2s" repeatCount="indefinite" />
        </rect>
        {/* Indicator Lines */}
        <line x1="36" y1="30" x2="36" y2="18" stroke="#fff" strokeWidth="1" strokeDasharray="2,2" strokeOpacity="0.5" />
        <line x1="64" y1="30" x2="64" y2="18" stroke="#fff" strokeWidth="1" strokeDasharray="2,2" strokeOpacity="0.5" />
        {/* Score */}
        <text x="85" y="25" fontSize="12" fill="#fff" fontWeight="bold">5x</text>
      </svg>
    ),

    "puzzle-clash": (
      <svg viewBox="0 0 100 100" className={`w-full h-full drop-shadow-lg ${scale}`}>
        {/* Puzzle Pieces */}
        <g>
          {/* Top Left - Purple */}
          <path d="M20 20 h20 v8 a6 6 0 110 12 v8 h-20 v-8 a6 6 0 100-12 z" fill="#8b5cf6" />
          {/* Top Right - Pink */}
          <path d="M48 20 h20 v12 a6 6 0 100 12 v12 h-20 v-12 a6 6 0 110-12 z" fill="#ec4899" />
          {/* Bottom Left - Cyan */}
          <path d="M20 56 h8 a6 6 0 010-12 h12 v28 h-20 z" fill="#06b6d4" />
          {/* Bottom Right - Green (floating) */}
          <g>
            <path d="M48 58 h8 a6 6 0 100-12 h12 v28 h-20 z" fill="#22c55e" fillOpacity="0.85">
              <animate attributeName="fill-opacity" values="0.85;1;0.85" dur="1.5s" repeatCount="indefinite" />
            </path>
          </g>
        </g>
        {/* Sparkles */}
        <circle cx="82" cy="25" r="3" fill="#ffd700">
          <animate attributeName="opacity" values="1;0.3;1" dur="1s" repeatCount="indefinite" />
        </circle>
        <circle cx="88" cy="45" r="2" fill="#ffd700">
          <animate attributeName="opacity" values="0.3;1;0.3" dur="1s" repeatCount="indefinite" />
        </circle>
        <circle cx="85" cy="65" r="2.5" fill="#ffd700">
          <animate attributeName="opacity" values="0.6;1;0.6" dur="1s" repeatCount="indefinite" />
        </circle>
      </svg>
    ),
  };

  return illustrations[gameId] || (
    <svg viewBox="0 0 100 100" className={`w-full h-full ${scale}`}>
      <circle cx="50" cy="50" r="30" fill="none" stroke="#fff" strokeWidth="3" strokeOpacity="0.3" />
      <text x="50" y="58" textAnchor="middle" fontSize="28" fill="#fff" fillOpacity="0.4" fontWeight="bold">?</text>
    </svg>
  );
}
