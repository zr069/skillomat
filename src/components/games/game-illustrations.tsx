// SVG Illustrations for all 16 games
import React from "react";

export function GameIllustration({ gameId }: { gameId: string }) {
  const illustrations: Record<string, React.ReactElement> = {
    "snake-pro": <SnakeProIllustration />,
    "coin-runner": <CoinRunnerIllustration />,
    "aim-arena": <AimArenaIllustration />,
    "type-duel": <TypeDuelIllustration />,
    "stack-master": <StackMasterIllustration />,
    "puzzle-clash": <PuzzleClashIllustration />,
    "reflex-rush": <ReflexRushIllustration />,
    "memory-blitz": <MemoryBlitzIllustration />,
    "flappy-duel": <FlappyDuelIllustration />,
    "pong-pro": <PongProIllustration />,
    "word-war": <WordWarIllustration />,
    "math-duel": <MathDuelIllustration />,
    "color-clash": <ColorClashIllustration />,
    "gravity-flip": <GravityFlipIllustration />,
    "click-master": <ClickMasterIllustration />,
    "tetris-duel": <TetrisDuelIllustration />,
    "reaction-time": <ReactionTimeIllustration />,
    "color-match": <ColorMatchIllustration />,
    "tic-tac-toe": <TicTacToeIllustration />,
    "target-tap": <TargetTapIllustration />,
    "tug-of-war": <TugOfWarIllustration />,
  };

  return illustrations[gameId] || <DefaultIllustration />;
}

function SnakeProIllustration() {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-lg">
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
  );
}

function CoinRunnerIllustration() {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-lg">
      {/* Runner Character */}
      <g>
        <circle cx="35" cy="40" r="10" fill="#ffd93d" />
        <rect x="30" y="48" width="10" height="14" rx="3" fill="#3b82f6" />
        <rect x="28" y="58" width="4" height="12" rx="2" fill="#1e40af" transform="rotate(-20 30 58)" />
        <rect x="38" y="58" width="4" height="12" rx="2" fill="#1e40af" transform="rotate(15 40 58)" />
        <circle cx="32" cy="38" r="1.5" fill="#1a1a1a" />
        <circle cx="38" cy="38" r="1.5" fill="#1a1a1a" />
      </g>
      {/* Coins */}
      <g>
        <circle cx="60" cy="25" r="9" fill="#ffd700" stroke="#ffaa00" strokeWidth="2" />
        <text x="60" y="29" textAnchor="middle" fontSize="10" fill="#b8860b" fontWeight="bold">$</text>
      </g>
      <g>
        <circle cx="78" cy="45" r="7" fill="#ffd700" stroke="#ffaa00" strokeWidth="2" />
        <text x="78" y="48" textAnchor="middle" fontSize="8" fill="#b8860b" fontWeight="bold">$</text>
      </g>
      <g>
        <circle cx="70" cy="70" r="6" fill="#ffd700" stroke="#ffaa00" strokeWidth="2" />
        <text x="70" y="73" textAnchor="middle" fontSize="6" fill="#b8860b" fontWeight="bold">$</text>
      </g>
      {/* Speed lines */}
      <g stroke="#fff" strokeWidth="2" strokeOpacity="0.5">
        <line x1="15" y1="40" x2="5" y2="40" />
        <line x1="18" y1="50" x2="8" y2="50" />
        <line x1="16" y1="60" x2="6" y2="60" />
      </g>
    </svg>
  );
}

function AimArenaIllustration() {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-lg">
      {/* Target Rings */}
      <circle cx="50" cy="50" r="38" fill="none" stroke="#fff" strokeWidth="4" strokeOpacity="0.9" />
      <circle cx="50" cy="50" r="26" fill="none" stroke="#ff4444" strokeWidth="4" />
      <circle cx="50" cy="50" r="14" fill="none" stroke="#fff" strokeWidth="4" strokeOpacity="0.9" />
      <circle cx="50" cy="50" r="5" fill="#ff4444" />
      {/* Crosshair */}
      <g stroke="#00ff88" strokeWidth="2" strokeOpacity="0.9">
        <line x1="50" y1="5" x2="50" y2="18" />
        <line x1="50" y1="82" x2="50" y2="95" />
        <line x1="5" y1="50" x2="18" y2="50" />
        <line x1="82" y1="50" x2="95" y2="50" />
      </g>
      {/* Hit Markers */}
      <circle cx="48" cy="48" r="3" fill="#00ff88" />
      <circle cx="52" cy="52" r="2.5" fill="#00ff88" />
    </svg>
  );
}

