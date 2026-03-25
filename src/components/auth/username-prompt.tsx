"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/auth-context";
import { useLang } from "@/context/language-context";
import { t } from "@/lib/translations";

export function UsernamePrompt() {
  const { needsUsername, setUsername: submitUsername } = useAuth();
  const { lang } = useLang();
  const text = t[lang];

  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [validationError, setValidationError] = useState("");

  useEffect(() => {
    if (!needsUsername) return;
    // Block escape key
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    document.addEventListener("keydown", handleKeyDown, true);
    return () => document.removeEventListener("keydown", handleKeyDown, true);
  }, [needsUsername]);

  if (!needsUsername) return null;

  const validate = (value: string): string => {
    if (value.length < 3 || value.length > 20) {
      return text.usernameLengthError;
    }
    if (!/^[a-zA-Z0-9_]+$/.test(value)) {
      return text.usernameFormatError;
    }
    return "";
  };

  const handleChange = (value: string) => {
    setUsername(value);
    setError("");
    if (value.length > 0) {
      setValidationError(validate(value));
    } else {
      setValidationError("");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const vError = validate(username);
    if (vError) {
      setValidationError(vError);
      return;
    }
    setLoading(true);
    setError("");
    try {
      await submitUsername(username);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "An error occurred";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: "rgba(0, 0, 0, 0.8)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999,
      }}
    >
      <div
        style={{
          background: "#0a1628",
          border: "1px solid #1e3a5f",
          borderRadius: "16px",
          padding: "32px",
          width: "100%",
          maxWidth: "420px",
          margin: "0 16px",
        }}
      >
        <h2
          style={{
            color: "#fff",
            fontSize: "22px",
            fontWeight: 700,
            marginBottom: "8px",
            textAlign: "center",
          }}
        >
          {text.chooseUsername}
        </h2>
        <p
          style={{
            color: "#8899aa",
            fontSize: "14px",
            textAlign: "center",
            marginBottom: "24px",
          }}
        >
          {text.chooseUsernameDesc}
        </p>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: "16px" }}>
            <input
              type="text"
              value={username}
              onChange={(e) => handleChange(e.target.value)}
              placeholder={text.usernamePlaceholder}
              autoFocus
              maxLength={20}
              style={{
                width: "100%",
                padding: "14px 16px",
                background: "#0e1e35",
                border: `1px solid ${validationError ? "#ff4444" : "#1e3a5f"}`,
                borderRadius: "12px",
                color: "#fff",
                fontSize: "15px",
                outline: "none",
                boxSizing: "border-box",
              }}
            />
            {validationError && (
              <p style={{ color: "#ff4444", fontSize: "12px", marginTop: "6px" }}>
                {validationError}
              </p>
            )}
          </div>

          {error && (
            <p
              style={{
                color: "#ff4444",
                fontSize: "13px",
                textAlign: "center",
                marginBottom: "16px",
                background: "rgba(255, 68, 68, 0.1)",
                border: "1px solid rgba(255, 68, 68, 0.3)",
                borderRadius: "8px",
                padding: "10px",
              }}
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || !!validationError || username.length === 0}
            style={{
              width: "100%",
              padding: "14px 20px",
              background: loading || !!validationError || username.length === 0
                ? "rgba(0, 200, 255, 0.3)"
                : "#00c8ff",
              border: "none",
              borderRadius: "12px",
              color: "#fff",
              fontSize: "15px",
              fontWeight: 700,
              cursor: loading || !!validationError || username.length === 0 ? "not-allowed" : "pointer",
              transition: "background 0.2s",
            }}
          >
            {loading ? "..." : text.usernameSubmit}
          </button>
        </form>
      </div>
    </div>
  );
}
