"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const registered = searchParams.get("registered");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Ungültige Anmeldedaten");
      } else {
        router.push("/");
        router.refresh();
      }
    } catch {
      setError("Ein Fehler ist aufgetreten");
    } finally {
      setLoading(false);
    }
  };

  const isValid = email && password;

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      {/* Modal Container */}
      <div
        className="relative w-full max-w-[900px] rounded-2xl overflow-hidden shadow-[0_25px_80px_rgba(0,0,0,0.6)] flex flex-col md:flex-row"
      >
        {/* Close Button */}
        <Link
          href="/"
          className="absolute top-4 right-4 z-50 w-8 h-8 flex items-center justify-center rounded-full bg-black/30 hover:bg-black/50 transition-colors"
        >
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
            <path d="M6 18L18 6M6 6l12 12" />
          </svg>
        </Link>

        {/* LEFT — Form */}
        <div className="flex-1 bg-[#1a2f4a] p-8 flex flex-col justify-center">
          <h1 className="text-2xl font-bold text-white text-center mb-6">Anmeldung</h1>

          <form onSubmit={handleSubmit} className="space-y-4">
            {registered && (
              <div className="bg-green-500/10 border border-green-500 text-green-400 text-sm p-3 rounded-lg">
                Registrierung erfolgreich! Bitte melde dich an.
              </div>
            )}

            {error && (
              <div className="bg-red-500/10 border border-red-500 text-red-400 text-sm p-3 rounded-lg">
                {error}
              </div>
            )}

            {/* Email */}
            <div className="relative">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="E-Mail"
                className="w-full bg-[#0e1e35] border border-[#2a3f5f] rounded-lg px-4 py-3.5 text-white placeholder:text-[#555] focus:outline-none focus:border-[#00c8ff] pr-12"
                required
              />
              <button
                type="button"
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#555] hover:text-white"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                  <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </button>
            </div>

            {/* Password */}
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Passwort"
                className="w-full bg-[#0e1e35] border border-[#2a3f5f] rounded-lg px-4 py-3.5 text-white placeholder:text-[#555] focus:outline-none focus:border-[#00c8ff] pr-12"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#555] hover:text-white"
              >
                {showPassword ? (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                    <path d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                    <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                )}
              </button>
            </div>

            {/* Forgot Password */}
            <div className="text-right">
              <Link href="/auth/forgot-password" className="text-[#00c8ff] text-sm hover:underline">
                Passwort vergessen?
              </Link>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={!isValid || loading}
              className={`w-full py-4 rounded-lg font-bold text-black transition-colors ${
                isValid && !loading
                  ? "bg-[#00c8ff] hover:bg-[#33d4ff] cursor-pointer"
                  : "bg-[#555] cursor-not-allowed"
              }`}
            >
              {loading ? "WIRD ANGEMELDET..." : "ANMELDEN"}
            </button>
          </form>

          <p className="text-center text-sm text-[#888] mt-6">
            Noch kein Konto?{" "}
            <Link href="/auth/register" className="text-[#00c8ff] hover:underline">
              Registrieren
            </Link>
          </p>
        </div>

        {/* RIGHT — Promo Panel */}
        <div className="flex-1 bg-gradient-to-br from-[#0d0d6b] to-[#0e1e5a] p-8 flex flex-col items-center justify-center text-center">
          {/* Logo */}
          <h2 className="text-2xl font-bold text-white mb-8">SKILLER1</h2>

          {/* Welcome Bonus */}
          <h3 className="text-xl font-bold text-white mb-2">WILLKOMMENSBONUS</h3>
          <p className="text-[#888] text-sm mb-6">
            Erhalte dein Startguthaben beim ersten Login
          </p>

          {/* Promo Card */}
          <div className="w-full bg-black/30 rounded-xl p-6 mb-6">
            <div className="flex items-center justify-center gap-2 mb-3">
              <span className="text-2xl">🎁</span>
              <span className="text-white font-semibold">Erster Einzahlungsbonus</span>
            </div>
            <div className="text-3xl font-black text-[#00c8ff] mb-2">
              5€ STARTGUTHABEN
            </div>
            <div className="text-[#22c55e] font-bold text-sm">
              + ERSTE EINZAHLUNG VERDOPPELT
            </div>
          </div>

          {/* Bonus Code Box */}
          <div className="w-full bg-black/50 border border-[#00c8ff] rounded-lg p-4 mb-8">
            <span className="text-[#888] text-sm">Bonuscode: </span>
            <span className="text-[#00c8ff] font-bold">SKILLER1</span>
          </div>

          {/* Progress Steps */}
          <div className="flex items-center justify-center gap-2 text-sm">
            <div className="flex items-center gap-1 text-[#00c8ff]">
              <span className="w-6 h-6 rounded-full bg-[#00c8ff] text-black flex items-center justify-center text-xs font-bold">✓</span>
              <span className="font-semibold">Account</span>
            </div>
            <span className="text-[#555]">›</span>
            <div className="flex items-center gap-1 text-[#555]">
              <span className="w-6 h-6 rounded-full bg-[#2a3f5f] flex items-center justify-center text-xs">💳</span>
              <span>Einzahlen</span>
            </div>
            <span className="text-[#555]">›</span>
            <div className="flex items-center gap-1 text-[#555]">
              <span className="w-6 h-6 rounded-full bg-[#2a3f5f] flex items-center justify-center text-xs">🎁</span>
              <span>Bonus</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