function TypeDuelIllustration() {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-lg">
      {/* Keyboard */}
      <rect x="10" y="55" width="80" height="35" rx="5" fill="#1e293b" stroke="#334155" strokeWidth="2" />
      {/* Keys Row 1 */}
      <rect x="16" y="60" width="9" height="7" rx="1.5" fill="#334155" />
      <rect x="27" y="60" width="9" height="7" rx="1.5" fill="#ff6b00" />
      <rect x="38" y="60" width="9" height="7" rx="1.5" fill="#334155" />
      <rect x="49" y="60" width="9" height="7" rx="1.5" fill="#334155" />
      <rect x="60" y="60" width="9" height="7" rx="1.5" fill="#ff6b00" />
      <rect x="71" y="60" width="9" height="7" rx="1.5" fill="#334155" />
      {/* Keys Row 2 */}
      <rect x="18" y="69" width="9" height="7" rx="1.5" fill="#334155" />
      <rect x="29" y="69" width="9" height="7" rx="1.5" fill="#334155" />
      <rect x="40" y="69" width="9" height="7" rx="1.5" fill="#ff6b00" />
      <rect x="51" y="69" width="9" height="7" rx="1.5" fill="#334155" />
      <rect x="62" y="69" width="9" height="7" rx="1.5" fill="#334155" />
      {/* Space */}
      <rect x="30" y="78" width="40" height="7" rx="1.5" fill="#334155" />
      {/* Flying Letters */}
      <text x="25" y="38" fontSize="16" fill="#fff" fontWeight="bold" fontFamily="monospace">A</text>
      <text x="48" y="25" fontSize="20" fill="#00c8ff" fontWeight="bold" fontFamily="monospace">B</text>
      <text x="70" y="42" fontSize="14" fill="#ff6b00" fontWeight="bold" fontFamily="monospace">C</text>
      {/* Speed Lines */}
      <g stroke="#fff" strokeWidth="1" strokeOpacity="0.4">
        <line x1="18" y1="35" x2="8" y2="35" />
        <line x1="42" y1="22" x2="32" y2="22" />
        <line x1="65" y1="40" x2="55" y2="40" />
      </g>
    </svg>
  );
}

function StackMasterIllustration() {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-lg">
      {/* Block Stack */}
      <rect x="20" y="78" width="60" height="10" rx="2" fill="#3b82f6" />
      <rect x="24" y="68" width="52" height="10" rx="2" fill="#8b5cf6" />
      <rect x="28" y="58" width="44" height="10" rx="2" fill="#ec4899" />
      <rect x="32" y="48" width="36" height="10" rx="2" fill="#f59e0b" />
      <rect x="36" y="38" width="28" height="10" rx="2" fill="#22c55e" />
      {/* Moving Block */}
      <rect x="30" y="25" width="32" height="10" rx="2" fill="#ef4444" fillOpacity="0.85">
        <animate attributeName="x" values="20;55;20" dur="2s" repeatCount="indefinite" />
      </rect>
      {/* Guide Lines */}
      <line x1="36" y1="36" x2="36" y2="25" stroke="#fff" strokeWidth="1" strokeDasharray="2,2" strokeOpacity="0.4" />
      <line x1="64" y1="36" x2="64" y2="25" stroke="#fff" strokeWidth="1" strokeDasharray="2,2" strokeOpacity="0.4" />
      {/* Score */}
      <text x="85" y="20" fontSize="10" fill="#fff" fontWeight="bold">5x</text>
    </svg>
  );
}

