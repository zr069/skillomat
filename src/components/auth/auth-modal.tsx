"use client";

import { useState, useEffect, useRef } from "react";
import { useAuthModal } from "@/context/auth-modal-context";
import { useAuth } from "@/context/auth-context";
import { useLang } from "@/context/language-context";
import { t } from "@/lib/translations";
import { ApiError } from "@/lib/api";
import Link from "next/link";

type ModalView = "login" | "register" | "verify" | "forgot";


export function AuthModal() {
  const { isOpen, mode, closeModal, switchMode } = useAuthModal();
  const { login, register, verifyEmail, resendOTP, forgotPassword, resetPassword } = useAuth();
  const { lang } = useLang();
  const text = t[lang];

  const [view, setView] = useState<ModalView>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [username, setUsername] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");


  // Optional fields accordion
  const [showOptional, setShowOptional] = useState(false);
  const [country, setCountry] = useState("");
  const [phone, setPhone] = useState("");
  const [bonusCode, setBonusCode] = useState("");

  // Checkboxes
  const [acceptMarketing, setAcceptMarketing] = useState(true);
  const [acceptTerms, setAcceptTerms] = useState(false);

  // OTP state
  const [otpDigits, setOtpDigits] = useState(["", "", "", "", "", ""]);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [resendCooldown, setResendCooldown] = useState(0);

  // Forgot password state
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotCodeSent, setForgotCodeSent] = useState(false);
  const [forgotOtpDigits, setForgotOtpDigits] = useState(["", "", "", "", "", ""]);
  const forgotOtpRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmNewPassword, setShowConfirmNewPassword] = useState(false);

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
      setConfirmPassword("");
      setUsername("");
      setShowPassword(false);
      setShowConfirmPassword(false);
      setError("");
      setSuccessMsg("");
      setShowOptional(false);
      setCountry("");
      setPhone("");
      setBonusCode("");
      setAcceptMarketing(true);
      setAcceptTerms(false);
      setOtpDigits(["", "", "", "", "", ""]);
      setResendCooldown(0);
      setForgotEmail("");
      setForgotCodeSent(false);
      setForgotOtpDigits(["", "", "", "", "", ""]);
      setNewPassword("");
      setConfirmNewPassword("");
      setShowNewPassword(false);
      setShowConfirmNewPassword(false);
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
        setError(text.errorOccurred);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!acceptTerms) return;
    if (password !== confirmPassword) {
      setError(lang === "de" ? "Passwörter stimmen nicht überein" : "Passwords do not match");
      return;
    }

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
        setError(text.errorOccurred);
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
        setError(text.errorOccurred);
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
      setSuccessMsg(text.codeSent);
      setResendCooldown(60);
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch {
      setError(text.errorSendingCode);
    }
  };

  const handleForgotSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await forgotPassword(forgotEmail);
      setForgotCodeSent(true);
      setSuccessMsg(text.codeSentSuccess);
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError(text.errorOccurred);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = forgotOtpDigits.join("");
    if (code.length !== 6) return;
    if (newPassword !== confirmNewPassword) {
      setError(text.passwordsNoMatch);
      return;
    }

    setLoading(true);
    setError("");

    try {
      await resetPassword(forgotEmail, code, newPassword);
      setSuccessMsg(text.passwordResetSuccess);
      setForgotCodeSent(false);
      setForgotEmail("");
      setForgotOtpDigits(["", "", "", "", "", ""]);
      setNewPassword("");
      setConfirmNewPassword("");
      // Switch to login after short delay
      setTimeout(() => {
        setView("login");
        setSuccessMsg("");
      }, 2000);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError(text.errorOccurred);
      }
      setForgotOtpDigits(["", "", "", "", "", ""]);
      forgotOtpRefs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleForgotOTPInput = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;

    const newDigits = [...forgotOtpDigits];

    if (value.length > 1) {
      const digits = value.slice(0, 6).split("");
      digits.forEach((d, i) => {
        if (index + i < 6) newDigits[index + i] = d;
      });
      setForgotOtpDigits(newDigits);
      const nextIndex = Math.min(index + digits.length, 5);
      forgotOtpRefs.current[nextIndex]?.focus();
    } else {
      newDigits[index] = value;
      setForgotOtpDigits(newDigits);
      if (value && index < 5) {
        forgotOtpRefs.current[index + 1]?.focus();
      }
    }
  };

  const handleForgotOTPKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !forgotOtpDigits[index] && index > 0) {
      forgotOtpRefs.current[index - 1]?.focus();
    }
  };

  const handleOTPInput = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;

    const newDigits = [...otpDigits];

    if (value.length > 1) {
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

  const handleSwitchMode = (newMode: "login" | "register") => {
    setError("");
    setView(newMode);
    if (newMode !== mode) {
      switchMode();
    }
  };

  const isLoginValid = email && password;
  const isRegisterValid = email && password && confirmPassword && username && acceptTerms;

  if (!isOpen) return null;

  // Input styles
  const inputStyle: React.CSSProperties = {
    width: "100%",
    background: "#1c1c2e",
    border: "1px solid #2a2a3e",
    borderRadius: "12px",
    padding: "18px 20px",
    fontSize: "16px",
    color: "#fff",
    outline: "none",
    transition: "border-color 0.2s",
    boxSizing: "border-box",
  };

  const inputFocus = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => {
    e.currentTarget.style.borderColor = "#00c8ff";
  };

  const inputBlur = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => {
    e.currentTarget.style.borderColor = "#2a2a3e";
  };



  return (
    <div
      className="auth-modal-overlay"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(0,0,0,0.8)",
        backdropFilter: "blur(8px)",
        padding: "20px",
      }}
    >
      <div className="hidden md:block" style={{ position: "fixed", inset: 0, zIndex: -1 }} onClick={closeModal} />

      <div
        className="auth-modal-box"
        style={{
          position: "relative",
          width: "100%",
          maxWidth: "440px",
          maxHeight: "90vh",
          overflowY: "auto",
          background: "#111827",
          borderRadius: "20px",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Tab Bar - sticky on mobile */}
        <div
          style={{
            padding: "20px 24px",
            paddingTop: "max(20px, env(safe-area-inset-top))",
            borderBottom: "1px solid #222",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            position: "sticky",
            top: 0,
            background: "#111827",
            zIndex: 10,
          }}
        >
          <button
            onClick={() => handleSwitchMode("register")}
            style={{
              padding: "8px 16px",
              borderRadius: "20px",
              fontSize: "14px",
              fontWeight: view === "register" ? 700 : 600,
              background: view === "register" ? "#00c8ff" : "transparent",
              color: view === "register" ? "#000" : "#888",
              border: "none",
              cursor: "pointer",
              transition: "all 0.2s",
            }}
          >
            {text.register}
          </button>
          <button
            onClick={() => handleSwitchMode("login")}
            style={{
              padding: "8px 16px",
              borderRadius: "20px",
              fontSize: "14px",
              fontWeight: view === "login" ? 700 : 600,
              background: view === "login" ? "#00c8ff" : "transparent",
              color: view === "login" ? "#000" : "#888",
              border: "none",
              cursor: "pointer",
              transition: "all 0.2s",
            }}
          >
            {text.login}
          </button>

          {/* Close Button */}
          <button
            onClick={closeModal}
            style={{
              position: "absolute",
              right: "20px",
              top: "20px",
              width: "32px",
              height: "32px",
              borderRadius: "50%",
              background: "transparent",
              border: "none",
              color: "#555",
              fontSize: "20px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div style={{ padding: "32px 24px", paddingBottom: "max(32px, env(safe-area-inset-bottom))" }}>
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

          {/* === LOGIN VIEW === */}
          {view === "login" && (
            <>
              <h1 style={{ fontSize: "28px", fontWeight: 900, color: "#fff", letterSpacing: "-0.5px", marginBottom: "24px" }}>
                {lang === "de" ? "WILLKOMMEN" : "WELCOME"}
              </h1>

              <form onSubmit={handleLogin}>
                <input
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={lang === "de" ? "E-Mail-Adresse oder Benutzername" : "Email or username"}
                  required
                  style={{ ...inputStyle, marginBottom: "12px" }}
                  onFocus={inputFocus}
                  onBlur={inputBlur}
                />

                <div style={{ position: "relative", marginBottom: "12px" }}>
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={text.password}
                    required
                    style={{ ...inputStyle, paddingRight: "50px" }}
                    onFocus={inputFocus}
                    onBlur={inputBlur}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                      position: "absolute",
                      right: "16px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      background: "none",
                      border: "none",
                      color: "#555",
                      cursor: "pointer",
                      padding: "4px",
                    }}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      {showPassword ? (
                        <path d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                      ) : (
                        <>
                          <path d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                          <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        </>
                      )}
                    </svg>
                  </button>
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "20px" }}>
                  <button
                    type="button"
                    onClick={() => { setError(""); setSuccessMsg(""); setView("forgot"); }}
                    style={{ fontSize: "13px", color: "#00c8ff", textDecoration: "none", background: "none", border: "none", cursor: "pointer", padding: 0 }}
                  >
                    {text.forgotPassword}
                  </button>
                  <span style={{ fontSize: "13px", color: "#555" }}>
                    {lang === "de" ? "Brauchen Sie Hilfe?" : "Need help?"}
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={!isLoginValid || loading}
                  style={{
                    width: "100%",
                    padding: "16px",
                    borderRadius: "12px",
                    fontSize: "15px",
                    fontWeight: 700,
                    background: isLoginValid && !loading ? "#00c8ff" : "#2a2a3e",
                    color: isLoginValid && !loading ? "#000" : "#555",
                    border: "none",
                    cursor: isLoginValid && !loading ? "pointer" : "not-allowed",
                    transition: "all 0.2s",
                  }}
                >
                  {loading ? text.loggingIn : text.loginButton}
                </button>
              </form>

              {/* Divider */}
              <div style={{ display: "flex", alignItems: "center", gap: "12px", margin: "20px 0" }}>
                <div style={{ flex: 1, height: "1px", background: "#222" }} />
                <span style={{ fontSize: "13px", color: "#555" }}>{text.or}</span>
                <div style={{ flex: 1, height: "1px", background: "#222" }} />
              </div>

              {/* Social Buttons */}
              <button
                type="button"
                style={{
                  width: "100%",
                  padding: "14px 20px",
                  background: "transparent",
                  border: "1px solid #2a2a3e",
                  borderRadius: "12px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "12px",
                  color: "#fff",
                  fontSize: "14px",
                  fontWeight: 600,
                  cursor: "pointer",
                  marginBottom: "8px",
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                {lang === "de" ? "Mit Google anmelden" : "Sign in with Google"}
              </button>

              <button
                type="button"
                style={{
                  width: "100%",
                  padding: "14px 20px",
                  background: "#2AABEE",
                  border: "none",
                  borderRadius: "12px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "12px",
                  color: "#fff",
                  fontSize: "14px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
                  <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.562 8.248l-2.008 9.46c-.145.658-.537.818-1.084.508l-3-2.21-1.447 1.394c-.16.16-.295.295-.605.295l.213-3.053 5.56-5.023c.242-.213-.054-.333-.373-.12L7.48 14.697l-2.95-.924c-.64-.203-.654-.64.136-.948l11.532-4.448c.535-.194 1.002.13.364 1.87z"/>
                </svg>
                {lang === "de" ? "Mit Telegram einloggen" : "Sign in with Telegram"}
              </button>

              {/* Switch to Register */}
              <p style={{ textAlign: "center", marginTop: "24px", fontSize: "14px", color: "#555" }}>
                {text.noAccount}{" "}
                <button
                  onClick={() => handleSwitchMode("register")}
                  style={{ background: "none", border: "none", color: "#00c8ff", fontWeight: 600, cursor: "pointer", fontSize: "14px", padding: 0 }}
                >
                  {text.registerLink}
                </button>
              </p>
            </>
          )}

          {/* === REGISTER VIEW === */}
          {view === "register" && (
            <>
              <form onSubmit={handleRegister}>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder={text.username}
                  required
                  style={{ ...inputStyle, marginBottom: "12px" }}
                  onFocus={inputFocus}
                  onBlur={inputBlur}
                />

                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={lang === "de" ? "E-Mail-Adresse" : "Email address"}
                  required
                  style={{ ...inputStyle, marginBottom: "12px" }}
                  onFocus={inputFocus}
                  onBlur={inputBlur}
                />

                <div style={{ position: "relative", marginBottom: "12px" }}>
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={text.password}
                    required
                    style={{ ...inputStyle, paddingRight: "50px" }}
                    onFocus={inputFocus}
                    onBlur={inputBlur}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                      position: "absolute",
                      right: "16px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      background: "none",
                      border: "none",
                      color: "#555",
                      cursor: "pointer",
                      padding: "4px",
                    }}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      {showPassword ? (
                        <path d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                      ) : (
                        <>
                          <path d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                          <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        </>
                      )}
                    </svg>
                  </button>
                </div>

                <div style={{ position: "relative", marginBottom: "12px" }}>
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder={lang === "de" ? "Passwort bestätigen" : "Confirm password"}
                    required
                    style={{ ...inputStyle, paddingRight: "50px" }}
                    onFocus={inputFocus}
                    onBlur={inputBlur}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    style={{
                      position: "absolute",
                      right: "16px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      background: "none",
                      border: "none",
                      color: "#555",
                      cursor: "pointer",
                      padding: "4px",
                    }}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      {showConfirmPassword ? (
                        <path d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                      ) : (
                        <>
                          <path d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                          <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        </>
                      )}
                    </svg>
                  </button>
                </div>

                {/* Optional Fields Accordion */}
                <button
                  type="button"
                  onClick={() => setShowOptional(!showOptional)}
                  style={{
                    width: "100%",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "12px 0",
                    borderTop: "1px solid #222",
                    background: "none",
                    border: "none",
                    borderBottom: showOptional ? "none" : "1px solid #222",
                    color: "#555",
                    fontSize: "14px",
                    cursor: "pointer",
                  }}
                >
                  <span>{lang === "de" ? "Optionale Felder" : "Optional fields"}</span>
                  <span style={{ transform: showOptional ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.2s" }}>▼</span>
                </button>

                {showOptional && (
                  <div style={{ paddingBottom: "12px", borderBottom: "1px solid #222" }}>
                    <select
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      style={{
                        ...inputStyle,
                        marginBottom: "12px",
                        appearance: "none",
                        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23555' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
                        backgroundRepeat: "no-repeat",
                        backgroundPosition: "right 16px center",
                      }}
                      onFocus={inputFocus}
                      onBlur={inputBlur}
                    >
                      <option value="">{lang === "de" ? "Land wählen" : "Select country"}</option>
                      <option value="DE">Deutschland</option>
                      <option value="AT">Österreich</option>
                      <option value="CH">Schweiz</option>
                      <option value="US">United States</option>
                      <option value="GB">United Kingdom</option>
                    </select>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder={lang === "de" ? "Telefonnummer" : "Phone number"}
                      style={{ ...inputStyle, marginBottom: "12px" }}
                      onFocus={inputFocus}
                      onBlur={inputBlur}
                    />
                    <input
                      type="text"
                      value={bonusCode}
                      onChange={(e) => setBonusCode(e.target.value)}
                      placeholder={lang === "de" ? "Bonuscode" : "Bonus code"}
                      style={inputStyle}
                      onFocus={inputFocus}
                      onBlur={inputBlur}
                    />
                  </div>
                )}

                {/* Checkboxes */}
                <div style={{ marginTop: "16px" }}>
                  <label style={{ display: "flex", alignItems: "flex-start", gap: "12px", cursor: "pointer", marginBottom: "12px" }}>
                    <div
                      onClick={() => setAcceptMarketing(!acceptMarketing)}
                      style={{
                        width: "18px",
                        height: "18px",
                        borderRadius: "4px",
                        background: acceptMarketing ? "#00c8ff" : "transparent",
                        border: acceptMarketing ? "2px solid #00c8ff" : "2px solid #333",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                        marginTop: "2px",
                        cursor: "pointer",
                      }}
                    >
                      {acceptMarketing && (
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="3">
                          <path d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </div>
                    <span style={{ fontSize: "13px", color: "#888", lineHeight: 1.5 }}>
                      {lang === "de"
                        ? "Ich möchte Boni, Aktionen und exklusive Angebote erhalten"
                        : "I want to receive bonuses, promotions and exclusive offers"}
                    </span>
                  </label>

                  <label style={{ display: "flex", alignItems: "flex-start", gap: "12px", cursor: "pointer" }}>
                    <div
                      onClick={() => setAcceptTerms(!acceptTerms)}
                      style={{
                        width: "18px",
                        height: "18px",
                        borderRadius: "4px",
                        background: acceptTerms ? "#00c8ff" : "transparent",
                        border: acceptTerms ? "2px solid #00c8ff" : "2px solid #333",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                        marginTop: "2px",
                        cursor: "pointer",
                      }}
                    >
                      {acceptTerms && (
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="3">
                          <path d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </div>
                    <span style={{ fontSize: "13px", color: "#888", lineHeight: 1.5 }}>
                      {lang === "de"
                        ? <>Sie müssen die <Link href="/terms" style={{ color: "#00c8ff" }}>Allgemeinen Geschäftsbedingungen</Link> akzeptieren</>
                        : <>You must accept the <Link href="/terms" style={{ color: "#00c8ff" }}>Terms and Conditions</Link></>}
                    </span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={!isRegisterValid || loading}
                  style={{
                    width: "100%",
                    padding: "16px",
                    borderRadius: "12px",
                    fontSize: "15px",
                    fontWeight: 700,
                    marginTop: "20px",
                    background: isRegisterValid && !loading ? "#00c8ff" : "#2a2a3e",
                    color: isRegisterValid && !loading ? "#000" : "#555",
                    border: "none",
                    cursor: isRegisterValid && !loading ? "pointer" : "not-allowed",
                    transition: "all 0.2s",
                  }}
                >
                  {loading ? text.registering : text.registerButton}
                </button>
              </form>
            </>
          )}

          {/* === VERIFY VIEW === */}
          {view === "verify" && (
            <>
              <h1 style={{ fontSize: "28px", fontWeight: 900, color: "#fff", letterSpacing: "-0.5px", marginBottom: "12px", textAlign: "center" }}>
                {text.verifyEmail}
              </h1>
              <p style={{ fontSize: "14px", color: "#888", textAlign: "center", marginBottom: "32px" }}>
                {text.codeSentTo}<br />
                <span style={{ color: "#00c8ff", fontWeight: 500 }}>{email}</span>
              </p>

              <div style={{ display: "flex", gap: "10px", justifyContent: "center", marginBottom: "32px" }}>
                {otpDigits.map((digit, i) => (
                  <input
                    key={i}
                    ref={(el) => { otpRefs.current[i] = el; }}
                    type="text"
                    inputMode="numeric"
                    autoComplete={i === 0 ? "one-time-code" : "off"}
                    pattern="[0-9]*"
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
                      background: digit ? "rgba(0,200,255,0.1)" : "#1c1c2e",
                      border: digit ? "2px solid #00c8ff" : "1px solid #2a2a3e",
                      borderRadius: "12px",
                      outline: "none",
                    }}
                  />
                ))}
              </div>

              <button
                onClick={handleVerifyOTP}
                disabled={otpDigits.join("").length !== 6 || loading}
                style={{
                  width: "100%",
                  padding: "16px",
                  borderRadius: "12px",
                  fontSize: "15px",
                  fontWeight: 700,
                  background: otpDigits.join("").length === 6 && !loading ? "#00c8ff" : "#2a2a3e",
                  color: otpDigits.join("").length === 6 && !loading ? "#000" : "#555",
                  border: "none",
                  cursor: otpDigits.join("").length === 6 && !loading ? "pointer" : "not-allowed",
                }}
              >
                {loading ? text.verifying : text.confirmButton}
              </button>

              <div style={{ textAlign: "center", marginTop: "24px" }}>
                <p style={{ fontSize: "13px", color: "#555" }}>
                  {text.noCodeReceived}{" "}
                  {resendCooldown > 0 ? (
                    <span>{text.resendIn} {resendCooldown}s</span>
                  ) : (
                    <button
                      onClick={handleResendOTP}
                      style={{ background: "none", border: "none", color: "#00c8ff", cursor: "pointer", fontSize: "13px", fontWeight: 500, padding: 0 }}
                    >
                      {text.resend}
                    </button>
                  )}
                </p>
              </div>
            </>
          )}

          {/* === FORGOT PASSWORD VIEW === */}
          {view === "forgot" && (
            <>
              <h1 style={{ fontSize: "28px", fontWeight: 900, color: "#fff", letterSpacing: "-0.5px", marginBottom: "12px" }}>
                {text.forgotPasswordTitle}
              </h1>

              {!forgotCodeSent ? (
                <>
                  <p style={{ fontSize: "14px", color: "#888", marginBottom: "24px", lineHeight: 1.5 }}>
                    {text.forgotPasswordDesc}
                  </p>

                  <form onSubmit={handleForgotSendCode}>
                    <input
                      type="email"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder={text.emailPlaceholder}
                      required
                      style={{ ...inputStyle, marginBottom: "20px" }}
                      onFocus={inputFocus}
                      onBlur={inputBlur}
                    />

                    <button
                      type="submit"
                      disabled={!forgotEmail || loading}
                      style={{
                        width: "100%",
                        padding: "16px",
                        borderRadius: "12px",
                        fontSize: "15px",
                        fontWeight: 700,
                        background: forgotEmail && !loading ? "#00c8ff" : "#2a2a3e",
                        color: forgotEmail && !loading ? "#000" : "#555",
                        border: "none",
                        cursor: forgotEmail && !loading ? "pointer" : "not-allowed",
                        transition: "all 0.2s",
                      }}
                    >
                      {loading ? text.sendingCode : text.sendCode}
                    </button>
                  </form>
                </>
              ) : (
                <>
                  <p style={{ fontSize: "14px", color: "#888", marginBottom: "24px", lineHeight: 1.5 }}>
                    {text.resetPasswordDesc}
                  </p>

                  <form onSubmit={handleResetPassword}>
                    {/* OTP input */}
                    <div style={{ display: "flex", gap: "10px", justifyContent: "center", marginBottom: "24px" }}>
                      {forgotOtpDigits.map((digit, i) => (
                        <input
                          key={i}
                          ref={(el) => { forgotOtpRefs.current[i] = el; }}
                          type="text"
                          inputMode="numeric"
                          autoComplete={i === 0 ? "one-time-code" : "off"}
                          pattern="[0-9]*"
                          maxLength={6}
                          value={digit}
                          onChange={(e) => handleForgotOTPInput(i, e.target.value)}
                          onKeyDown={(e) => handleForgotOTPKeyDown(i, e)}
                          onPaste={(e) => {
                            e.preventDefault();
                            const pasted = e.clipboardData.getData("text").replace(/\D/g, "");
                            handleForgotOTPInput(i, pasted);
                          }}
                          autoFocus={i === 0}
                          style={{
                            width: "48px",
                            height: "56px",
                            textAlign: "center",
                            fontSize: "22px",
                            fontWeight: 700,
                            color: "#fff",
                            background: digit ? "rgba(0,200,255,0.1)" : "#1c1c2e",
                            border: digit ? "2px solid #00c8ff" : "1px solid #2a2a3e",
                            borderRadius: "12px",
                            outline: "none",
                          }}
                        />
                      ))}
                    </div>

                    {/* New password */}
                    <div style={{ position: "relative", marginBottom: "12px" }}>
                      <input
                        type={showNewPassword ? "text" : "password"}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder={text.newPassword}
                        required
                        style={{ ...inputStyle, paddingRight: "50px" }}
                        onFocus={inputFocus}
                        onBlur={inputBlur}
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        style={{
                          position: "absolute",
                          right: "16px",
                          top: "50%",
                          transform: "translateY(-50%)",
                          background: "none",
                          border: "none",
                          color: "#555",
                          cursor: "pointer",
                          padding: "4px",
                        }}
                      >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                          {showNewPassword ? (
                            <path d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                          ) : (
                            <>
                              <path d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                              <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            </>
                          )}
                        </svg>
                      </button>
                    </div>

                    {/* Confirm new password */}
                    <div style={{ position: "relative", marginBottom: "20px" }}>
                      <input
                        type={showConfirmNewPassword ? "text" : "password"}
                        value={confirmNewPassword}
                        onChange={(e) => setConfirmNewPassword(e.target.value)}
                        placeholder={text.confirmNewPassword}
                        required
                        style={{ ...inputStyle, paddingRight: "50px" }}
                        onFocus={inputFocus}
                        onBlur={inputBlur}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmNewPassword(!showConfirmNewPassword)}
                        style={{
                          position: "absolute",
                          right: "16px",
                          top: "50%",
                          transform: "translateY(-50%)",
                          background: "none",
                          border: "none",
                          color: "#555",
                          cursor: "pointer",
                          padding: "4px",
                        }}
                      >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                          {showConfirmNewPassword ? (
                            <path d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                          ) : (
                            <>
                              <path d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                              <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            </>
                          )}
                        </svg>
                      </button>
                    </div>

                    <button
                      type="submit"
                      disabled={forgotOtpDigits.join("").length !== 6 || !newPassword || !confirmNewPassword || loading}
                      style={{
                        width: "100%",
                        padding: "16px",
                        borderRadius: "12px",
                        fontSize: "15px",
                        fontWeight: 700,
                        background: forgotOtpDigits.join("").length === 6 && newPassword && confirmNewPassword && !loading ? "#00c8ff" : "#2a2a3e",
                        color: forgotOtpDigits.join("").length === 6 && newPassword && confirmNewPassword && !loading ? "#000" : "#555",
                        border: "none",
                        cursor: forgotOtpDigits.join("").length === 6 && newPassword && confirmNewPassword && !loading ? "pointer" : "not-allowed",
                        transition: "all 0.2s",
                      }}
                    >
                      {loading ? text.changingPassword : text.changePassword}
                    </button>
                  </form>
                </>
              )}

              {/* Back to login */}
              <p style={{ textAlign: "center", marginTop: "24px", fontSize: "14px", color: "#555" }}>
                <button
                  onClick={() => { setError(""); setSuccessMsg(""); setForgotCodeSent(false); setView("login"); }}
                  style={{ background: "none", border: "none", color: "#00c8ff", fontWeight: 600, cursor: "pointer", fontSize: "14px", padding: 0 }}
                >
                  {text.backToLogin}
                </button>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
