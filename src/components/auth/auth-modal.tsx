"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useAuthModal } from "@/context/auth-modal-context";
import Link from "next/link";

export function AuthModal() {
  const { isOpen, mode, closeModal, switchMode } = useAuthModal();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Reset form when modal closes or mode changes
  useEffect(() => {
    if (!isOpen) {
      setEmail("");
      setPassword("");
      setUsername("");
      setShowPassword(false);
      setAcceptTerms(false);
      setError("");
    }
  }, [isOpen, mode]);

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

  const handleLogin = async (e: React.FormEvent) => {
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
        closeModal();
        router.refresh();
      }
    } catch {
      setError("Ein Fehler ist aufgetreten");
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
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, username }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Registrierung fehlgeschlagen");
      } else {
        const loginResult = await signIn("credentials", {
          email,
          password,
          redirect: false,
        });

        if (loginResult?.error) {
          switchMode();
          setError("");
        } else {
          closeModal();
          router.refresh();
        }
      }
    } catch {
      setError("Ein Fehler ist aufgetreten");
    } finally {
      setLoading(false);
    }
  };

  const isLoginValid = email && password;
  const isRegisterValid = email && password && username && acceptTerms;

  if (!isOpen) return null;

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
      {/* Backdrop click */}
      <div
        style={{ position: "absolute", inset: 0 }}
        onClick={closeModal}
      />

      {/* Modal Box */}
      <div
        style={{
          position: "relative",
          width: "440px",
          maxWidth: "calc(100% - 32px)",
          background: "#0a1628",
          border: "1px solid rgba(255,255,255,0.07)",
          borderRadius: "28px",
          padding: "56px 52px",
          boxShadow: `
            0 0 0 1px rgba(0,200,255,0.05),
            0 50px 100px rgba(0,0,0,0.7),
            0 20px 40px rgba(0,150,255,0.08)
          `,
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
              background: "linear-gradient(135deg, rgba(0,200,255,0.13), rgba(0,85,255,0.13))",
              border: "1px solid rgba(0,200,255,0.2)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "22px",
              color: "#00c8ff",
            }}
          >
            ⚡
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
          {mode === "login" ? "Willkommen zurück" : "Konto erstellen"}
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
          {mode === "login"
            ? "Gib deine Zugangsdaten ein."
            : "Spiel gegen echte Gegner. Gewinne echtes Geld."}
        </p>

        {/* Form */}
        <form onSubmit={mode === "login" ? handleLogin : handleRegister}>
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

          {/* Username (Register only) */}
          {mode === "register" && (
            <div style={{ marginBottom: "20px" }}>
              <label
                style={{
                  display: "block",
                  fontSize: "12px",
                  fontWeight: 600,
                  color: "rgba(255,255,255,0.35)",
                  letterSpacing: "1.5px",
                  textTransform: "uppercase",
                  marginBottom: "8px",
                }}
              >
                Benutzername
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="dein_name"
                required
                style={{
                  width: "100%",
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: "12px",
                  padding: "14px 18px",
                  fontSize: "15px",
                  color: "#fff",
                  outline: "none",
                  transition: "all 0.2s",
                  boxSizing: "border-box",
                }}
                onFocus={(e) => {
                  e.currentTarget.style.background = "rgba(0,200,255,0.04)";
                  e.currentTarget.style.borderColor = "rgba(0,200,255,0.35)";
                  e.currentTarget.style.boxShadow = "0 0 0 4px rgba(0,200,255,0.06)";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.background = "rgba(255,255,255,0.04)";
                  e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)";
                  e.currentTarget.style.boxShadow = "none";
                }}
              />
            </div>
          )}

          {/* Email */}
          <div style={{ marginBottom: "20px" }}>
            <label
              style={{
                display: "block",
                fontSize: "12px",
                fontWeight: 600,
                color: "rgba(255,255,255,0.35)",
                letterSpacing: "1.5px",
                textTransform: "uppercase",
                marginBottom: "8px",
              }}
            >
              E-Mail
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@beispiel.de"
              required
              autoFocus
              style={{
                width: "100%",
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: "12px",
                padding: "14px 18px",
                fontSize: "15px",
                color: "#fff",
                outline: "none",
                transition: "all 0.2s",
                boxSizing: "border-box",
              }}
              onFocus={(e) => {
                e.currentTarget.style.background = "rgba(0,200,255,0.04)";
                e.currentTarget.style.borderColor = "rgba(0,200,255,0.35)";
                e.currentTarget.style.boxShadow = "0 0 0 4px rgba(0,200,255,0.06)";
              }}
              onBlur={(e) => {
                e.currentTarget.style.background = "rgba(255,255,255,0.04)";
                e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)";
                e.currentTarget.style.boxShadow = "none";
              }}
            />
          </div>

          {/* Password */}
          <div style={{ marginBottom: mode === "login" ? "12px" : "20px" }}>
            <label
              style={{
                display: "block",
                fontSize: "12px",
                fontWeight: 600,
                color: "rgba(255,255,255,0.35)",
                letterSpacing: "1.5px",
                textTransform: "uppercase",
                marginBottom: "8px",
              }}
            >
              Passwort
            </label>
            <div style={{ position: "relative" }}>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === "login" ? "••••••••" : "Min. 8 Zeichen"}
                required
                style={{
                  width: "100%",
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: "12px",
                  padding: "14px 18px",
                  paddingRight: "48px",
                  fontSize: "15px",
                  color: "#fff",
                  outline: "none",
                  transition: "all 0.2s",
                  boxSizing: "border-box",
                }}
                onFocus={(e) => {
                  e.currentTarget.style.background = "rgba(0,200,255,0.04)";
                  e.currentTarget.style.borderColor = "rgba(0,200,255,0.35)";
                  e.currentTarget.style.boxShadow = "0 0 0 4px rgba(0,200,255,0.06)";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.background = "rgba(255,255,255,0.04)";
                  e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)";
                  e.currentTarget.style.boxShadow = "none";
                }}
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

          {/* Forgot Password (Login only) */}
          {mode === "login" && (
            <div style={{ textAlign: "right", marginBottom: "32px" }}>
              <Link
                href="/auth/forgot-password"
                onClick={closeModal}
                style={{
                  fontSize: "12px",
                  color: "#00c8ff",
                  textDecoration: "none",
                }}
              >
                Passwort vergessen?
              </Link>
            </div>
          )}

          {/* Checkbox (Register only) */}
          {mode === "register" && (
            <div style={{ marginTop: "8px", marginBottom: "32px" }}>
              <label
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "12px",
                  cursor: "pointer",
                }}
              >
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
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={(mode === "login" ? !isLoginValid : !isRegisterValid) || loading}
            style={{
              width: "100%",
              padding: "16px",
              background: (mode === "login" ? isLoginValid : isRegisterValid) && !loading
                ? "linear-gradient(135deg, #0088ff, #00c8ff)"
                : "linear-gradient(135deg, #0088ff, #00c8ff)",
              opacity: (mode === "login" ? isLoginValid : isRegisterValid) && !loading ? 1 : 0.4,
              borderRadius: "14px",
              fontSize: "15px",
              fontWeight: 700,
              letterSpacing: "1px",
              color: "#fff",
              border: "none",
              cursor: (mode === "login" ? isLoginValid : isRegisterValid) && !loading ? "pointer" : "not-allowed",
              boxShadow: (mode === "login" ? isLoginValid : isRegisterValid) && !loading
                ? "0 8px 24px rgba(0,136,255,0.3)"
                : "none",
              transition: "all 0.2s",
            }}
            onMouseEnter={(e) => {
              if ((mode === "login" ? isLoginValid : isRegisterValid) && !loading) {
                e.currentTarget.style.transform = "translateY(-1px)";
                e.currentTarget.style.boxShadow = "0 12px 32px rgba(0,136,255,0.4)";
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              if ((mode === "login" ? isLoginValid : isRegisterValid) && !loading) {
                e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,136,255,0.3)";
              }
            }}
          >
            {loading
              ? (mode === "login" ? "WIRD ANGEMELDET..." : "WIRD REGISTRIERT...")
              : (mode === "login" ? "ANMELDEN" : "REGISTRIEREN")}
          </button>
        </form>

        {/* Divider */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            margin: "24px 0",
          }}
        >
          <div style={{ flex: 1, height: "1px", background: "rgba(255,255,255,0.08)" }} />
          <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.15)" }}>oder</span>
          <div style={{ flex: 1, height: "1px", background: "rgba(255,255,255,0.08)" }} />
        </div>

        {/* Switch Mode */}
        <p style={{ textAlign: "center", fontSize: "14px", color: "rgba(255,255,255,0.35)" }}>
          {mode === "login" ? "Noch kein Konto?" : "Bereits ein Konto?"}{" "}
          <button
            onClick={switchMode}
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
            {mode === "login" ? "Registrieren →" : "Anmelden →"}
          </button>
        </p>
      </div>
    </div>
  );
}