function PuzzleClashIllustration() {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-lg">
      {/* Puzzle Pieces */}
      <path d="M20 25 h18 v6 a5 5 0 110 10 v6 h-18 v-6 a5 5 0 100-10 z" fill="#8b5cf6" />
      <path d="M45 25 h18 v10 a5 5 0 100 10 v10 h-18 v-10 a5 5 0 110-10 z" fill="#ec4899" />
      <path d="M20 54 h6 a5 5 0 010-10 h12 v24 h-18 z" fill="#06b6d4" />
      <path d="M45 56 h6 a5 5 0 100-10 h12 v24 h-18 z" fill="#22c55e" fillOpacity="0.9">
        <animate attributeName="fill-opacity" values="0.9;1;0.9" dur="1.5s" repeatCount="indefinite" />
      </path>
      {/* Sparkles */}
      <circle cx="80" cy="30" r="3" fill="#ffd700">
        <animate attributeName="opacity" values="1;0.3;1" dur="1s" repeatCount="indefinite" />
      </circle>
      <circle cx="85" cy="50" r="2" fill="#ffd700">
        <animate attributeName="opacity" values="0.3;1;0.3" dur="1s" repeatCount="indefinite" />
      </circle>
      <circle cx="78" cy="70" r="2.5" fill="#ffd700">
        <animate attributeName="opacity" values="0.6;1;0.6" dur="1s" repeatCount="indefinite" />
      </circle>
    </svg>
  );
}

function ReflexRushIllustration() {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-lg">
      {/* Traffic Light Style */}
      <rect x="35" y="15" width="30" height="70" rx="6" fill="#1a1a1a" stroke="#333" strokeWidth="2" />
      {/* Lights */}
      <circle cx="50" cy="30" r="8" fill="#333" />
      <circle cx="50" cy="50" r="8" fill="#333" />
      <circle cx="50" cy="70" r="8" fill="#22c55e">
        <animate attributeName="fill" values="#22c55e;#333;#333;#22c55e" dur="2s" repeatCount="indefinite" />
      </circle>
      {/* GO text */}
      <text x="50" y="73" textAnchor="middle" fontSize="8" fill="#fff" fontWeight="bold">GO</text>
      {/* Stopwatch */}
      <circle cx="80" cy="25" r="12" fill="none" stroke="#fff" strokeWidth="2" />
      <line x1="80" y1="25" x2="80" y2="18" stroke="#ff6b00" strokeWidth="2" />
      <line x1="80" y1="25" x2="85" y2="25" stroke="#fff" strokeWidth="1.5" />
      <circle cx="80" cy="25" r="2" fill="#fff" />
      {/* Lightning bolt */}
      <path d="M18 40 L28 40 L24 52 L32 52 L16 72 L22 56 L14 56 Z" fill="#ffd700" />
    </svg>
  );
}

function MemoryBlitzIllustration() {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-lg">
      {/* Card Grid 3x2 */}
      {/* Row 1 */}
      <rect x="15" y="20" width="20" height="26" rx="3" fill="#1e40af" stroke="#3b82f6" strokeWidth="1" />
      <text x="25" y="37" textAnchor="middle" fontSize="14" fill="#fff">?</text>

      <rect x="40" y="20" width="20" height="26" rx="3" fill="#ffd700" stroke="#ffaa00" strokeWidth="1" />
      <text x="50" y="38" textAnchor="middle" fontSize="16" fill="#b8860b">★</text>

      <rect x="65" y="20" width="20" height="26" rx="3" fill="#1e40af" stroke="#3b82f6" strokeWidth="1" />
      <text x="75" y="37" textAnchor="middle" fontSize="14" fill="#fff">?</text>

      {/* Row 2 */}
      <rect x="15" y="52" width="20" height="26" rx="3" fill="#ffd700" stroke="#ffaa00" strokeWidth="1" />
      <text x="25" y="70" textAnchor="middle" fontSize="16" fill="#b8860b">★</text>

      <rect x="40" y="52" width="20" height="26" rx="3" fill="#1e40af" stroke="#3b82f6" strokeWidth="1" />
      <text x="50" y="69" textAnchor="middle" fontSize="14" fill="#fff">?</text>

      <rect x="65" y="52" width="20" height="26" rx="3" fill="#1e40af" stroke="#3b82f6" strokeWidth="1" />
      <text x="75" y="69" textAnchor="middle" fontSize="14" fill="#fff">?</text>

      {/* Match indicator */}
      <path d="M25 42 L50 42" stroke="#22c55e" strokeWidth="2" strokeDasharray="3,2">
        <animate attributeName="stroke-opacity" values="0;1;0" dur="1.5s" repeatCount="indefinite" />
      </path>
    </svg>
  );
}

