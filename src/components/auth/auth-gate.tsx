"use client";

import { useAuth } from "@/context/auth-context";
import { useAuthModal } from "@/context/auth-modal-context";

interface AuthGateProps {
  children: React.ReactNode;
  fallbackMode?: "login" | "register";
}

// Wraps clickable elements - if user is not logged in, opens auth modal instead
export function AuthGate({ children, fallbackMode = "register" }: AuthGateProps) {
  const { user } = useAuth();
  const { openModal } = useAuthModal();

  if (user) {
    return <>{children}</>;
  }

  return (
    <div
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        openModal(fallbackMode);
      }}
      style={{ cursor: "pointer" }}
    >
      {children}
    </div>
  );
}
