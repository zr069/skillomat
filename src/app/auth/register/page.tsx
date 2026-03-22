"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const countryData: Record<string, { name: string; phone: string; flag: string }> = {
  "DE": { name: "Deutschland", phone: "+49", flag: "🇩🇪" },
  "AT": { name: "Österreich", phone: "+43", flag: "🇦🇹" },
  "CH": { name: "Schweiz", phone: "+41", flag: "🇨🇭" },
  "US": { name: "United States", phone: "+1", flag: "🇺🇸" },
  "GB": { name: "United Kingdom", phone: "+44", flag: "🇬🇧" },
  "FR": { name: "France", phone: "+33", flag: "🇫🇷" },
  "IT": { name: "Italia", phone: "+39", flag: "🇮🇹" },
  "ES": { name: "España", phone: "+34", flag: "🇪🇸" },
  "NL": { name: "Nederland", phone: "+31", flag: "🇳🇱" },
  "PL": { name: "Polska", phone: "+48", flag: "🇵🇱" },
  "TR": { name: "Türkiye", phone: "+90", flag: "🇹🇷" },
};

const currencies = ["EUR", "USD", "GBP", "CHF"];

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("DE");
  const [currency, setCurrency] = useState("EUR");
  const [showPassword, setShowPassword] = useState(false);
  const [acceptPromo, setAcceptPromo] = useState(true);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const lang = navigator.language?.split("-")[1] || "DE";
    if (countryData[lang]) {
      setCountry(lang);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!acceptTerms) return;

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          phone: countryData[country].phone + phone,
          country,
          currency,
          acceptPromo,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Registrierung fehlgeschlagen");
      } else {
        router.push("/auth/login?registered=true");
      }
    } catch {
      setError("Ein Fehler ist aufgetreten");
    } finally {
      setLoading(false);
    }
  };

  const copyBonusCode = () => {
    navigator.clipboard.writeText("SKILLER1");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isValid = email && password && acceptTerms;

  const inputClass = "w-full bg-transparent border-0 border-b-2 border-[#1e3a5f] rounded-none px-0 py-3 text-white text-base focus:outline-none focus:border-[#00c8ff] transition-colors duration-200 placeholder:text-[#3a5a7a]";
  const labelClass = "block text-[8px] font-semibold tracking-[2px] text-[#6b8aaa] mb-1 uppercase";

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-black/70 backdrop-blur-[20px]">
      {/* Modal Container */}
      <div className="relative w-full max-w-[880px] rounded-[20px] overflow-hidden shadow-2xl flex flex-col md:flex-row">

        {/* Close Button */}
        <Link
          href="/"
          className="absolute top-5 right-5 z-50 w-9 h-9 flex items-center justify-center rounded-full bg-white/[0.08] hover:bg-white/[0.15] transition-colors"
        >
          <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
            <path d="M6 18L18 6M6 6l12 12" />
          </svg>
        </Link>

        {/* LEFT — Form (60%) */}
        <div className="w-full md:w-[60%] bg-[#0d1f3c] p-8 md:p-12">
          {/* Logo */}
          <div className="text-[#00c8ff] text-sm font-bold tracking-[3px] mb-10">
            ⚡ SKILLER1
          </div>

          {/* Title */}
          <h1 className="text-[32px] font-extrabold text-white mb-2">
            Konto erstellen
          </h1>
          <p className="text-sm text-[#6b8aaa] mb-10">
            Kostenlos. Kein BS. Sofort losspielen.
          </p>

          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm p-4 rounded-lg">
                {error}
              </div>
            )}

            {/* Email */}
            <div>
              <label className={labelClass}>E-MAIL</label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@beispiel.de"
                  className={inputClass}
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className={labelClass}>PASSWORT</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mindestens 8 Zeichen"
                  className={`${inputClass} pr-10`}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-0 top-1/2 -translate-y-1/2 text-[#6b8aaa] hover:text-white transition-colors"
                >
                  {showPassword ? (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
                      <path d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
                      <path d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                      <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* Country */}
            <div>
              <label className={labelClass}>LAND</label>
              <select
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className={`${inputClass} cursor-pointer appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="%236b8aaa" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>')] bg-no-repeat bg-right`}
              >
                {Object.entries(countryData).map(([code, data]) => (
                  <option key={code} value={code} className="bg-[#0d1f3c]">
                    {data.flag} {data.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Phone */}
            <div>
              <label className={labelClass}>TELEFON</label>
              <div className="flex gap-4">
                <select
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className={`${inputClass} w-24 cursor-pointer appearance-none`}
                >
                  {Object.entries(countryData).map(([code, data]) => (
                    <option key={code} value={code} className="bg-[#0d1f3c]">
                      {data.flag} {data.phone}
                    </option>
                  ))}
                </select>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="123 456 789"
                  className={`${inputClass} flex-1`}
                />
              </div>
            </div>

            {/* Currency */}
            <div>
              <label className={labelClass}>WÄHRUNG</label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className={`${inputClass} cursor-pointer appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="%236b8aaa" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>')] bg-no-repeat bg-right`}
              >
                {currencies.map((curr) => (
                  <option key={curr} value={curr} className="bg-[#0d1f3c]">{curr}</option>
                ))}
              </select>
            </div>

            {/* Checkboxes */}
            <div className="space-y-4 pt-2">
              <label className="flex items-center gap-3 cursor-pointer group">
                <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${acceptPromo ? 'bg-[#00c8ff] border-[#00c8ff]' : 'border-[#1e3a5f] group-hover:border-[#3a5a7a]'}`}>
                  {acceptPromo && (
                    <svg className="w-3 h-3 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="3">
                      <path d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
                <input
                  type="checkbox"
                  checked={acceptPromo}
                  onChange={(e) => setAcceptPromo(e.target.checked)}
                  className="sr-only"
                />
                <span className="text-[13px] text-[#8aa4c0]">Werbeaktionen per E-Mail erhalten</span>
              </label>

              <label className="flex items-start gap-3 cursor-pointer group">
                <div className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-all ${acceptTerms ? 'bg-[#00c8ff] border-[#00c8ff]' : 'border-[#1e3a5f] group-hover:border-[#3a5a7a]'}`}>
                  {acceptTerms && (
                    <svg className="w-3 h-3 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="3">
                      <path d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
                <input
                  type="checkbox"
                  checked={acceptTerms}
                  onChange={(e) => setAcceptTerms(e.target.checked)}
                  className="sr-only"
                />
                <span className="text-[13px] text-[#8aa4c0]">
                  Ich bin 18 Jahre alt und akzeptiere die{" "}
                  <Link href="/privacy" className="text-[#00c8ff] hover:underline">Datenschutzrichtlinie</Link>
                  {" "}und{" "}
                  <Link href="/terms" className="text-[#00c8ff] hover:underline">AGB</Link>
                </span>
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={!isValid || loading}
              className={`w-full py-4 rounded-xl font-extrabold text-[15px] tracking-[2px] text-black transition-all duration-200 ${
                isValid && !loading
                  ? "bg-gradient-to-r from-[#00c8ff] to-[#0066ff] shadow-[0_8px_32px_rgba(0,200,255,0.3)] hover:shadow-[0_12px_40px_rgba(0,200,255,0.4)] hover:-translate-y-0.5"
                  : "bg-gradient-to-r from-[#00c8ff] to-[#0066ff] opacity-40 cursor-not-allowed"
              }`}
            >
              {loading ? "WIRD REGISTRIERT..." : "REGISTRIEREN"}
            </button>
          </form>

          <p className="text-center text-[13px] text-[#6b8aaa] mt-8">
            Bereits ein Konto?{" "}
            <Link href="/auth/login" className="text-[#00c8ff] hover:underline font-medium">
              Anmelden
            </Link>
          </p>
        </div>

        {/* RIGHT — Promo Panel (40%) */}
        <div className="w-full md:w-[40%] bg-gradient-to-b from-[#0a1628] via-[#0d2a5e] to-[#0a1628] p-8 md:p-9 md:rounded-r-[20px] relative overflow-hidden flex flex-col justify-center">

          {/* Decorative Circle */}
          <div
            className="absolute -top-[100px] -right-[100px] w-[400px] h-[400px] rounded-full pointer-events-none"
            style={{ background: 'radial-gradient(circle, rgba(0,200,255,0.08), transparent 70%)' }}
          />

          <div className="relative z-10">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[rgba(0,200,255,0.1)] border border-[rgba(0,200,255,0.3)] mb-8">
              <span className="text-sm">🎁</span>
              <span className="text-[11px] font-semibold tracking-[1px] text-[#00c8ff]">WILLKOMMENSANGEBOT</span>
            </div>

            {/* Big Number */}
            <div
              className="text-[72px] font-black leading-none"
              style={{
                background: 'linear-gradient(135deg, #00c8ff, #fff)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              5€
            </div>
            <div className="text-lg font-bold text-white tracking-[2px] -mt-2 mb-6">
              STARTGUTHABEN
            </div>

            {/* Divider */}
            <div className="h-px bg-white/10 my-6" />

            {/* Features */}
            <div className="space-y-3 mb-8">
              {[
                "Erste Einzahlung verdoppelt",
                "Sofortige Auszahlungen",
                "16 Skill-Spiele verfügbar"
              ].map((feature, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="text-[#00c8ff]">✓</span>
                  <span className="text-sm text-[#8aa4c0]">{feature}</span>
                </div>
              ))}
            </div>

            {/* Bonus Code Box */}
            <div className="flex items-center justify-between bg-[rgba(0,200,255,0.05)] border border-[rgba(0,200,255,0.2)] rounded-[10px] px-4 py-3.5 mb-8">
              <div>
                <div className="text-[11px] text-[#6b8aaa]">Bonuscode</div>
                <div className="text-base font-bold text-white">SKILLER1</div>
              </div>
              <button
                onClick={copyBonusCode}
                className="px-3 py-1.5 text-[11px] font-semibold tracking-[1px] text-[#00c8ff] border border-[#00c8ff] rounded-md hover:bg-[#00c8ff] hover:text-black transition-colors"
              >
                {copied ? "KOPIERT!" : "KOPIEREN"}
              </button>
            </div>

            {/* Progress Steps */}
            <div className="flex items-center justify-between">
              {[
                { icon: "→", label: "Account", active: true },
                { icon: "💳", label: "Einzahlen", active: false },
                { icon: "🎁", label: "Bonus", active: false },
              ].map((step, i) => (
                <div key={i} className="flex flex-col items-center gap-2">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm ${
                    step.active
                      ? 'bg-[#00c8ff] text-black font-bold'
                      : 'bg-[#1e3a5f] text-[#6b8aaa]'
                  }`}>
                    {step.icon}
                  </div>
                  <span className={`text-[11px] ${step.active ? 'text-white font-medium' : 'text-[#6b8aaa]'}`}>
                    {step.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