function FlappyDuelIllustration() {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-lg">
      {/* Pipes */}
      <rect x="60" y="0" width="16" height="30" fill="#22c55e" />
      <rect x="57" y="26" width="22" height="8" rx="2" fill="#16a34a" />

      <rect x="60" y="60" width="16" height="40" fill="#22c55e" />
      <rect x="57" y="60" width="22" height="8" rx="2" fill="#16a34a" />

      {/* Bird */}
      <g>
        <ellipse cx="35" cy="45" rx="12" ry="10" fill="#ffd93d" />
        <circle cx="40" cy="42" r="4" fill="#fff" />
        <circle cx="41" cy="42" r="2" fill="#1a1a1a" />
        <path d="M46 45 L54 45" stroke="#ff6b00" strokeWidth="3" strokeLinecap="round" />
        {/* Wing */}
        <ellipse cx="30" cy="48" rx="6" ry="4" fill="#f59e0b">
          <animate attributeName="ry" values="4;6;4" dur="0.3s" repeatCount="indefinite" />
        </ellipse>
      </g>

      {/* Score */}
      <text x="15" y="20" fontSize="14" fill="#fff" fontWeight="bold">12</text>
    </svg>
  );
}

function PongProIllustration() {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-lg">
      {/* Background court line */}
      <line x1="50" y1="5" x2="50" y2="95" stroke="#fff" strokeWidth="2" strokeDasharray="6,4" strokeOpacity="0.5" />

      {/* Left Paddle */}
      <rect x="10" y="35" width="6" height="30" rx="2" fill="#fff" />

      {/* Right Paddle */}
      <rect x="84" y="40" width="6" height="30" rx="2" fill="#fff" />

      {/* Ball */}
      <circle cx="55" cy="50" r="6" fill="#fff">
        <animate attributeName="cx" values="55;75;55;25;55" dur="2s" repeatCount="indefinite" />
        <animate attributeName="cy" values="50;35;60;40;50" dur="2s" repeatCount="indefinite" />
      </circle>

      {/* Score */}
      <text x="30" y="20" fontSize="16" fill="#fff" fontWeight="bold" fontFamily="monospace">3</text>
      <text x="65" y="20" fontSize="16" fill="#fff" fontWeight="bold" fontFamily="monospace">2</text>
    </svg>
  );
}

function WordWarIllustration() {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-lg">
      {/* Letter tiles */}
      <rect x="10" y="35" width="18" height="22" rx="3" fill="#f59e0b" stroke="#d97706" strokeWidth="1" />
      <text x="19" y="51" textAnchor="middle" fontSize="14" fill="#fff" fontWeight="bold">W</text>

      <rect x="30" y="35" width="18" height="22" rx="3" fill="#3b82f6" stroke="#2563eb" strokeWidth="1" />
      <text x="39" y="51" textAnchor="middle" fontSize="14" fill="#fff" fontWeight="bold">O</text>

      <rect x="50" y="35" width="18" height="22" rx="3" fill="#22c55e" stroke="#16a34a" strokeWidth="1" />
      <text x="59" y="51" textAnchor="middle" fontSize="14" fill="#fff" fontWeight="bold">R</text>

      <rect x="70" y="35" width="18" height="22" rx="3" fill="#ec4899" stroke="#db2777" strokeWidth="1" />
      <text x="79" y="51" textAnchor="middle" fontSize="14" fill="#fff" fontWeight="bold">D</text>

      {/* Cursor */}
      <rect x="90" y="35" width="3" height="22" fill="#fff">
        <animate attributeName="opacity" values="1;0;1" dur="1s" repeatCount="indefinite" />
      </rect>

      {/* Points */}
      <text x="50" y="75" textAnchor="middle" fontSize="12" fill="#ffd700" fontWeight="bold">+120 pts</text>
    </svg>
  );
}

