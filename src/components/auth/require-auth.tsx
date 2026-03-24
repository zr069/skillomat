"use client";

import { useEffect } from "react";
import { useAuth } from "@/context/auth-context";
import { useAuthModal } from "@/context/auth-modal-context";
import { useLang } from "@/context/language-context";
import { t } from "@/lib/translations";

interface RequireAuthProps {
  children: React.ReactNode;
}

// Wraps entire pages - shows login prompt if not authenticated
export function RequireAuth({ children }: RequireAuthProps) {
  const { user, loading } = useAuth();
  const { openModal } = useAuthModal();
  const { lang } = useLang();
  const text = t[lang];

  useEffect(() => {
    if (!loading && !user) {
      openModal("login");
    }
  }, [loading, user, openModal]);

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "60vh" }}>
        <div style={{ width: "32px", height: "32px", border: "3px solid #1e3a5f", borderTopColor: "#00c8ff", borderRadius: "50%", animation: "spin 0.6s linear infinite" }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
      </div>
    );
  }

  if (!user) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "60vh", gap: "16px" }}>
        <svg width="48" height="48" fill="none" stroke="#1e3a5f" viewBox="0 0 24 24" strokeWidth="1.5">
          <path d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
        </svg>
        <p style={{ fontSize: "16px", color: "#6b8aaa", textAlign: "center" }}>
          {lang === "de" ? "Bitte melde dich an, um fortzufahren." : "Please log in to continue."}
        </p>
        <button
          onClick={() => openModal("login")}
          style={{
            padding: "12px 32px",
            background: "#00c8ff",
            color: "#000",
            border: "none",
            borderRadius: "12px",
            fontSize: "15px",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          {text.login}
        </button>
      </div>
    );
  }

  return <>{children}</>;
}
