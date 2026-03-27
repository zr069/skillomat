"use client";

import { useState, useEffect, useRef, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { GameLayout } from "@/components/games/game-layout";
import { useAuth } from "@/context/auth-context";
import { useLang } from "@/context/language-context";
import { submitScore, getLeaderboard } from "@/lib/tournament-api";
import type { LeaderboardEntry } from "@/lib/tournament-api";

// ── Word Pool (~200 common English words, 3-8 letters) ──────────────────────
const WORD_POOL = [
  "the", "quick", "brown", "fox", "jumps", "over", "lazy", "dog", "every",
  "morning", "she", "walks", "through", "garden", "looking", "flowers", "that",
  "bloom", "spring", "with", "bright", "colors", "under", "warm", "sun",
  "they", "have", "been", "working", "hard", "all", "day", "long", "before",
  "sunset", "came", "around", "corner", "into", "view", "from", "hill",
  "above", "city", "lights", "began", "flicker", "one", "after", "another",
  "until", "whole", "sky", "was", "filled", "stars", "and", "moon", "rose",
  "slowly", "behind", "dark", "clouds", "which", "moved", "across", "night",
  "like", "gentle", "waves", "ocean", "water", "cold", "deep", "blue",
  "green", "forest", "trees", "tall", "strong", "roots", "grow", "beneath",
  "ground", "where", "small", "animals", "live", "their", "homes", "built",
  "leaves", "sticks", "stones", "found", "nearby", "river", "flows",
  "down", "side", "making", "sounds", "music", "playing", "soft",
  "melody", "birds", "sing", "along", "each", "note", "perfect", "harmony",
  "nature", "beauty", "simple", "pure", "joy", "peace", "calm", "still",
  "moment", "time", "passes", "when", "you", "are", "happy",
  "smile", "laugh", "share", "stories", "friends", "family", "love", "care",
  "about", "world", "people", "places", "things", "ideas", "dreams", "hope",
  "future", "path", "leads", "forward", "step", "taken", "courage",
  "heart", "mind", "soul", "body", "energy", "power", "light", "shadow",
  "between", "silence", "voice", "speaks", "truth", "wisdom", "learned",
  "books", "pages", "words", "written", "ink", "paper", "table", "chair",
  "window", "door", "room", "house", "street", "town", "bridge", "road",
  "travel", "begin", "end", "start", "finish", "run", "walk",
  "jump", "climb", "swim", "fly", "dance", "play", "work", "rest", "sleep",
  "wake", "eat", "drink", "cook", "clean", "build", "create", "think",
  "plan", "goal", "reach", "try", "best", "effort", "result", "change",
  "open", "close", "help", "give", "take", "find", "keep", "hold",
  "turn", "move", "stand", "fall", "rise", "grow", "show", "tell",
];

const GAME_DURATION = 60;
const WORDS_PER_GAME_MIN = 50;
const WORDS_PER_GAME_MAX = 80;
const BEST_WPM_KEY = "type-duel-best-wpm";

function generateWords(): string[] {
  const count =
    WORDS_PER_GAME_MIN +
    Math.floor(Math.random() * (WORDS_PER_GAME_MAX - WORDS_PER_GAME_MIN + 1));
  const result: string[] = [];
  for (let i = 0; i < count; i++) {
    result.push(WORD_POOL[Math.floor(Math.random() * WORD_POOL.length)]);
  }
  return result;
}

// ── Confetti (CSS-only, ~30 particles) ──────────────────────────────────────
function Confetti() {
  const colors = ["#00c8ff", "#22c55e", "#ffd700", "#ef4444", "#8b5cf6"];
  const particles = Array.from({ length: 30 }, (_, i) => ({
    id: i,
    color: colors[i % colors.length],
    left: Math.random() * 100,
    delay: Math.random() * 2,
    size: 6 + Math.random() * 6,
    drift: (Math.random() - 0.5) * 200,
  }));

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 9999,
        overflow: "hidden",
      }}
    >
      <style>{`
        @keyframes tdConfettiFall {
          0% { transform: translateY(-20px) translateX(0) rotate(0deg); opacity: 1; }
          100% { transform: translateY(100vh) translateX(var(--td-drift)) rotate(720deg); opacity: 0; }
        }
      `}</style>
      {particles.map((p) => (
        <div
          key={p.id}
          style={{
            position: "absolute",
            top: "-10px",
            left: `${p.left}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            background: p.color,
            borderRadius: p.id % 3 === 0 ? "50%" : "2px",
            animation: `tdConfettiFall 3s ease-in ${p.delay}s forwards`,
            // custom property for drift
            ...({ "--td-drift": `${p.drift}px` } as React.CSSProperties),
          }}
        />
      ))}
    </div>
  );
}

// ── Main Game Component ─────────────────────────────────────────────────────
interface TypeDuelContentProps {
  mode?: "demo" | "real";
  selectedBet?: number;
  setSelectedBet?: (bet: number) => void;
  matchState?: string;
  matchWords?: string[] | null;
  sendWordCompleted?: (word: string, index: number) => void;
  startSearch?: (wager: number) => void;
  cancelSearch?: () => void;
  onGameEnd?: (won: boolean) => void;
  lang?: string;
  user?: { username: string; balance: number } | null;
  opponentName?: string;
  opponentProgress?: { wordsCompleted: number; wpm: number };
  gameEndData?: { winner: string; your_score: number; opponent_score: number; your_wpm: number; opponent_wpm: number; winnings: string } | null;
}

function TypeDuelContent(props: TypeDuelContentProps) {
  const { mode: gameMode, matchState, matchWords, sendWordCompleted, startSearch, cancelSearch, opponentName, opponentProgress, gameEndData } = props;
  const searchParams = useSearchParams();
  const tournamentId = searchParams.get("tournament");
  const { user } = useAuth();
  const { lang } = useLang();

  const [gameState, setGameState] = useState<"ready" | "playing" | "ended">("ready");
  const [words, setWords] = useState<string[]>(() => generateWords());
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [typedChars, setTypedChars] = useState("");
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [correctChars, setCorrectChars] = useState(0);
  const [wrongChars, setWrongChars] = useState(0);
  const [wordsCompleted, setWordsCompleted] = useState(0);
  const [liveWpm, setLiveWpm] = useState(0);
  const [finalWpm, setFinalWpm] = useState(0);
  const [isNewBest, setIsNewBest] = useState(false);
  const [pvpWager, setPvpWager] = useState(5);
  const [pvpCountdown, setPvpCountdown] = useState(5);
  const [scoreSubmitted, setScoreSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [userRank, setUserRank] = useState<number | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const wpmTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef(0);
  const correctCharsRef = useRef(0);
  const wordDisplayRef = useRef<HTMLDivElement>(null);
  const activeWordRef = useRef<HTMLSpanElement>(null);

  // Keep ref in sync
  useEffect(() => {
    correctCharsRef.current = correctChars;
  }, [correctChars]);

  // ── PvP countdown ──────────────────────────────────────────────────────
  useEffect(() => {
    if (matchState === "countdown") {
      setPvpCountdown(5);
      const interval = setInterval(() => {
        setPvpCountdown(prev => {
          if (prev <= 1) { clearInterval(interval); return 0; }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [matchState]);

  // ── Auto-start when PvP match begins ────────────────────────────────────
  const matchStateRef = useRef(matchState);
  useEffect(() => {
    const prev = matchStateRef.current;
    matchStateRef.current = matchState;
    if (matchState === "playing" && prev !== "playing" && gameMode === "real" && matchWords) {
      // PvP match started — use server words and auto-start
      setWords(matchWords);
      setCurrentWordIndex(0);
      setTypedChars("");
      setTimeLeft(GAME_DURATION);
      setCorrectChars(0);
      setWrongChars(0);
      setWordsCompleted(0);
      setLiveWpm(0);
      setFinalWpm(0);
      setIsNewBest(false);
      correctCharsRef.current = 0;
      startTimeRef.current = Date.now();
      setGameState("playing");
      setTimeout(() => inputRef.current?.focus(), 100);

      // Start local display timer (server timer is authoritative)
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) return 0;
          return prev - 1;
        });
      }, 1000);

      if (wpmTimerRef.current) clearInterval(wpmTimerRef.current);
      wpmTimerRef.current = setInterval(() => {
        const elapsed = (Date.now() - startTimeRef.current) / 60000;
        if (elapsed > 0) {
          setLiveWpm(Math.round((correctCharsRef.current / 5) / elapsed));
        }
      }, 1000);
    }

    // PvP game ended by server
    if (matchState === "ended" && prev === "playing" && gameMode === "real") {
      if (timerRef.current) clearInterval(timerRef.current);
      if (wpmTimerRef.current) clearInterval(wpmTimerRef.current);
      setGameState("ended");
    }
  }, [matchState, matchWords, gameMode]);

  // ── Start Game (demo/solo) ─────────────────────────────────────────────
  const startGame = useCallback(() => {
    const newWords = generateWords();
    setWords(newWords);
    setCurrentWordIndex(0);
    setTypedChars("");
    setTimeLeft(GAME_DURATION);
    setCorrectChars(0);
    setWrongChars(0);
    setWordsCompleted(0);
    setLiveWpm(0);
    setFinalWpm(0);
    setIsNewBest(false);
    setScoreSubmitted(false);
    setSubmitError("");
    setLeaderboard([]);
    setUserRank(null);
    correctCharsRef.current = 0;
    startTimeRef.current = Date.now();
    setGameState("playing");

    setTimeout(() => inputRef.current?.focus(), 50);

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) return 0;
        return prev - 1;
      });
    }, 1000);

    wpmTimerRef.current = setInterval(() => {
      const elapsed = (Date.now() - startTimeRef.current) / 60000;
      if (elapsed > 0) {
        setLiveWpm(Math.round((correctCharsRef.current / 5) / elapsed));
      }
    }, 1000);
  }, []);

  // ── End Game ────────────────────────────────────────────────────────────
  const endGame = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (wpmTimerRef.current) {
      clearInterval(wpmTimerRef.current);
      wpmTimerRef.current = null;
    }

    const elapsed = (Date.now() - startTimeRef.current) / 60000;
    const wpm = elapsed > 0 ? Math.round((correctCharsRef.current / 5) / elapsed) : 0;
    setFinalWpm(wpm);
    setGameState("ended");

    // Personal best check
    try {
      const prevBest = parseInt(localStorage.getItem(BEST_WPM_KEY) || "0", 10);
      if (wpm > prevBest) {
        localStorage.setItem(BEST_WPM_KEY, String(wpm));
        setIsNewBest(true);
      }
    } catch {
      // localStorage might be unavailable
    }

    // Tournament submission
    if (tournamentId && user) {
      submitScore(tournamentId, wpm, "wpm")
        .then(() => {
          setScoreSubmitted(true);
          return getLeaderboard(tournamentId);
        })
        .then((lb) => {
          setLeaderboard(lb);
          const myEntry = lb.find((e) => e.user_id === user.id);
          if (myEntry) setUserRank(myEntry.rank);
        })
        .catch((err) => {
          setSubmitError(
            err instanceof Error ? err.message : "Failed to submit score"
          );
        });
    }
  }, [tournamentId, user]);

  // End when timer hits 0
  useEffect(() => {
    if (gameState === "playing" && timeLeft === 0) {
      endGame();
    }
  }, [timeLeft, gameState, endGame]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (wpmTimerRef.current) clearInterval(wpmTimerRef.current);
    };
  }, []);

  // Scroll active word into view within the container (not the page)
  useEffect(() => {
    if (gameState === "playing" && wordDisplayRef.current && activeWordRef.current) {
      const container = wordDisplayRef.current;
      const el = activeWordRef.current;
      const elTop = el.offsetTop - container.offsetTop;
      const elHeight = el.offsetHeight;
      const containerHeight = container.clientHeight;
      const scrollTarget = elTop - containerHeight / 2 + elHeight / 2;
      container.scrollTop = Math.max(0, scrollTarget);
    }
  }, [currentWordIndex, gameState]);

  // ── Input Handlers ────────────────────────────────────────────────────
  const handleInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (gameState !== "playing") return;
      setTypedChars(e.target.value);
    },
    [gameState]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (gameState !== "playing") return;
      if (e.key === " ") {
        e.preventDefault();
        if (typedChars.length === 0) return;

        const currentWord = words[currentWordIndex];
        const isExact = typedChars === currentWord;

        if (isExact) {
          const added = currentWord.length + 1;
          setCorrectChars((p) => p + added);
          correctCharsRef.current += added;
        } else {
          let correct = 0;
          let wrong = 0;
          const maxLen = Math.max(typedChars.length, currentWord.length);
          for (let i = 0; i < maxLen; i++) {
            if (
              i < typedChars.length &&
              i < currentWord.length &&
              typedChars[i] === currentWord[i]
            ) {
              correct++;
            } else {
              wrong++;
            }
          }
          setCorrectChars((p) => p + correct);
          correctCharsRef.current += correct;
          setWrongChars((p) => p + wrong);
        }

        setWordsCompleted((p) => p + 1);
        setTypedChars("");

        // Send to server in PvP mode
        if (gameMode === "real" && sendWordCompleted) {
          sendWordCompleted(words[currentWordIndex], currentWordIndex);
        }

        if (currentWordIndex + 1 < words.length) {
          setCurrentWordIndex((p) => p + 1);
        } else {
          endGame();
        }
      }
    },
    [gameState, words, currentWordIndex, typedChars, endGame, gameMode, sendWordCompleted]
  );

  // ── Accuracy ──────────────────────────────────────────────────────────
  const totalAttempted = correctChars + wrongChars;
  const accuracy =
    totalAttempted > 0 ? Math.round((correctChars / totalAttempted) * 100) : 100;

  // ── READY STATE ───────────────────────────────────────────────────────
  // Echtgeld mode — wager selection + matchmaking in main window
  if (gameMode === "real" && gameState === "ready") {
    const wagerOptions = [1, 2, 5, 10, 25, 50];
    const potentialWin = (pvpWager * 2 * 0.95).toFixed(2);
    const fee = (pvpWager * 2 * 0.05).toFixed(2);

    // Searching state
    if (matchState === "searching") {
      return (
        <div style={{ width: "100%", padding: "40px 20px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "380px" }}>
          <style>{`
            @keyframes duelPulse { 0% { transform: scale(0.5); opacity: 1; } 100% { transform: scale(1.5); opacity: 0; } }
            @keyframes duelRadar { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
          `}</style>
          {/* Radar animation */}
          <div style={{ position: "relative", width: "120px", height: "120px", margin: "0 auto 32px" }}>
            {[0, 1, 2].map((i) => (
              <div key={i} style={{ position: "absolute", inset: 0, border: "2px solid #00c8ff", borderRadius: "50%", animation: `duelPulse 2s ease-in-out ${i * 0.6}s infinite` }} />
            ))}
            <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", width: "16px", height: "16px", background: "#00c8ff", borderRadius: "50%", boxShadow: "0 0 20px rgba(0,200,255,0.5)" }} />
            <div style={{ position: "absolute", inset: 0, animation: "duelRadar 2s linear infinite" }}>
              <div style={{ position: "absolute", top: "50%", left: "50%", width: "50%", height: "2px", background: "linear-gradient(to right, #00c8ff, transparent)", transformOrigin: "left center" }} />
            </div>
          </div>
          <p style={{ fontSize: "20px", color: "#fff", fontWeight: 800, marginBottom: "8px", fontFamily: "var(--font-barlow-condensed)" }}>
            {lang === "de" ? "Suche nach Gegner..." : "Searching for opponent..."}
          </p>
          <p style={{ fontSize: "14px", color: "#6b8aaa", marginBottom: "24px" }}>
            {lang === "de" ? `Einsatz: ${pvpWager.toFixed(2)}€` : `Wager: ${pvpWager.toFixed(2)}€`}
          </p>
          <button
            onClick={() => { if (cancelSearch) cancelSearch(); }}
            style={{ padding: "10px 28px", borderRadius: "10px", fontSize: "13px", fontWeight: 600, background: "transparent", border: "1px solid #1e3a5f", color: "#6b8aaa", cursor: "pointer" }}
          >
            {lang === "de" ? "Abbrechen" : "Cancel"}
          </button>
        </div>
      );
    }

    // Countdown state — big animated numbers
    if (matchState === "countdown") {
      return (
        <div style={{ width: "100%", padding: "40px 20px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "380px" }}>
          <style>{`@keyframes countPop { 0% { transform: scale(0.5); opacity: 0; } 50% { transform: scale(1.2); } 100% { transform: scale(1); opacity: 1; } }`}</style>
          <p style={{ fontSize: "14px", color: "#00c8ff", fontWeight: 600, textTransform: "uppercase", letterSpacing: "2px", marginBottom: "8px" }}>
            {lang === "de" ? "Gegner gefunden" : "Opponent found"}
          </p>
          <p style={{ fontSize: "18px", color: "#fff", fontWeight: 700, marginBottom: "24px" }}>
            vs. <span style={{ color: "#ef4444" }}>{opponentName || "???"}</span>
          </p>
          <div style={{ fontSize: "80px", fontWeight: 900, color: "#ef4444", fontFamily: "var(--font-barlow-condensed)", animation: "countPop 0.5s ease-out", textShadow: "0 0 40px rgba(239,68,68,0.4)" }}>
            {pvpCountdown > 0 ? pvpCountdown : "GO!"}
          </div>
          <p style={{ fontSize: "14px", color: "#6b8aaa", marginTop: "16px" }}>
            {lang === "de" ? "Schreib so schnell du kannst!" : "Type as fast as you can!"}
          </p>
        </div>
      );
    }

    // Wager selection (idle state)
    return (
      <div style={{ width: "100%", padding: "40px 20px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "380px" }}>
        <div style={{ maxWidth: "400px", width: "100%" }}>
          <h2 style={{ fontSize: "24px", fontWeight: 900, color: "#fff", fontFamily: "var(--font-barlow-condensed)", textAlign: "center", marginBottom: "8px" }}>
            {lang === "de" ? "1 vs. 1 Duell" : "1 vs. 1 Duel"}
          </h2>
          <p style={{ fontSize: "13px", color: "#6b8aaa", textAlign: "center", marginBottom: "28px" }}>
            {lang === "de" ? "Wähle deinen Einsatz und finde einen Gegner." : "Choose your wager and find an opponent."}
          </p>

          {/* Wager buttons */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "8px", marginBottom: "24px" }}>
            {wagerOptions.map((w) => (
              <button
                key={w}
                onClick={() => setPvpWager(w)}
                style={{
                  padding: "14px", borderRadius: "12px", fontSize: "16px", fontWeight: 700,
                  border: pvpWager === w ? "2px solid #00c8ff" : "1px solid #1e3a5f",
                  background: pvpWager === w ? "rgba(0,200,255,0.1)" : "transparent",
                  color: pvpWager === w ? "#00c8ff" : "#fff",
                  cursor: "pointer", transition: "all 0.15s",
                }}
              >
                {w}€
              </button>
            ))}
          </div>

          {/* Info */}
          <div style={{ background: "#111827", borderRadius: "12px", padding: "16px 20px", marginBottom: "20px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
              <span style={{ fontSize: "13px", color: "#6b8aaa" }}>{lang === "de" ? "Einsatz" : "Wager"}</span>
              <span style={{ fontSize: "14px", fontWeight: 700, color: "#fff" }}>{pvpWager.toFixed(2)}€</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
              <span style={{ fontSize: "13px", color: "#6b8aaa" }}>{lang === "de" ? "Gebühr (5%)" : "Fee (5%)"}</span>
              <span style={{ fontSize: "13px", color: "#ef4444" }}>-{fee}€</span>
            </div>
            <div style={{ height: "1px", background: "#1e3a5f", margin: "8px 0" }} />
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ fontSize: "13px", color: "#6b8aaa", fontWeight: 600 }}>{lang === "de" ? "Möglicher Gewinn" : "Potential Win"}</span>
              <span style={{ fontSize: "18px", fontWeight: 900, color: "#22c55e", fontFamily: "var(--font-barlow-condensed)" }}>{potentialWin}€</span>
            </div>
          </div>

          {/* Balance */}
          {user && (
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", padding: "12px 16px", background: "rgba(0,200,255,0.05)", border: "1px solid rgba(0,200,255,0.1)", borderRadius: "10px" }}>
              <span style={{ fontSize: "12px", color: "#6b8aaa" }}>{lang === "de" ? "Guthaben" : "Balance"}</span>
              <span style={{ fontSize: "15px", fontWeight: 700, color: "#00c8ff" }}>{user.balance.toFixed(2)}€</span>
            </div>
          )}

          {/* Search button */}
          <button
            onClick={() => {
              if (startSearch) startSearch(pvpWager);
            }}
            style={{
              width: "100%", padding: "16px", borderRadius: "14px", fontSize: "16px", fontWeight: 700,
              background: "linear-gradient(135deg, #0088ff, #00c8ff)", color: "#fff", border: "none",
              cursor: "pointer", boxShadow: "0 8px 24px rgba(0,136,255,0.3)", letterSpacing: "0.5px",
            }}
          >
            {lang === "de" ? "GEGNER SUCHEN" : "FIND OPPONENT"}
          </button>
        </div>
      </div>
    );
  }

  if (gameState === "ready") {
    return (
      <div
        style={{
          width: "100%",
          padding: "20px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "380px",
        }}
      >
        <div style={{ textAlign: "center", maxWidth: "440px" }}>
          <svg
            width="48"
            height="48"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#00c8ff"
            strokeWidth="1.5"
            style={{ marginBottom: "16px" }}
          >
            <path d="M12 6v6l4 2" strokeLinecap="round" />
            <circle cx="12" cy="12" r="10" />
          </svg>
          <h2
            style={{
              fontSize: "28px",
              fontWeight: 900,
              color: "#fff",
              fontFamily: "var(--font-barlow-condensed)",
              marginBottom: "12px",
            }}
          >
            TYPE DUEL
          </h2>
          <p
            style={{
              fontSize: "14px",
              color: "#6b8aaa",
              lineHeight: 1.7,
              marginBottom: "8px",
            }}
          >
            Type as many words as you can in 60 seconds.
          </p>
          <p
            style={{
              fontSize: "13px",
              color: "#4a6a8a",
              lineHeight: 1.6,
              marginBottom: "24px",
            }}
          >
            Words appear on screen. Type each word and press Space to advance.
            Your WPM score is calculated from correct characters typed.
          </p>
          {tournamentId && (
            <div
              style={{
                background: "rgba(0,200,255,0.08)",
                border: "1px solid rgba(0,200,255,0.2)",
                borderRadius: "10px",
                padding: "10px 16px",
                marginBottom: "20px",
                fontSize: "13px",
                color: "#00c8ff",
              }}
            >
              Tournament Mode — your score will be submitted
            </div>
          )}
          <button
            onClick={startGame}
            style={{
              padding: "16px 48px",
              background: "#00c8ff",
              color: "#000",
              border: "none",
              borderRadius: "14px",
              fontSize: "18px",
              fontWeight: 800,
              cursor: "pointer",
              letterSpacing: "2px",
              fontFamily: "var(--font-barlow-condensed)",
              transition: "transform 0.1s",
            }}
            onMouseDown={(e) => {
              e.currentTarget.style.transform = "scale(0.96)";
            }}
            onMouseUp={(e) => {
              e.currentTarget.style.transform = "scale(1)";
            }}
          >
            START
          </button>
        </div>
      </div>
    );
  }

  // ── PLAYING STATE ─────────────────────────────────────────────────────
  if (gameState === "playing") {
    return (
      <div
        style={{
          width: "100%",
          padding: "16px 20px",
          display: "flex",
          flexDirection: "column",
          gap: "12px",
        }}
      >
        {/* Top bar */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div style={{ textAlign: "center" }}>
            <div
              style={{
                fontSize: "11px",
                color: "#6b8aaa",
                textTransform: "uppercase",
                letterSpacing: "1px",
                fontWeight: 600,
              }}
            >
              Time
            </div>
            <div
              style={{
                fontSize: "36px",
                fontWeight: 900,
                fontFamily: "var(--font-barlow-condensed)",
                color: timeLeft <= 10 ? "#ef4444" : "#fff",
                lineHeight: 1,
                transition: "color 0.3s",
              }}
            >
              {timeLeft}
            </div>
          </div>

          <div style={{ display: "flex", gap: "24px" }}>
            <div style={{ textAlign: "center" }}>
              <div
                style={{
                  fontSize: "11px",
                  color: "#6b8aaa",
                  textTransform: "uppercase",
                  letterSpacing: "1px",
                  fontWeight: 600,
                }}
              >
                WPM
              </div>
              <div
                style={{
                  fontSize: "36px",
                  fontWeight: 900,
                  fontFamily: "var(--font-barlow-condensed)",
                  color: "#00c8ff",
                  lineHeight: 1,
                }}
              >
                {liveWpm}
              </div>
            </div>
            <div style={{ textAlign: "center" }}>
              <div
                style={{
                  fontSize: "11px",
                  color: "#6b8aaa",
                  textTransform: "uppercase",
                  letterSpacing: "1px",
                  fontWeight: 600,
                }}
              >
                Words
              </div>
              <div
                style={{
                  fontSize: "36px",
                  fontWeight: 900,
                  fontFamily: "var(--font-barlow-condensed)",
                  color: "#fff",
                  lineHeight: 1,
                }}
              >
                {wordsCompleted}
              </div>
            </div>
          </div>
        </div>

        {/* Word display */}
        <div
          ref={wordDisplayRef}
          style={{
            lineHeight: "2.4",
            fontSize: "18px",
            fontFamily: "'Courier New', Courier, monospace",
            maxHeight: "140px",
            overflow: "hidden",
            padding: "12px 16px",
            background: "rgba(0,0,0,0.3)",
            borderRadius: "12px",
            border: "1px solid #1e3a5f",
            scrollbarWidth: "thin",
            scrollbarColor: "#1e3a5f transparent",
          }}
        >
          {words.map((word, wordIdx) => {
            const isCurrent = wordIdx === currentWordIndex;
            const isCompleted = wordIdx < currentWordIndex;

            if (isCurrent) {
              return (
                <span
                  key={wordIdx}
                  ref={activeWordRef}
                  data-active="true"
                  style={{
                    borderBottom: "2px solid #00c8ff",
                    paddingBottom: "2px",
                    marginRight: "10px",
                    display: "inline-block",
                  }}
                >
                  {word.split("").map((char, ci) => {
                    let color = "#fff";
                    let bg = "transparent";
                    if (ci < typedChars.length) {
                      if (typedChars[ci] === char) {
                        color = "#22c55e";
                      } else {
                        color = "#fff";
                        bg = "rgba(239,68,68,0.4)";
                      }
                    }
                    return (
                      <span
                        key={ci}
                        style={{
                          color,
                          background: bg,
                          borderRadius: "2px",
                        }}
                      >
                        {char}
                      </span>
                    );
                  })}
                  {typedChars.length > word.length && (
                    <span
                      style={{
                        color: "#fff",
                        background: "rgba(239,68,68,0.4)",
                        borderRadius: "2px",
                      }}
                    >
                      {typedChars.slice(word.length)}
                    </span>
                  )}
                </span>
              );
            }

            return (
              <span
                key={wordIdx}
                style={{
                  color: isCompleted ? "#22c55e" : "#6b8aaa",
                  marginRight: "10px",
                  display: "inline-block",
                }}
              >
                {word}
              </span>
            );
          })}
        </div>

        {/* Input */}
        <input
          ref={inputRef}
          type="text"
          value={typedChars}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          autoFocus
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          placeholder="Start typing..."
          style={{
            width: "100%",
            padding: "16px 20px",
            fontSize: "20px",
            fontFamily: "'Courier New', Courier, monospace",
            background: "#111827",
            border: "2px solid #1e3a5f",
            borderRadius: "14px",
            color: "#fff",
            outline: "none",
            boxSizing: "border-box",
            caretColor: "#00c8ff",
          }}
          onFocus={(e) => {
            e.currentTarget.style.borderColor = "#00c8ff";
          }}
          onBlur={(e) => {
            e.currentTarget.style.borderColor = "#1e3a5f";
          }}
        />

        <p
          style={{
            textAlign: "center",
            fontSize: "12px",
            color: "#4a6a8a",
            margin: 0,
          }}
        >
          Press Space after each word
        </p>
      </div>
    );
  }

  // ── PVP ENDED STATE ─────────────────────────────────────────────────────
  if (gameMode === "real" && gameEndData) {
    const won = gameEndData.winner === "win";
    const draw = gameEndData.winner === "draw";
    const winningsFormatted = (parseFloat(gameEndData.winnings || "0") / 100).toFixed(2);
    return (
      <div style={{ width: "100%", padding: "20px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "380px" }}>
        {won && <Confetti />}
        <style>{`@keyframes resultSlide { 0% { transform: translateY(20px); opacity: 0; } 100% { transform: translateY(0); opacity: 1; } }`}</style>
        <div style={{ textAlign: "center", maxWidth: "440px", width: "100%", animation: "resultSlide 0.5s ease-out" }}>
          {/* Result */}
          <p style={{
            fontSize: "42px", fontWeight: 900, fontFamily: "var(--font-barlow-condensed)",
            color: won ? "#22c55e" : draw ? "#6b8aaa" : "#ef4444",
            marginBottom: "8px",
            textShadow: won ? "0 0 30px rgba(34,197,94,0.4)" : draw ? "none" : "0 0 30px rgba(239,68,68,0.4)",
          }}>
            {won ? (lang === "de" ? "GEWONNEN!" : "YOU WIN!") : draw ? (lang === "de" ? "UNENTSCHIEDEN" : "DRAW") : (lang === "de" ? "VERLOREN" : "YOU LOSE")}
          </p>

          {/* Winnings */}
          {won && (
            <p style={{ fontSize: "28px", fontWeight: 900, color: "#22c55e", fontFamily: "var(--font-barlow-condensed)", marginBottom: "20px" }}>
              +{winningsFormatted}€
            </p>
          )}

          {/* VS Card */}
          <div style={{ background: "#111827", border: "1px solid #1e3a5f", borderRadius: "14px", padding: "20px", marginBottom: "24px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ textAlign: "center", flex: 1 }}>
                <p style={{ fontSize: "12px", color: "#6b8aaa", marginBottom: "4px" }}>{lang === "de" ? "Du" : "You"}</p>
                <p style={{ fontSize: "32px", fontWeight: 900, color: "#00c8ff", fontFamily: "var(--font-barlow-condensed)" }}>{Math.round(gameEndData.your_wpm)}</p>
                <p style={{ fontSize: "11px", color: "#4a5a6a" }}>WPM</p>
                <p style={{ fontSize: "14px", fontWeight: 700, color: "#fff", marginTop: "4px" }}>{gameEndData.your_score} {lang === "de" ? "Wörter" : "words"}</p>
              </div>
              <div style={{ fontSize: "20px", fontWeight: 900, color: "#1e3a5f", padding: "0 16px" }}>VS</div>
              <div style={{ textAlign: "center", flex: 1 }}>
                <p style={{ fontSize: "12px", color: "#6b8aaa", marginBottom: "4px" }}>{opponentName}</p>
                <p style={{ fontSize: "32px", fontWeight: 900, color: "#ef4444", fontFamily: "var(--font-barlow-condensed)" }}>{Math.round(gameEndData.opponent_wpm)}</p>
                <p style={{ fontSize: "11px", color: "#4a5a6a" }}>WPM</p>
                <p style={{ fontSize: "14px", fontWeight: 700, color: "#fff", marginTop: "4px" }}>{gameEndData.opponent_score} {lang === "de" ? "Wörter" : "words"}</p>
              </div>
            </div>
          </div>

          {/* Buttons */}
          <div style={{ display: "flex", gap: "10px", justifyContent: "center" }}>
            <a href="/" style={{ padding: "12px 24px", borderRadius: "12px", fontSize: "14px", fontWeight: 700, background: "transparent", border: "1px solid #1e3a5f", color: "#6b8aaa", textDecoration: "none" }}>
              {lang === "de" ? "Zurück" : "Back"}
            </a>
            <button
              onClick={() => { setGameState("ready"); }}
              style={{ padding: "12px 32px", borderRadius: "12px", fontSize: "14px", fontWeight: 700, background: "#00c8ff", color: "#000", border: "none", cursor: "pointer" }}
            >
              {lang === "de" ? "NOCHMAL SPIELEN" : "PLAY AGAIN"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── ENDED STATE (Demo/Solo) ────────────────────────────────────────────
  return (
    <div
      style={{
        width: "100%",
        padding: "20px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "380px",
      }}
    >
      {isNewBest && <Confetti />}
      <div style={{ textAlign: "center", maxWidth: "400px", width: "100%" }}>
        <style>{`
          @keyframes tdWpmReveal {
            0% { transform: scale(0.3); opacity: 0; }
            60% { transform: scale(1.15); }
            100% { transform: scale(1); opacity: 1; }
          }
        `}</style>

        {/* Big WPM */}
        <div style={{ marginBottom: "8px" }}>
          <div
            style={{
              fontSize: "72px",
              fontWeight: 900,
              fontFamily: "var(--font-barlow-condensed)",
              color: "#00c8ff",
              lineHeight: 1,
              animation: "tdWpmReveal 0.6s ease-out",
            }}
          >
            {finalWpm}
          </div>
          <div
            style={{
              fontSize: "18px",
              fontWeight: 700,
              color: "#6b8aaa",
              letterSpacing: "3px",
              textTransform: "uppercase",
            }}
          >
            WPM
          </div>
        </div>

        {/* Personal best badge */}
        {isNewBest && (
          <div
            style={{
              background:
                "linear-gradient(135deg, rgba(255,215,0,0.15), rgba(255,215,0,0.05))",
              border: "1px solid rgba(255,215,0,0.3)",
              borderRadius: "10px",
              padding: "8px 16px",
              marginBottom: "16px",
              fontSize: "14px",
              fontWeight: 700,
              color: "#ffd700",
            }}
          >
            New Personal Best!
          </div>
        )}

        {/* Stats row */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: "24px",
            marginBottom: "20px",
          }}
        >
          <div style={{ textAlign: "center" }}>
            <div
              style={{
                fontSize: "24px",
                fontWeight: 800,
                color: "#fff",
                fontFamily: "var(--font-barlow-condensed)",
              }}
            >
              {accuracy}%
            </div>
            <div style={{ fontSize: "12px", color: "#6b8aaa" }}>Accuracy</div>
          </div>
          <div style={{ width: "1px", background: "#1e3a5f" }} />
          <div style={{ textAlign: "center" }}>
            <div
              style={{
                fontSize: "24px",
                fontWeight: 800,
                color: "#fff",
                fontFamily: "var(--font-barlow-condensed)",
              }}
            >
              {wordsCompleted}
            </div>
            <div style={{ fontSize: "12px", color: "#6b8aaa" }}>Words</div>
          </div>
          <div style={{ width: "1px", background: "#1e3a5f" }} />
          <div style={{ textAlign: "center" }}>
            <div
              style={{
                fontSize: "24px",
                fontWeight: 800,
                color: "#fff",
                fontFamily: "var(--font-barlow-condensed)",
              }}
            >
              {correctChars}
            </div>
            <div style={{ fontSize: "12px", color: "#6b8aaa" }}>Correct</div>
          </div>
        </div>

        {/* Tournament result */}
        {tournamentId && (
          <div style={{ marginBottom: "16px" }}>
            {scoreSubmitted && (
              <div
                style={{
                  background: "rgba(34,197,94,0.1)",
                  border: "1px solid rgba(34,197,94,0.3)",
                  borderRadius: "10px",
                  padding: "12px 16px",
                  marginBottom: "8px",
                }}
              >
                <div
                  style={{
                    fontSize: "14px",
                    fontWeight: 700,
                    color: "#22c55e",
                    marginBottom: "4px",
                  }}
                >
                  Score submitted to tournament!
                </div>
                {userRank !== null && (
                  <div style={{ fontSize: "13px", color: "#6b8aaa" }}>
                    Your rank:{" "}
                    <span style={{ color: "#00c8ff", fontWeight: 700 }}>
                      #{userRank}
                    </span>
                  </div>
                )}
              </div>
            )}
            {submitError && (
              <div
                style={{
                  background: "rgba(239,68,68,0.1)",
                  border: "1px solid rgba(239,68,68,0.3)",
                  borderRadius: "10px",
                  padding: "10px 16px",
                  fontSize: "13px",
                  color: "#ef4444",
                  marginBottom: "8px",
                }}
              >
                {submitError}
              </div>
            )}
            {leaderboard.length > 0 && (
              <div
                style={{
                  background: "rgba(0,0,0,0.3)",
                  borderRadius: "10px",
                  border: "1px solid #1e3a5f",
                  padding: "12px",
                  marginBottom: "8px",
                  maxHeight: "160px",
                  overflowY: "auto",
                }}
              >
                <div
                  style={{
                    fontSize: "11px",
                    color: "#6b8aaa",
                    textTransform: "uppercase",
                    letterSpacing: "1px",
                    marginBottom: "8px",
                    fontWeight: 600,
                  }}
                >
                  Leaderboard
                </div>
                {leaderboard.slice(0, 10).map((entry) => (
                  <div
                    key={entry.user_id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      padding: "4px 0",
                      fontSize: "13px",
                      color:
                        entry.user_id === user?.id ? "#00c8ff" : "#8aa4c0",
                      fontWeight: entry.user_id === user?.id ? 700 : 400,
                    }}
                  >
                    <span>
                      #{entry.rank} {entry.username}
                    </span>
                    <span>{entry.best_score} WPM</span>
                  </div>
                ))}
              </div>
            )}
            <a
              href="/turniere"
              style={{
                fontSize: "13px",
                color: "#00c8ff",
                textDecoration: "underline",
              }}
            >
              View Tournament
            </a>
          </div>
        )}

        {!tournamentId && (
          <div
            style={{
              fontSize: "13px",
              color: "#4a6a8a",
              marginBottom: "16px",
            }}
          >
            Practice Mode — join a tournament to compete!
          </div>
        )}

        <button
          onClick={startGame}
          style={{
            padding: "14px 40px",
            background: "#00c8ff",
            color: "#000",
            border: "none",
            borderRadius: "14px",
            fontSize: "16px",
            fontWeight: 800,
            cursor: "pointer",
            letterSpacing: "1px",
            fontFamily: "var(--font-barlow-condensed)",
            transition: "transform 0.1s",
          }}
          onMouseDown={(e) => {
            e.currentTarget.style.transform = "scale(0.96)";
          }}
          onMouseUp={(e) => {
            e.currentTarget.style.transform = "scale(1)";
          }}
        >
          PLAY AGAIN
        </button>
      </div>
    </div>
  );
}

// ── Page export with Suspense (required for useSearchParams) ────────────────
export default function TypeDuelPage() {
  return (
    <Suspense
      fallback={
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            padding: "100px 0",
          }}
        >
          <div
            style={{
              width: "32px",
              height: "32px",
              border: "3px solid #1e3a5f",
              borderTopColor: "#00c8ff",
              borderRadius: "50%",
              animation: "tdSpin 0.6s linear infinite",
            }}
          />
          <style>{`@keyframes tdSpin { to { transform: rotate(360deg) } }`}</style>
        </div>
      }
    >
      <GameLayout gameId="type-duel" gameName="Type Duel">
        {(props) => (
          <TypeDuelContent {...props} />
        )}
      </GameLayout>
    </Suspense>
  );
}