function MathDuelIllustration() {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-lg">
      {/* Equation cards */}
      <rect x="10" y="20" width="35" height="25" rx="4" fill="#1e293b" stroke="#334155" strokeWidth="1" />
      <text x="27" y="37" textAnchor="middle" fontSize="12" fill="#fff" fontWeight="bold">7 × 8 = ?</text>

      <rect x="55" y="20" width="35" height="25" rx="4" fill="#1e293b" stroke="#334155" strokeWidth="1" />
      <text x="72" y="37" textAnchor="middle" fontSize="12" fill="#22c55e" fontWeight="bold">56 ✓</text>

      <rect x="10" y="55" width="35" height="25" rx="4" fill="#1e293b" stroke="#334155" strokeWidth="1" />
      <text x="27" y="72" textAnchor="middle" fontSize="12" fill="#fff" fontWeight="bold">15 + 9 = ?</text>

      <rect x="55" y="55" width="35" height="25" rx="4" fill="#1e293b" stroke="#ff6b00" strokeWidth="2" />
      <text x="72" y="72" textAnchor="middle" fontSize="14" fill="#ff6b00" fontWeight="bold">24</text>

      {/* Timer */}
      <circle cx="85" cy="12" r="8" fill="none" stroke="#fff" strokeWidth="2" />
      <text x="85" y="15" textAnchor="middle" fontSize="8" fill="#fff" fontWeight="bold">5s</text>
    </svg>
  );
}

function ColorClashIllustration() {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-lg">
      {/* 3x3 Color Grid */}
      <rect x="15" y="15" width="22" height="22" rx="3" fill="#ef4444" />
      <rect x="39" y="15" width="22" height="22" rx="3" fill="#3b82f6" />
      <rect x="63" y="15" width="22" height="22" rx="3" fill="#22c55e" />

      <rect x="15" y="39" width="22" height="22" rx="3" fill="#f59e0b" />
      <rect x="39" y="39" width="22" height="22" rx="3" fill="#8b5cf6">
        <animate attributeName="fill" values="#8b5cf6;#fff;#8b5cf6" dur="0.5s" repeatCount="indefinite" />
      </rect>
      <rect x="63" y="39" width="22" height="22" rx="3" fill="#ec4899" />

      <rect x="15" y="63" width="22" height="22" rx="3" fill="#06b6d4" />
      <rect x="39" y="63" width="22" height="22" rx="3" fill="#ef4444" />
      <rect x="63" y="63" width="22" height="22" rx="3" fill="#f59e0b" />

      {/* Selection indicator */}
      <rect x="37" y="37" width="26" height="26" rx="4" fill="none" stroke="#fff" strokeWidth="3" />
    </svg>
  );
}

function GravityFlipIllustration() {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-lg">
      {/* Platforms */}
      <rect x="10" y="75" width="30" height="6" rx="2" fill="#4b5563" />
      <rect x="50" y="60" width="25" height="6" rx="2" fill="#4b5563" />
      <rect x="20" y="25" width="35" height="6" rx="2" fill="#4b5563" />
      <rect x="65" y="35" width="25" height="6" rx="2" fill="#4b5563" />

      {/* Character on ceiling */}
      <g transform="rotate(180 77 25)">
        <circle cx="77" cy="20" r="6" fill="#00c8ff" />
        <rect x="74" y="24" width="6" height="8" rx="2" fill="#00c8ff" />
      </g>

      {/* Gravity arrows */}
      <path d="M50 45 L50 55 L45 50 M50 55 L55 50" stroke="#ff6b00" strokeWidth="2" fill="none" />
      <path d="M50 55 L50 45 L45 50 M50 45 L55 50" stroke="#00c8ff" strokeWidth="2" fill="none" transform="translate(0, -10)">
        <animate attributeName="opacity" values="1;0.3;1" dur="1s" repeatCount="indefinite" />
      </path>

      {/* Character on floor */}
      <circle cx="25" cy="68" r="6" fill="#ff6b00" />
      <rect x="22" y="60" width="6" height="8" rx="2" fill="#ff6b00" />
    </svg>
  );
}

