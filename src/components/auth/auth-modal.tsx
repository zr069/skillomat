"use client";

import { useState, useEffect, useRef } from "react";
import { useAuthModal } from "@/context/auth-modal-context";
import { useAuth } from "@/context/auth-context";
import { ApiError } from "@/lib/api";
import Link from "next/link";

type ModalView = "login" | "register" | "verify";

export function AuthModal() {
  const { isOpen, mode, closeModal, switchMode } = useAuthModal();
  const { login, register, verifyEmail, resendOTP } = useAuth();

  const [view, setView] = useState<ModalView>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // OTP state
  const [otpDigits, setOtpDigits] = useState(["", "", "", "", "", ""]);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [resendCooldown, setResendCooldown] = useState(0);

  // Sync view with mode
  useEffect(() => {
    if (isOpen) {
      setView(mode);
    }
  }, [isOpen, mode]);

  // Reset form when modal closes
  useEffect(() => {
    if (!isOpen) {
      setEmail("");
      setPassword("");
      setUsername("");
      setShowPassword(false);
      setAcceptTerms(false);
      setError("");
      setSuccessMsg("");
      setOtpDigits(["", "", "", "", "", ""]);
      setResendCooldown(0);
    }
  }, [isOpen]);

  // ESC to close
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) closeModal();
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [isOpen, closeModal]);

  // Lock body scroll
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  // Resend cooldown timer
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const result = await login(email, password);
      if (result.success) {
        closeModal();
      } else if (result.emailVerificationRequired) {
        setView("verify");
        setResendCooldown(60);
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Ein Fehler ist aufgetreten");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!acceptTerms) return;

    setLoading(true);
    setError("");

    try {
      await register(email, username, password);
      setView("verify");
      setResendCooldown(60);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Ein Fehler ist aufgetreten");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    const code = otpDigits.join("");
    if (code.length !== 6) return;

    setLoading(true);
    setError("");

    try {
      await verifyEmail(email, code);
      closeModal();
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Ein Fehler ist aufgetreten");
      }
      setOtpDigits(["", "", "", "", "", ""]);
      otpRefs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (resendCooldown > 0) return;
    setError("");
    setSuccessMsg("");

    try {
      await resendOTP(email);
      setSuccessMsg("Neuer Code wurde gesendet");
      setResendCooldown(60);
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch {
      setError("Fehler beim Senden des Codes");
    }
  };

  const handleOTPInput = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;

    const newDigits = [...otpDigits];

    if (value.length > 1) {
      // Handle paste
      const digits = value.slice(0, 6).split("");
      digits.forEach((d, i) => {
        if (index + i < 6) newDigits[index + i] = d;
      });
      setOtpDigits(newDigits);
      const nextIndex = Math.min(index + digits.length, 5);
      otpRefs.current[nextIndex]?.focus();
    } else {
      newDigits[index] = value;
      setOtpDigits(newDigits);
      if (value && index < 5) {
        otpRefs.current[index + 1]?.focus();
      }
    }

    // Auto-submit when all filled
    const allFilled = newDigits.every(d => d !== "");
    if (allFilled) {
      setTimeout(() => handleVerifyOTP(), 100);
    }
  };

  const handleOTPKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleSwitchMode = () => {
    setError("");
    setView(view === "login" ? "register" : "login");
    switchMode();
  };

  const isLoginValid = email && password;
  const isRegisterValid = email && password && username && acceptTerms;

  if (!isOpen) return null;

  // Shared input style
  const inputStyle: React.CSSProperties = {
    width: "100%",
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: "12px",
    padding: "14px 18px",
    fontSize: "15px",
    color: "#fff",
    outline: "none",
    transition: "all 0.2s",
    boxSizing: "border-box" as const,
  };

  const labelStyle: React.CSSProperties = {
    display: "block",
    fontSize: "12px",
    fontWeight: 600,
    color: "rgba(255,255,255,0.35)",
    letterSpacing: "1.5px",
    textTransform: "uppercase" as const,
    marginBottom: "8px",
  };

  const focusInput = (e: React.FocusEvent<HTMLInputElement>) => {
    e.currentTarget.style.background = "rgba(0,200,255,0.04)";
    e.currentTarget.style.borderColor = "rgba(0,200,255,0.35)";
    e.currentTarget.style.boxShadow = "0 0 0 4px rgba(0,200,255,0.06)";
  };

  const blurInput = (e: React.FocusEvent<HTMLInputElement>) => {
    e.currentTarget.style.background = "rgba(255,255,255,0.04)";
    e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)";
    e.currentTarget.style.boxShadow = "none";
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(0,0,0,0.75)",
        backdropFilter: "blur(16px)",
      }}
    >
      <div style={{ position: "absolute", inset: 0 }} onClick={closeModal} />

      <div
        style={{
          position: "relative",
          width: "440px",
          maxWidth: "calc(100% - 32px)",
          background: "#0a1628",
          border: "1px solid rgba(255,255,255,0.07)",
          borderRadius: "28px",
          padding: "56px 52px",
          boxShadow: "0 0 0 1px rgba(0,200,255,0.05), 0 50px 100px rgba(0,0,0,0.7), 0 20px 40px rgba(0,150,255,0.08)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={closeModal}
          style={{
            position: "absolute",
            top: "20px",
            right: "20px",
            width: "32px",
            height: "32px",
            borderRadius: "50%",
            background: "rgba(255,255,255,0.06)",
            border: "1px solid rgba(255,255,255,0.08)",
            color: "rgba(255,255,255,0.4)",
            fontSize: "16px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            transition: "background 0.2s",
          }}
          onMouseEnter={(e) => e.currentTarget.style.background = "rgba(255,255,255,0.1)"}
          onMouseLeave={(e) => e.currentTarget.style.background = "rgba(255,255,255,0.06)"}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>

        {/* Icon */}
        <div style={{ display: "flex", justifyContent: "center", marginBottom: "24px" }}>
          <div
            style={{
              width: "52px",
              height: "52px",
              borderRadius: "14px",
              background: view === "verify"
                ? "linear-gradient(135deg, rgba(34,197,94,0.13), rgba(0,200,255,0.13))"
                : "linear-gradient(135deg, rgba(0,200,255,0.13), rgba(0,85,255,0.13))",
              border: view === "verify"
                ? "1px solid rgba(34,197,94,0.2)"
                : "1px solid rgba(0,200,255,0.2)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "22px",
              color: view === "verify" ? "#22c55e" : "#00c8ff",
            }}
          >
            {view === "verify" ? (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            ) : "⚡"}
          </div>
        </div>

        {/* Headline */}
        <h1
          style={{
            fontSize: "26px",
            fontWeight: 700,
            color: "#fff",
            textAlign: "center",
            letterSpacing: "-0.5px",
            marginBottom: "8px",
          }}
        >
          {view === "login" && "Willkommen zurück"}
          {view === "register" && "Konto erstellen"}
          {view === "verify" && "E-Mail bestätigen"}
        </h1>

        {/* Subtext */}
        <p
          style={{
            fontSize: "14px",
            color: "rgba(255,255,255,0.4)",
            textAlign: "center",
            marginBottom: "40px",
          }}
        >
          {view === "login" && "Gib deine Zugangsdaten ein."}
          {view === "register" && "Spiel gegen echte Gegner. Gewinne echtes Geld."}
          {view === "verify" && (
            <>
              Wir haben einen 6-stelligen Code an<br />
              <span style={{ color: "#00c8ff", fontWeight: 500 }}>{email}</span> gesendet.
            </>
          )}
        </p>

        {/* Error */}
        {error && (
          <div
            style={{
              background: "rgba(255,80,80,0.1)",
              border: "1px solid rgba(255,80,80,0.2)",
              borderRadius: "12px",
              padding: "14px 18px",
              marginBottom: "20px",
              fontSize: "14px",
              color: "#ff6b6b",
              textAlign: "center",
            }}
          >
            {error}
          </div>
        )}

        {/* Success */}
        {successMsg && (
          <div
            style={{
              background: "rgba(34,197,94,0.1)",
              border: "1px solid rgba(34,197,94,0.2)",
              borderRadius: "12px",
              padding: "14px 18px",
              marginBottom: "20px",
              fontSize: "14px",
              color: "#22c55e",
              textAlign: "center",
            }}
          >
            {successMsg}
          </div>
        )}

        {/* === OTP VERIFICATION VIEW === */}
        {view === "verify" && (
          <div>
            {/* OTP Inputs */}
            <div style={{ display: "flex", gap: "10px", justifyContent: "center", marginBottom: "32px" }}>
              {otpDigits.map((digit, i) => (
                <input
                  key={i}
                  ref={(el) => { otpRefs.current[i] = el; }}
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={digit}
                  onChange={(e) => handleOTPInput(i, e.target.value)}
                  onKeyDown={(e) => handleOTPKeyDown(i, e)}
                  onPaste={(e) => {
                    e.preventDefault();
                    const pasted = e.clipboardData.getData("text").replace(/\D/g, "");
                    handleOTPInput(i, pasted);
                  }}
                  autoFocus={i === 0}
                  style={{
                    width: "48px",
                    height: "56px",
                    textAlign: "center",
                    fontSize: "22px",
                    fontWeight: 700,
                    color: "#fff",
                    background: digit ? "rgba(0,200,255,0.06)" : "rgba(255,255,255,0.04)",
                    border: digit ? "1px solid rgba(0,200,255,0.3)" : "1px solid rgba(255,255,255,0.08)",
                    borderRadius: "12px",
                    outline: "none",
                    transition: "all 0.2s",
                    caretColor: "#00c8ff",
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = "rgba(0,200,255,0.5)";
                    e.currentTarget.style.boxShadow = "0 0 0 4px rgba(0,200,255,0.08)";
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = digit ? "rgba(0,200,255,0.3)" : "rgba(255,255,255,0.08)";
                    e.currentTarget.style.boxShadow = "none";
                  }}
                />
              ))}
            </div>

            {/* Verify Button */}
            <button
              onClick={handleVerifyOTP}
              disabled={otpDigits.join("").length !== 6 || loading}
              style={{
                width: "100%",
                padding: "16px",
                background: "linear-gradient(135deg, #0088ff, #00c8ff)",
                opacity: otpDigits.join("").length === 6 && !loading ? 1 : 0.4,
                borderRadius: "14px",
                fontSize: "15px",
                fontWeight: 700,
                letterSpacing: "1px",
                color: "#fff",
                border: "none",
                cursor: otpDigits.join("").length === 6 && !loading ? "pointer" : "not-allowed",
                boxShadow: otpDigits.join("").length === 6 && !loading ? "0 8px 24px rgba(0,136,255,0.3)" : "none",
                transition: "all 0.2s",
              }}
            >
              {loading ? "WIRD ÜBERPRÜFT..." : "BESTÄTIGEN"}
            </button>

            {/* Resend */}
            <div style={{ textAlign: "center", marginTop: "24px" }}>
              <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.35)" }}>
                Keinen Code erhalten?{" "}
                {resendCooldown > 0 ? (
                  <span style={{ color: "rgba(255,255,255,0.2)" }}>
                    Erneut senden in {resendCooldown}s
                  </span>
                ) : (
                  <button
                    onClick={handleResendOTP}
                    style={{
                      background: "none",
                      border: "none",
                      color: "#00c8ff",
                      cursor: "pointer",
                      fontSize: "13px",
                      fontWeight: 500,
                      padding: 0,
                    }}
                  >
                    Erneut senden
                  </button>
                )}
              </p>
            </div>
          </div>
        )}

        {/* === LOGIN VIEW === */}
        {view === "login" && (
          <form onSubmit={handleLogin}>
            <div style={{ marginBottom: "20px" }}>
              <label style={labelStyle}>E-Mail</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@beispiel.de"
                required
                autoFocus
                style={inputStyle}
                onFocus={focusInput}
                onBlur={blurInput}
              />
            </div>

            <div style={{ marginBottom: "12px" }}>
              <label style={labelStyle}>Passwort</label>
              <div style={{ position: "relative" }}>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  style={{ ...inputStyle, paddingRight: "48px" }}
                  onFocus={focusInput}
                  onBlur={blurInput}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: "absolute",
                    right: "14px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    color: "rgba(255,255,255,0.3)",
                    cursor: "pointer",
                    padding: "4px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {showPassword ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                    </svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                      <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <div style={{ textAlign: "right", marginBottom: "32px" }}>
              <Link
                href="/auth/forgot-password"
                onClick={closeModal}
                style={{ fontSize: "12px", color: "#00c8ff", textDecoration: "none" }}
              >
                Passwort vergessen?
              </Link>
            </div>

            <button
              type="submit"
              disabled={!isLoginValid || loading}
              style={{
                width: "100%",
                padding: "16px",
                background: "linear-gradient(135deg, #0088ff, #00c8ff)",
                opacity: isLoginValid && !loading ? 1 : 0.4,
                borderRadius: "14px",
                fontSize: "15px",
                fontWeight: 700,
                letterSpacing: "1px",
                color: "#fff",
                border: "none",
                cursor: isLoginValid && !loading ? "pointer" : "not-allowed",
                boxShadow: isLoginValid && !loading ? "0 8px 24px rgba(0,136,255,0.3)" : "none",
                transition: "all 0.2s",
              }}
              onMouseEnter={(e) => {
                if (isLoginValid && !loading) {
                  e.currentTarget.style.transform = "translateY(-1px)";
                  e.currentTarget.style.boxShadow = "0 12px 32px rgba(0,136,255,0.4)";
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                if (isLoginValid && !loading) {
                  e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,136,255,0.3)";
                }
              }}
            >
              {loading ? "WIRD ANGEMELDET..." : "ANMELDEN"}
            </button>
          </form>
        )}

        {/* === REGISTER VIEW === */}
        {view === "register" && (
          <form onSubmit={handleRegister}>
            <div style={{ marginBottom: "20px" }}>
              <label style={labelStyle}>Benutzername</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="dein_name"
                required
                style={inputStyle}
                onFocus={focusInput}
                onBlur={blurInput}
              />
            </div>

            <div style={{ marginBottom: "20px" }}>
              <label style={labelStyle}>E-Mail</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@beispiel.de"
                required
                style={inputStyle}
                onFocus={focusInput}
                onBlur={blurInput}
              />
            </div>

            <div style={{ marginBottom: "20px" }}>
              <label style={labelStyle}>Passwort</label>
              <div style={{ position: "relative" }}>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 8 Zeichen"
                  required
                  style={{ ...inputStyle, paddingRight: "48px" }}
                  onFocus={focusInput}
                  onBlur={blurInput}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: "absolute",
                    right: "14px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    color: "rgba(255,255,255,0.3)",
                    cursor: "pointer",
                    padding: "4px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {showPassword ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                    </svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                      <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <div style={{ marginTop: "8px", marginBottom: "32px" }}>
              <label style={{ display: "flex", alignItems: "flex-start", gap: "12px", cursor: "pointer" }}>
                <div
                  style={{
                    width: "16px",
                    height: "16px",
                    borderRadius: "5px",
                    background: acceptTerms ? "#00c8ff" : "rgba(255,255,255,0.04)",
                    border: acceptTerms ? "none" : "1px solid rgba(255,255,255,0.15)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    marginTop: "2px",
                    transition: "all 0.15s",
                  }}
                >
                  {acceptTerms && (
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="3">
                      <path d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
                <input
                  type="checkbox"
                  checked={acceptTerms}
                  onChange={(e) => setAcceptTerms(e.target.checked)}
                  style={{ display: "none" }}
                />
                <span style={{ fontSize: "13px", color: "rgba(255,255,255,0.4)", lineHeight: 1.5 }}>
                  Ich bin 18+ und akzeptiere die{" "}
                  <Link href="/terms" style={{ color: "#00c8ff", textDecoration: "none" }} onClick={(e) => e.stopPropagation()}>
                    AGB
                  </Link>{" "}
                  und{" "}
                  <Link href="/privacy" style={{ color: "#00c8ff", textDecoration: "none" }} onClick={(e) => e.stopPropagation()}>
                    Datenschutz
                  </Link>
                </span>
              </label>
            </div>

            <button
              type="submit"
              disabled={!isRegisterValid || loading}
              style={{
                width: "100%",
                padding: "16px",
                background: "linear-gradient(135deg, #0088ff, #00c8ff)",
                opacity: isRegisterValid && !loading ? 1 : 0.4,
                borderRadius: "14px",
                fontSize: "15px",
                fontWeight: 700,
                letterSpacing: "1px",
                color: "#fff",
                border: "none",
                cursor: isRegisterValid && !loading ? "pointer" : "not-allowed",
                boxShadow: isRegisterValid && !loading ? "0 8px 24px rgba(0,136,255,0.3)" : "none",
                transition: "all 0.2s",
              }}
              onMouseEnter={(e) => {
                if (isRegisterValid && !loading) {
                  e.currentTarget.style.transform = "translateY(-1px)";
                  e.currentTarget.style.boxShadow = "0 12px 32px rgba(0,136,255,0.4)";
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                if (isRegisterValid && !loading) {
                  e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,136,255,0.3)";
                }
              }}
            >
              {loading ? "WIRD REGISTRIERT..." : "REGISTRIEREN"}
            </button>
          </form>
        )}

        {/* Divider + Switch Mode (not on verify) */}
        {view !== "verify" && (
          <>
            <div style={{ display: "flex", alignItems: "center", gap: "12px", margin: "24px 0" }}>
              <div style={{ flex: 1, height: "1px", background: "rgba(255,255,255,0.08)" }} />
              <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.15)" }}>oder</span>
              <div style={{ flex: 1, height: "1px", background: "rgba(255,255,255,0.08)" }} />
            </div>

            <p style={{ textAlign: "center", fontSize: "14px", color: "rgba(255,255,255,0.35)" }}>
              {view === "login" ? "Noch kein Konto?" : "Bereits ein Konto?"}{" "}
              <button
                onClick={handleSwitchMode}
                style={{
                  background: "none",
                  border: "none",
                  color: "#00c8ff",
                  cursor: "pointer",
                  fontSize: "14px",
                  fontWeight: 500,
                  padding: 0,
                }}
              >
                {view === "login" ? "Registrieren →" : "Anmelden →"}
              </button>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