function ClickMasterIllustration() {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-lg">
      {/* Multiple target circles */}
      <circle cx="25" cy="30" r="10" fill="#ef4444" stroke="#b91c1c" strokeWidth="2" />
      <circle cx="25" cy="30" r="4" fill="#fff" />

      <circle cx="70" cy="25" r="8" fill="#22c55e" stroke="#16a34a" strokeWidth="2" />
      <circle cx="70" cy="25" r="3" fill="#fff" />

      <circle cx="50" cy="55" r="12" fill="#3b82f6" stroke="#2563eb" strokeWidth="2">
        <animate attributeName="r" values="12;14;12" dur="0.5s" repeatCount="indefinite" />
      </circle>
      <circle cx="50" cy="55" r="5" fill="#fff" />

      <circle cx="20" cy="70" r="7" fill="#f59e0b" stroke="#d97706" strokeWidth="2" />
      <circle cx="20" cy="70" r="2.5" fill="#fff" />

      <circle cx="80" cy="65" r="9" fill="#8b5cf6" stroke="#7c3aed" strokeWidth="2" />
      <circle cx="80" cy="65" r="3.5" fill="#fff" />

      {/* Cursor */}
      <path d="M55 50 L65 60 L60 62 L65 72 L62 73 L57 63 L52 66 Z" fill="#fff" stroke="#1a1a1a" strokeWidth="1" />

      {/* Score */}
      <text x="85" y="15" fontSize="10" fill="#fff" fontWeight="bold">32</text>
    </svg>
  );
}

function TetrisDuelIllustration() {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-lg">
      {/* Tetris well outline */}
      <rect x="20" y="10" width="60" height="80" rx="2" fill="none" stroke="#334155" strokeWidth="2" />

      {/* Placed blocks */}
      {/* Bottom row */}
      <rect x="22" y="78" width="10" height="10" fill="#22c55e" stroke="#16a34a" strokeWidth="1" />
      <rect x="32" y="78" width="10" height="10" fill="#22c55e" stroke="#16a34a" strokeWidth="1" />
      <rect x="42" y="78" width="10" height="10" fill="#3b82f6" stroke="#2563eb" strokeWidth="1" />
      <rect x="52" y="78" width="10" height="10" fill="#3b82f6" stroke="#2563eb" strokeWidth="1" />
      <rect x="62" y="78" width="10" height="10" fill="#f59e0b" stroke="#d97706" strokeWidth="1" />

      {/* Second row */}
      <rect x="22" y="68" width="10" height="10" fill="#ef4444" stroke="#b91c1c" strokeWidth="1" />
      <rect x="42" y="68" width="10" height="10" fill="#3b82f6" stroke="#2563eb" strokeWidth="1" />
      <rect x="52" y="68" width="10" height="10" fill="#8b5cf6" stroke="#7c3aed" strokeWidth="1" />

      {/* Third row */}
      <rect x="22" y="58" width="10" height="10" fill="#ef4444" stroke="#b91c1c" strokeWidth="1" />
      <rect x="32" y="58" width="10" height="10" fill="#ef4444" stroke="#b91c1c" strokeWidth="1" />

      {/* Falling T-piece */}
      <g>
        <rect x="42" y="25" width="10" height="10" fill="#ec4899" stroke="#db2777" strokeWidth="1" />
        <rect x="32" y="35" width="10" height="10" fill="#ec4899" stroke="#db2777" strokeWidth="1" />
        <rect x="42" y="35" width="10" height="10" fill="#ec4899" stroke="#db2777" strokeWidth="1" />
        <rect x="52" y="35" width="10" height="10" fill="#ec4899" stroke="#db2777" strokeWidth="1" />
        <animateTransform attributeName="transform" type="translate" values="0,0;0,15;0,0" dur="1.5s" repeatCount="indefinite" />
      </g>

      {/* Next piece preview */}
      <text x="88" y="18" fontSize="6" fill="#8aa4c0">NEXT</text>
      <rect x="85" y="22" width="6" height="6" fill="#06b6d4" />
      <rect x="85" y="28" width="6" height="6" fill="#06b6d4" />
      <rect x="85" y="34" width="6" height="6" fill="#06b6d4" />
      <rect x="85" y="40" width="6" height="6" fill="#06b6d4" />
    </svg>
  );
}

function ReactionTimeIllustration() {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-lg">
      {/* Clock circle */}
      <circle cx="50" cy="50" r="35" fill="none" stroke="#fff" strokeWidth="3" strokeOpacity="0.3" />
      <circle cx="50" cy="50" r="35" fill="none" stroke="#22c55e" strokeWidth="3" strokeDasharray="220" strokeDashoffset="55" strokeLinecap="round" />
      {/* Clock hands */}
      <line x1="50" y1="50" x2="50" y2="25" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      <line x1="50" y1="50" x2="65" y2="45" stroke="#dc2626" strokeWidth="2" strokeLinecap="round" />
      {/* Center dot */}
      <circle cx="50" cy="50" r="3" fill="#fff" />
      {/* Lightning bolt for speed */}
      <polygon points="72,20 65,38 72,38 62,55 70,38 63,38" fill="#fbbf24" fillOpacity="0.8" />
    </svg>
  );
}

function ColorMatchIllustration() {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-lg">
      {/* Overlapping colored circles */}
      <circle cx="38" cy="40" r="20" fill="#ef4444" fillOpacity="0.85" />
      <circle cx="62" cy="40" r="20" fill="#3b82f6" fillOpacity="0.85" />
      <circle cx="38" cy="62" r="20" fill="#22c55e" fillOpacity="0.85" />
      <circle cx="62" cy="62" r="20" fill="#eab308" fillOpacity="0.85" />
      {/* Text in center — word in different color */}
      <text x="50" y="55" textAnchor="middle" fontSize="14" fill="#3b82f6" fontWeight="bold">RED</text>
    </svg>
  );
}

function TicTacToeIllustration() {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-lg">
      {/* Grid lines */}
      <line x1="37" y1="15" x2="37" y2="85" stroke="#fff" strokeWidth="3" strokeOpacity="0.6" strokeLinecap="round" />
      <line x1="63" y1="15" x2="63" y2="85" stroke="#fff" strokeWidth="3" strokeOpacity="0.6" strokeLinecap="round" />
      <line x1="15" y1="37" x2="85" y2="37" stroke="#fff" strokeWidth="3" strokeOpacity="0.6" strokeLinecap="round" />
      <line x1="15" y1="63" x2="85" y2="63" stroke="#fff" strokeWidth="3" strokeOpacity="0.6" strokeLinecap="round" />
      {/* X marks - cyan */}
      <g stroke="#00c8ff" strokeWidth="4" strokeLinecap="round">
        <line x1="20" y1="20" x2="32" y2="32" />
        <line x1="32" y1="20" x2="20" y2="32" />
      </g>
      <g stroke="#00c8ff" strokeWidth="4" strokeLinecap="round">
        <line x1="68" y1="42" x2="80" y2="58" />
        <line x1="80" y1="42" x2="68" y2="58" />
      </g>
      <g stroke="#00c8ff" strokeWidth="4" strokeLinecap="round">
        <line x1="42" y1="68" x2="58" y2="82" />
        <line x1="58" y1="68" x2="42" y2="82" />
      </g>
      {/* O marks - red */}
      <circle cx="50" cy="26" r="8" fill="none" stroke="#ef4444" strokeWidth="4" />
      <circle cx="26" cy="50" r="8" fill="none" stroke="#ef4444" strokeWidth="4" />
      {/* Winning line glow */}
      <line x1="26" y1="15" x2="26" y2="85" stroke="#22c55e" strokeWidth="3" strokeOpacity="0.5" strokeLinecap="round">
        <animate attributeName="stroke-opacity" values="0.3;0.7;0.3" dur="1.5s" repeatCount="indefinite" />
      </line>
    </svg>
  );
}

function TargetTapIllustration() {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-lg">
      {/* Crosshair */}
      <circle cx="50" cy="50" r="30" fill="none" stroke="#f59e0b" strokeWidth="2" strokeOpacity="0.6" />
      <circle cx="50" cy="50" r="20" fill="none" stroke="#f59e0b" strokeWidth="2" strokeOpacity="0.8" />
      <circle cx="50" cy="50" r="10" fill="#f59e0b" fillOpacity="0.3" stroke="#f59e0b" strokeWidth="2" />
      <circle cx="50" cy="50" r="3" fill="#f59e0b" />
      {/* Crosshair lines */}
      <line x1="50" y1="15" x2="50" y2="35" stroke="#f59e0b" strokeWidth="2" strokeOpacity="0.5" />
      <line x1="50" y1="65" x2="50" y2="85" stroke="#f59e0b" strokeWidth="2" strokeOpacity="0.5" />
      <line x1="15" y1="50" x2="35" y2="50" stroke="#f59e0b" strokeWidth="2" strokeOpacity="0.5" />
      <line x1="65" y1="50" x2="85" y2="50" stroke="#f59e0b" strokeWidth="2" strokeOpacity="0.5" />
      {/* Small scattered targets */}
      <circle cx="22" cy="25" r="6" fill="#00c8ff" fillOpacity="0.7">
        <animate attributeName="r" values="6;4;6" dur="1.5s" repeatCount="indefinite" />
      </circle>
      <circle cx="78" cy="30" r="8" fill="#22c55e" fillOpacity="0.7">
        <animate attributeName="r" values="8;6;8" dur="2s" repeatCount="indefinite" />
      </circle>
      <circle cx="75" cy="75" r="5" fill="#ef4444" fillOpacity="0.7">
        <animate attributeName="r" values="5;3;5" dur="1.2s" repeatCount="indefinite" />
      </circle>
      {/* +3 text */}
      <text x="22" y="18" textAnchor="middle" fontSize="8" fill="#22c55e" fontWeight="bold">+3</text>
    </svg>
  );
}

function TugOfWarIllustration() {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-lg">
      {/* Rope */}
      <line x1="10" y1="50" x2="90" y2="50" stroke="#a3826a" strokeWidth="4" strokeLinecap="round" />
      {/* Rope knot center */}
      <circle cx="50" cy="50" r="5" fill="#d4a574" stroke="#a3826a" strokeWidth="2">
        <animate attributeName="cx" values="50;45;55;50" dur="2s" repeatCount="indefinite" />
      </circle>
      {/* Left player (cyan) */}
      <g>
        <circle cx="20" cy="40" r="7" fill="#00c8ff" fillOpacity="0.9" />
        <line x1="20" y1="47" x2="20" y2="62" stroke="#00c8ff" strokeWidth="3" strokeLinecap="round" />
        <line x1="20" y1="50" x2="30" y2="50" stroke="#00c8ff" strokeWidth="2" strokeLinecap="round" />
        <line x1="20" y1="62" x2="15" y2="75" stroke="#00c8ff" strokeWidth="2" strokeLinecap="round" />
        <line x1="20" y1="62" x2="25" y2="75" stroke="#00c8ff" strokeWidth="2" strokeLinecap="round" />
      </g>
      {/* Right player (red) */}
      <g>
        <circle cx="80" cy="40" r="7" fill="#ef4444" fillOpacity="0.9" />
        <line x1="80" y1="47" x2="80" y2="62" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" />
        <line x1="80" y1="50" x2="70" y2="50" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" />
        <line x1="80" y1="62" x2="75" y2="75" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" />
        <line x1="80" y1="62" x2="85" y2="75" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" />
      </g>
      {/* Pull arrows */}
      <polygon points="5,50 12,45 12,55" fill="#00c8ff" fillOpacity="0.6">
        <animate attributeName="opacity" values="0.3;0.8;0.3" dur="1s" repeatCount="indefinite" />
      </polygon>
      <polygon points="95,50 88,45 88,55" fill="#ef4444" fillOpacity="0.6">
        <animate attributeName="opacity" values="0.3;0.8;0.3" dur="1s" repeatCount="indefinite" begin="0.5s" />
      </polygon>
      {/* VS text */}
      <text x="50" y="25" textAnchor="middle" fontSize="12" fill="#fff" fontWeight="bold" fillOpacity="0.7">VS</text>
    </svg>
  );
}

function DefaultIllustration() {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full">
      <circle cx="50" cy="50" r="30" fill="none" stroke="#fff" strokeWidth="3" strokeOpacity="0.3" />
      <text x="50" y="58" textAnchor="middle" fontSize="28" fill="#fff" fillOpacity="0.4" fontWeight="bold">?</text>
    </svg>
  );
}
